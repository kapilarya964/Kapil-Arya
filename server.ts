import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type Request, type Response } from 'express';
import { and, desc, eq, ilike, or, sql } from 'drizzle-orm';
import { z } from 'zod';
import { db } from './src/db/index.ts';
import {
  bulkOrderRequests,
  contactMessages,
  corporateEnquiries,
  customers,
  distributorApplications,
  enquiries,
  enquiryHistory,
  franchiseApplications,
  orders,
  productCategories,
  products,
  services,
  siteContent,
  systemSettings,
  users,
} from './src/db/schema.ts';
import { ensureSeeded } from './src/db/seed-data.ts';
import {
  optionalAuth,
  requireAdmin,
  requireAuth,
  type AuthRequest,
} from './src/middleware/auth.ts';
import {
  generateEnquiryCode,
  generateOrderNumber,
  hashPassword,
  safeCompareStrings,
  signSessionToken,
  verifyPassword,
} from './src/server/auth-utils.ts';
import { dispatchEnquiryEmails, getEmailConfigStatus } from './src/server/email.ts';
import { ENQUIRY_CATEGORIES } from './src/shared/types.ts';

const PORT = Number(process.env['PORT'] || '3000');
const isProd = process.env['NODE_ENV'] === 'production';
const UPLOAD_DIR = path.resolve(process.cwd(), 'public', 'uploads');

// Lazy single-flight seed lock (never runs at server boot)
let seedPromise: Promise<void> | null = null;
async function ensureReady() {
  if (!seedPromise) {
    seedPromise = ensureSeeded().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  await seedPromise;
}

// Simple in-memory duplicate submission guard (60s window)
const recentSubmissions = new Map<string, number>();
function isDuplicateSubmission(email: string, category: string, message: string): boolean {
  const now = Date.now();
  for (const [k, ts] of recentSubmissions.entries()) {
    if (now - ts > 60_000) recentSubmissions.delete(k);
  }
  const fingerprint = crypto
    .createHash('sha256')
    .update(`${email.toLowerCase()}|${category}|${message.trim().slice(0, 160)}`)
    .digest('hex');
  if (recentSubmissions.has(fingerprint)) return true;
  recentSubmissions.set(fingerprint, now);
  return false;
}

function sanitizeImageUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return trimmed;
  } catch {
    return '';
  }
  return '';
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
}

// Validation schemas
const registerSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required').max(120),
  email: z.string().trim().email('Valid email address is required').max(180),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
  phone: z.string().trim().max(40).optional().default(''),
  companyName: z.string().trim().max(160).optional().default(''),
  customerType: z.enum(['individual', 'retail', 'wholesale', 'corporate', 'hospitality']).optional().default('individual'),
});

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

const enquirySchema = z.object({
  category: z.enum(ENQUIRY_CATEGORIES),
  customerName: z.string().trim().min(2, 'Name is required').max(120),
  customerEmail: z.string().trim().email('Valid email is required').max(180),
  customerPhone: z.string().trim().max(40).optional().default(''),
  companyName: z.string().trim().max(160).optional().default(''),
  subject: z.string().trim().max(200).optional().default(''),
  itemName: z.string().trim().max(200).optional().default(''),
  message: z.string().trim().min(5, 'Please share a brief message').max(4000),
  website: z.string().optional().default(''), // honeypot
  metadata: z.record(z.string(), z.unknown()).optional().default({}),
});

const productUpsertSchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z.string().trim().max(80).optional(),
  categoryId: z.number().int().positive().nullable().optional(),
  shortTagline: z.string().trim().max(200).optional().default(''),
  description: z.string().trim().min(10).max(3000),
  bottleSize: z.string().trim().min(2).max(120),
  packagingInfo: z.string().trim().min(2).max(400),
  features: z.array(z.string().trim().min(1).max(240)).max(12).default([]),
  price: z.union([z.number().nonnegative(), z.string().regex(/^\d+(\.\d{1,2})?$/)]),
  currency: z.string().trim().min(3).max(5).default('INR'),
  availabilityStatus: z.enum(['Available', 'Pre-Launch', 'Proposed Concept', 'Out of Stock']),
  isCommercial: z.boolean().default(false),
  imageUrl: z.string().trim().max(500).optional().default(''),
  variantTheme: z.enum(['natural', 'mineral', 'sparkling', 'energy', 'hydrate']).default('natural'),
  isFeatured: z.boolean().default(false),
  sortOrder: z.number().int().min(0).max(999).default(10),
});

const serviceUpsertSchema = z.object({
  serviceNumber: z.number().int().min(1).max(99),
  title: z.string().trim().min(3).max(160),
  slug: z.string().trim().max(80).optional(),
  shortDescription: z.string().trim().min(5).max(300),
  fullDescription: z.string().trim().min(10).max(3000),
  highlights: z.array(z.string().trim().min(1).max(240)).max(12).default([]),
  idealFor: z.string().trim().max(240).optional().default(''),
  iconKey: z.string().trim().max(40).default('droplets'),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().min(0).max(999).default(10),
});

const createOrderSchema = z.object({
  customerPhone: z.string().trim().max(40).optional().default(''),
  shippingAddress: z.string().trim().min(5, 'Shipping address is required').max(500),
  notes: z.string().trim().max(1000).optional().default(''),
  items: z
    .array(
      z.object({
        productId: z.number().int().positive(),
        quantity: z.number().int().min(1).max(10000),
      }),
    )
    .min(1, 'Select at least one product'),
});

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', true);
app.use(express.json({ limit: '4mb' }));

// Security headers (iframe-compatible: no X-Frame-Options)
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// ==================================================
// PUBLIC CATALOG & SITE CONTENT
// ==================================================

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'everdrink-api' });
});

app.get('/api/bootstrap', async (_req: Request, res: Response) => {
  try {
    await ensureReady();
    const [catRows, prodRows, svcRows, contentRows] = await Promise.all([
      db.select().from(productCategories).orderBy(productCategories.sortOrder),
      db.select().from(products).orderBy(products.sortOrder, products.id),
      db.select().from(services).where(eq(services.isActive, true)).orderBy(services.sortOrder, services.serviceNumber),
      db.select().from(siteContent),
    ]);

    const catMap = new Map(catRows.map((c) => [c.id, c.name]));
    const formattedProducts = prodRows.map((p) => ({
      ...p,
      categoryName: p.categoryId ? catMap.get(p.categoryId) || 'Uncategorized' : 'Uncategorized',
    }));

    const contentMap: Record<string, string> = {};
    for (const c of contentRows) contentMap[c.key] = c.value;

    res.json({
      categories: catRows,
      products: formattedProducts,
      services: svcRows,
      content: contentMap,
      contentItems: contentRows,
      emailStatus: getEmailConfigStatus(),
    });
  } catch (err) {
    console.error('Bootstrap error:', err);
    res.status(500).json({ error: 'Unable to load platform catalog at this time.' });
  }
});

app.get('/api/products', async (_req, res) => {
  try {
    await ensureReady();
    const [catRows, prodRows] = await Promise.all([
      db.select().from(productCategories).orderBy(productCategories.sortOrder),
      db.select().from(products).orderBy(products.sortOrder, products.id),
    ]);
    const catMap = new Map(catRows.map((c) => [c.id, c.name]));
    res.json({
      products: prodRows.map((p) => ({
        ...p,
        categoryName: p.categoryId ? catMap.get(p.categoryId) || 'Uncategorized' : 'Uncategorized',
      })),
    });
  } catch (err) {
    console.error('List products error:', err);
    res.status(500).json({ error: 'Failed to load products.' });
  }
});

app.get('/api/products/:slug', async (req, res) => {
  try {
    await ensureReady();
    const rows = await db.select().from(products).where(eq(products.slug, String(req.params.slug))).limit(1);
    if (!rows[0]) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    res.json({ product: rows[0] });
  } catch (err) {
    console.error('Get product error:', err);
    res.status(500).json({ error: 'Failed to load product.' });
  }
});

app.get('/api/services', async (_req, res) => {
  try {
    await ensureReady();
    const rows = await db.select().from(services).orderBy(services.sortOrder, services.serviceNumber);
    res.json({ services: rows });
  } catch (err) {
    console.error('List services error:', err);
    res.status(500).json({ error: 'Failed to load services.' });
  }
});

app.get('/api/services/:slug', async (req, res) => {
  try {
    await ensureReady();
    const rows = await db.select().from(services).where(eq(services.slug, String(req.params.slug))).limit(1);
    if (!rows[0]) {
      res.status(404).json({ error: 'Service not found.' });
      return;
    }
    res.json({ service: rows[0] });
  } catch (err) {
    console.error('Get service error:', err);
    res.status(500).json({ error: 'Failed to load service.' });
  }
});

// ==================================================
// AUTHENTICATION ROUTES
// ==================================================

app.post('/api/auth/register', async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid registration data.' });
    return;
  }

  try {
    await ensureReady();
    const email = parsed.data.email.toLowerCase();
    const existing = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
    if (existing[0]) {
      res.status(409).json({ error: 'An account with this email already exists. Please sign in.' });
      return;
    }

    const uid = `local:${crypto.randomUUID()}`;
    const passwordHash = hashPassword(parsed.data.password);

    const inserted = await db
      .insert(users)
      .values({
        uid,
        email,
        fullName: parsed.data.fullName,
        passwordHash,
        authProvider: 'password',
        role: 'customer',
      })
      .returning();

    const userRow = inserted[0];
    if (!userRow) throw new Error('Account creation returned empty row.');

    await db
      .insert(customers)
      .values({
        userId: userRow.id,
        phone: parsed.data.phone,
        companyName: parsed.data.companyName,
        customerType: parsed.data.customerType,
      })
      .onConflictDoNothing({ target: customers.userId });

    const token = signSessionToken({
      userId: userRow.id,
      uid: userRow.uid,
      email: userRow.email,
      role: 'customer',
    });

    res.status(201).json({
      token,
      user: {
        id: userRow.id,
        uid: userRow.uid,
        email: userRow.email,
        fullName: userRow.fullName,
        role: 'customer',
        authProvider: 'password',
      },
    });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ error: 'Unable to complete registration. Please try again.' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please enter a valid email and password.' });
    return;
  }

  try {
    await ensureReady();
    const email = parsed.data.email.toLowerCase();
    const rows = await db.select().from(users).where(eq(users.email, email)).limit(1);
    const userRow = rows[0];

    if (!userRow || !userRow.passwordHash || !verifyPassword(parsed.data.password, userRow.passwordHash)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    if (!userRow.isActive) {
      res.status(403).json({ error: 'This account has been deactivated.' });
      return;
    }

    const role: 'customer' | 'admin' = userRow.role === 'admin' ? 'admin' : 'customer';
    const token = signSessionToken({
      userId: userRow.id,
      uid: userRow.uid,
      email: userRow.email,
      role,
    });

    res.json({
      token,
      user: {
        id: userRow.id,
        uid: userRow.uid,
        email: userRow.email,
        fullName: userRow.fullName,
        role,
        authProvider: userRow.authProvider,
      },
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Unable to sign in right now.' });
  }
});

app.get('/api/auth/me', requireAuth, async (req: AuthRequest, res) => {
  res.json({ user: req.authUser });
});

// Admin passcode status & one-time bootstrap claim (per securecoder-persona)
app.get('/api/auth/admin-status', async (_req, res) => {
  try {
    await ensureReady();
    const envPasscodeSet = Boolean((process.env['ADMIN_PASSCODE'] || '').trim());
    const stored = await db
      .select({ value: systemSettings.value })
      .from(systemSettings)
      .where(eq(systemSettings.key, 'admin_passcode_hash'))
      .limit(1);
    res.json({
      envPasscodeSet,
      passcodeClaimed: Boolean(stored[0]?.value),
    });
  } catch (err) {
    console.error('Admin status check error:', err);
    res.status(500).json({ error: 'Unable to check administrator configuration.' });
  }
});

app.post('/api/auth/admin-setup', async (req, res) => {
  const schema = z.object({
    passcode: z.string().min(8, 'Administrator passcode must be at least 8 characters').max(128),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid passcode.' });
    return;
  }

  try {
    await ensureReady();
    if ((process.env['ADMIN_PASSCODE'] || '').trim()) {
      res.status(403).json({ error: 'Administrator passcode is managed via server environment secrets.' });
      return;
    }

    const passcodeHash = hashPassword(parsed.data.passcode);
    const inserted = await db
      .insert(systemSettings)
      .values({
        key: 'admin_passcode_hash',
        value: passcodeHash,
      })
      .onConflictDoNothing({ target: systemSettings.key })
      .returning();

    if (!inserted[0]) {
      res.status(409).json({ error: 'Administrator passcode has already been claimed. Please sign in.' });
      return;
    }

    const token = signSessionToken({
      userId: 0,
      uid: 'admin:passcode',
      email: 'admin@everdrink.in',
      role: 'admin',
    });

    res.status(201).json({
      token,
      user: {
        id: 0,
        uid: 'admin:passcode',
        email: 'admin@everdrink.in',
        fullName: 'EverDrink Administrator',
        role: 'admin',
        authProvider: 'admin_passcode',
      },
    });
  } catch (err) {
    console.error('Admin setup error:', err);
    res.status(500).json({ error: 'Failed to configure administrator access.' });
  }
});

app.post('/api/auth/admin-login', async (req, res) => {
  const schema = z.object({ passcode: z.string().min(1) });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Passcode is required.' });
    return;
  }

  try {
    await ensureReady();
    const envPasscode = (process.env['ADMIN_PASSCODE'] || '').trim();
    let verified = false;

    if (envPasscode) {
      verified = safeCompareStrings(parsed.data.passcode, envPasscode);
    } else {
      const stored = await db
        .select({ value: systemSettings.value })
        .from(systemSettings)
        .where(eq(systemSettings.key, 'admin_passcode_hash'))
        .limit(1);
      if (stored[0]?.value) {
        verified = verifyPassword(parsed.data.passcode, stored[0].value);
      }
    }

    if (!verified) {
      res.status(401).json({ error: 'Invalid administrator passcode.' });
      return;
    }

    const token = signSessionToken({
      userId: 0,
      uid: 'admin:passcode',
      email: 'admin@everdrink.in',
      role: 'admin',
    });

    res.json({
      token,
      user: {
        id: 0,
        uid: 'admin:passcode',
        email: 'admin@everdrink.in',
        fullName: 'EverDrink Administrator',
        role: 'admin',
        authProvider: 'admin_passcode',
      },
    });
  } catch (err) {
    console.error('Admin login error:', err);
    res.status(500).json({ error: 'Unable to verify administrator passcode.' });
  }
});

// ==================================================
// UNIFIED ENQUIRY SUBMISSION (ALL 10 FORMS)
// ==================================================

app.post('/api/enquiries', optionalAuth, async (req: AuthRequest, res) => {
  const parsed = enquirySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Please check your enquiry details.' });
    return;
  }

  // Honeypot spam trap
  if (parsed.data.website && parsed.data.website.trim().length > 0) {
    res.status(200).json({
      ok: true,
      enquiryCode: 'ED-RECEIVED',
      emailStatus: 'not_configured',
      message: 'Thank you for contacting EverDrink.',
    });
    return;
  }

  const data = parsed.data;
  if (isDuplicateSubmission(data.customerEmail, data.category, data.message)) {
    res.status(429).json({
      error: 'A similar enquiry was submitted moments ago. Please wait a minute before resubmitting.',
    });
    return;
  }

  try {
    await ensureReady();
    const enquiryCode = generateEnquiryCode();
    const userId = req.authUser && req.authUser.id > 0 ? req.authUser.id : null;

    const inserted = await db
      .insert(enquiries)
      .values({
        enquiryCode,
        userId,
        category: data.category,
        subject: data.subject || data.category,
        itemName: data.itemName || '',
        customerName: data.customerName,
        customerEmail: data.customerEmail.toLowerCase(),
        customerPhone: data.customerPhone,
        companyName: data.companyName,
        message: data.message,
        metadata: data.metadata,
        status: 'Pending',
      })
      .returning();

    const enquiryRow = inserted[0];
    if (!enquiryRow) throw new Error('Failed to store enquiry.');

    await db.insert(enquiryHistory).values({
      enquiryId: enquiryRow.id,
      previousStatus: '',
      newStatus: 'Pending',
      note: 'Enquiry submitted via website.',
      updatedByEmail: data.customerEmail.toLowerCase(),
    });

    // Populate specialized relational tables based on enquiry category
    const meta = data.metadata as Record<string, string | number | undefined>;
    if (data.category === 'Distributor Registration') {
      await db.insert(distributorApplications).values({
        enquiryId: enquiryRow.id,
        applicantName: data.customerName,
        email: data.customerEmail.toLowerCase(),
        phone: data.customerPhone,
        businessName: data.companyName || data.customerName,
        territory: String(meta['territory'] || 'Not specified'),
        warehouseSpace: String(meta['warehouseSpace'] || ''),
        investmentCapacity: String(meta['investmentCapacity'] || ''),
        experienceYears: String(meta['experienceYears'] || ''),
      });
    } else if (data.category === 'Franchise Partnership') {
      await db.insert(franchiseApplications).values({
        enquiryId: enquiryRow.id,
        applicantName: data.customerName,
        email: data.customerEmail.toLowerCase(),
        phone: data.customerPhone,
        targetLocation: String(meta['targetLocation'] || 'Not specified'),
        investmentRange: String(meta['investmentRange'] || ''),
        premisesStatus: String(meta['premisesStatus'] || ''),
        background: data.message,
      });
    } else if (data.category === 'Bulk Order') {
      const qtyRaw = Number(meta['quantityCases'] || 100);
      await db.insert(bulkOrderRequests).values({
        enquiryId: enquiryRow.id,
        customerName: data.customerName,
        email: data.customerEmail.toLowerCase(),
        phone: data.customerPhone,
        productName: data.itemName || String(meta['productName'] || 'EverDrink Natural'),
        bottleSize: String(meta['bottleSize'] || '500 ml'),
        quantityCases: Number.isFinite(qtyRaw) && qtyRaw > 0 ? Math.min(qtyRaw, 1_000_000) : 100,
        deliveryLocation: String(meta['deliveryLocation'] || 'Not specified'),
        targetDate: String(meta['targetDate'] || ''),
      });
    } else if (data.category === 'Corporate Supply') {
      await db.insert(corporateEnquiries).values({
        enquiryId: enquiryRow.id,
        contactName: data.customerName,
        email: data.customerEmail.toLowerCase(),
        phone: data.customerPhone,
        companyName: data.companyName || 'Not specified',
        employeeCount: String(meta['employeeCount'] || ''),
        monthlyVolume: String(meta['monthlyVolume'] || ''),
        officeCity: String(meta['officeCity'] || 'Not specified'),
      });
    } else if (data.category === 'General Contact' || data.category === 'Customer Support') {
      await db.insert(contactMessages).values({
        enquiryId: enquiryRow.id,
        senderName: data.customerName,
        email: data.customerEmail.toLowerCase(),
        phone: data.customerPhone,
        subject: data.subject || data.category,
        body: data.message,
      });
    }

    const emailResult = await dispatchEnquiryEmails({
      enquiryCode,
      customerName: data.customerName,
      customerEmail: data.customerEmail.toLowerCase(),
      customerPhone: data.customerPhone,
      companyName: data.companyName,
      category: data.category,
      itemName: data.itemName,
      message: data.message,
      submittedAt: new Date(enquiryRow.createdAt).toISOString(),
    });

    await db
      .update(enquiries)
      .set({
        emailStatus: emailResult.status,
        emailNotice: emailResult.notice,
      })
      .where(eq(enquiries.id, enquiryRow.id));

    res.status(201).json({
      ok: true,
      enquiryCode,
      status: 'Pending',
      emailStatus: emailResult.status,
      emailNotice: emailResult.notice,
      confirmationText:
        'Thank you for contacting EverDrink. We have successfully received your enquiry. Our team will review your request and get back to you. PURE BY NATURE. PREMIUM BY CHOICE.',
    });
  } catch (err) {
    console.error('Submit enquiry error:', err);
    res.status(500).json({ error: 'Unable to submit your enquiry right now. Please try again.' });
  }
});

// ==================================================
// CUSTOMER DASHBOARD ROUTES
// ==================================================

app.get('/api/customer/dashboard', requireAuth, async (req: AuthRequest, res) => {
  const user = req.authUser!;
  if (user.id === 0) {
    res.json({
      user,
      profile: {
        phone: '',
        companyName: 'EverDrink HQ',
        customerType: 'corporate',
        address: '',
        city: '',
        state: '',
        country: 'India',
      },
      enquiries: [],
      orders: [],
    });
    return;
  }

  try {
    await ensureReady();
    const [profileRows, enquiryRows, orderRows] = await Promise.all([
      db.select().from(customers).where(eq(customers.userId, user.id)).limit(1),
      db
        .select()
        .from(enquiries)
        .where(or(eq(enquiries.userId, user.id), eq(enquiries.customerEmail, user.email.toLowerCase())))
        .orderBy(desc(enquiries.createdAt)),
      db
        .select()
        .from(orders)
        .where(or(eq(orders.userId, user.id), eq(orders.customerEmail, user.email.toLowerCase())))
        .orderBy(desc(orders.createdAt)),
    ]);

    const historyList =
      enquiryRows.length > 0
        ? await db
            .select()
            .from(enquiryHistory)
            .where(sql`${enquiryHistory.enquiryId} IN (${sql.join(enquiryRows.map((e) => sql`${e.id}`), sql`, `)})`)
            .orderBy(desc(enquiryHistory.createdAt))
        : [];

    const historyByEnquiry = new Map<number, typeof historyList>();
    for (const h of historyList) {
      const arr = historyByEnquiry.get(h.enquiryId) || [];
      arr.push(h);
      historyByEnquiry.set(h.enquiryId, arr);
    }

    res.json({
      user,
      profile: profileRows[0] || {
        phone: '',
        companyName: '',
        customerType: 'individual',
        address: '',
        city: '',
        state: '',
        country: 'India',
      },
      enquiries: enquiryRows.map((e) => ({
        ...e,
        history: historyByEnquiry.get(e.id) || [],
      })),
      orders: orderRows,
    });
  } catch (err) {
    console.error('Customer dashboard error:', err);
    res.status(500).json({ error: 'Unable to load customer dashboard.' });
  }
});

app.put('/api/customer/profile', requireAuth, async (req: AuthRequest, res) => {
  const user = req.authUser!;
  if (user.id === 0) {
    res.status(400).json({ error: 'Profile updates apply to registered customer accounts.' });
    return;
  }
  const schema = z.object({
    fullName: z.string().trim().min(2).max(120),
    phone: z.string().trim().max(40).default(''),
    companyName: z.string().trim().max(160).default(''),
    customerType: z.enum(['individual', 'retail', 'wholesale', 'corporate', 'hospitality']).default('individual'),
    address: z.string().trim().max(300).default(''),
    city: z.string().trim().max(100).default(''),
    state: z.string().trim().max(100).default(''),
    country: z.string().trim().max(100).default('India'),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid profile data.' });
    return;
  }

  try {
    await ensureReady();
    await db
      .update(users)
      .set({ fullName: parsed.data.fullName, updatedAt: new Date() })
      .where(eq(users.id, user.id));

    const updated = await db
      .insert(customers)
      .values({
        userId: user.id,
        phone: parsed.data.phone,
        companyName: parsed.data.companyName,
        customerType: parsed.data.customerType,
        address: parsed.data.address,
        city: parsed.data.city,
        state: parsed.data.state,
        country: parsed.data.country,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: customers.userId,
        set: {
          phone: parsed.data.phone,
          companyName: parsed.data.companyName,
          customerType: parsed.data.customerType,
          address: parsed.data.address,
          city: parsed.data.city,
          state: parsed.data.state,
          country: parsed.data.country,
          updatedAt: new Date(),
        },
      })
      .returning();

    res.json({ ok: true, profile: updated[0], fullName: parsed.data.fullName });
  } catch (err) {
    console.error('Update customer profile error:', err);
    res.status(500).json({ error: 'Unable to update profile.' });
  }
});

app.post('/api/customer/orders', requireAuth, async (req: AuthRequest, res) => {
  const user = req.authUser!;
  if (user.id === 0) {
    res.status(400).json({ error: 'Please sign in as a customer account to submit orders.' });
    return;
  }
  const parsed = createOrderSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid order details.' });
    return;
  }

  try {
    await ensureReady();
    const catalog = await db.select().from(products);
    const prodMap = new Map(catalog.map((p) => [p.id, p]));

    const lineItems: Array<{ productId: number; name: string; quantity: number; unitPrice: number; bottleSize: string }> = [];
    let subtotal = 0;

    for (const item of parsed.data.items) {
      const prod = prodMap.get(item.productId);
      if (!prod) {
        res.status(400).json({ error: `Selected product (ID ${item.productId}) is no longer available.` });
        return;
      }
      const unitPrice = Number(prod.price);
      subtotal += unitPrice * item.quantity;
      lineItems.push({
        productId: prod.id,
        name: prod.name,
        quantity: item.quantity,
        unitPrice,
        bottleSize: prod.bottleSize,
      });
    }

    const orderNumber = generateOrderNumber();
    const inserted = await db
      .insert(orders)
      .values({
        orderNumber,
        userId: user.id,
        customerName: user.fullName || user.email,
        customerEmail: user.email,
        customerPhone: parsed.data.customerPhone,
        items: lineItems,
        subtotal: subtotal.toFixed(2),
        currency: 'INR',
        status: 'Pending',
        shippingAddress: parsed.data.shippingAddress,
        notes: parsed.data.notes,
      })
      .returning();

    res.status(201).json({ order: inserted[0] });
  } catch (err) {
    console.error('Create order error:', err);
    res.status(500).json({ error: 'Unable to submit order request.' });
  }
});

// ==================================================
// ADMIN DASHBOARD ROUTES (RBAC PROTECTED)
// ==================================================

app.get('/api/admin/overview', requireAdmin, async (_req, res) => {
  try {
    await ensureReady();
    const [
      customerCountRows,
      productCountRows,
      serviceCountRows,
      enquiryRows,
      orderRows,
      distRows,
      franRows,
      bulkRows,
      corpRows,
    ] = await Promise.all([
      db.select({ count: sql<number>`count(*)::int` }).from(users).where(eq(users.role, 'customer')),
      db.select({ count: sql<number>`count(*)::int` }).from(products),
      db.select({ count: sql<number>`count(*)::int` }).from(services),
      db.select().from(enquiries).orderBy(desc(enquiries.createdAt)),
      db.select().from(orders).orderBy(desc(orders.createdAt)),
      db.select({ count: sql<number>`count(*)::int` }).from(distributorApplications),
      db.select({ count: sql<number>`count(*)::int` }).from(franchiseApplications),
      db.select({ count: sql<number>`count(*)::int` }).from(bulkOrderRequests),
      db.select({ count: sql<number>`count(*)::int` }).from(corporateEnquiries),
    ]);

    const pendingEnquiries = enquiryRows.filter((e) => e.status === 'Pending').length;
    const inProgressEnquiries = enquiryRows.filter((e) => e.status === 'In Progress').length;
    const resolvedEnquiries = enquiryRows.filter((e) => e.status === 'Resolved').length;

    const categoryBreakdownMap = new Map<string, number>();
    for (const e of enquiryRows) {
      categoryBreakdownMap.set(e.category, (categoryBreakdownMap.get(e.category) || 0) + 1);
    }

    res.json({
      stats: {
        totalCustomers: customerCountRows[0]?.count ?? 0,
        totalProducts: productCountRows[0]?.count ?? 0,
        totalServices: serviceCountRows[0]?.count ?? 0,
        totalEnquiries: enquiryRows.length,
        pendingEnquiries,
        inProgressEnquiries,
        resolvedEnquiries,
        totalOrders: orderRows.length,
        distributorApplications: distRows[0]?.count ?? 0,
        franchiseApplications: franRows[0]?.count ?? 0,
        bulkOrderRequests: bulkRows[0]?.count ?? 0,
        corporateEnquiries: corpRows[0]?.count ?? 0,
      },
      categoryBreakdown: Array.from(categoryBreakdownMap.entries()).map(([category, count]) => ({
        category,
        count,
      })),
      recentEnquiries: enquiryRows.slice(0, 8),
      recentOrders: orderRows.slice(0, 6),
      emailStatus: getEmailConfigStatus(),
    });
  } catch (err) {
    console.error('Admin overview error:', err);
    res.status(500).json({ error: 'Unable to load admin overview.' });
  }
});

app.get('/api/admin/products', requireAdmin, async (_req, res) => {
  try {
    await ensureReady();
    const [cats, rows] = await Promise.all([
      db.select().from(productCategories).orderBy(productCategories.sortOrder),
      db.select().from(products).orderBy(products.sortOrder, products.id),
    ]);
    res.json({ categories: cats, products: rows });
  } catch (err) {
    console.error('Admin list products error:', err);
    res.status(500).json({ error: 'Failed to load products.' });
  }
});

app.post('/api/admin/products', requireAdmin, async (req, res) => {
  const parsed = productUpsertSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid product fields.' });
    return;
  }
  try {
    await ensureReady();
    const d = parsed.data;
    const baseSlug = slugify(d.slug || d.name) || `product-${Date.now()}`;
    const safePrice = Number(d.price).toFixed(2);

    const inserted = await db
      .insert(products)
      .values({
        name: d.name,
        slug: baseSlug,
        categoryId: d.categoryId ?? null,
        shortTagline: d.shortTagline,
        description: d.description,
        bottleSize: d.bottleSize,
        packagingInfo: d.packagingInfo,
        features: d.features,
        price: safePrice,
        currency: d.currency,
        availabilityStatus: d.availabilityStatus,
        isCommercial: d.isCommercial,
        imageUrl: sanitizeImageUrl(d.imageUrl),
        variantTheme: d.variantTheme,
        isFeatured: d.isFeatured,
        sortOrder: d.sortOrder,
      })
      .returning();

    res.status(201).json({ product: inserted[0] });
  } catch (err: unknown) {
    console.error('Create product error:', err);
    const code = (err as { code?: string })?.code;
    if (code === '23505') {
      res.status(409).json({ error: 'A product with that slug already exists.' });
      return;
    }
    res.status(500).json({ error: 'Failed to create product.' });
  }
});

app.put('/api/admin/products/:id', requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid product ID.' });
    return;
  }
  const parsed = productUpsertSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid product fields.' });
    return;
  }
  try {
    await ensureReady();
    const d = parsed.data;
    const updated = await db
      .update(products)
      .set({
        name: d.name,
        categoryId: d.categoryId ?? null,
        shortTagline: d.shortTagline,
        description: d.description,
        bottleSize: d.bottleSize,
        packagingInfo: d.packagingInfo,
        features: d.features,
        price: Number(d.price).toFixed(2),
        currency: d.currency,
        availabilityStatus: d.availabilityStatus,
        isCommercial: d.isCommercial,
        imageUrl: sanitizeImageUrl(d.imageUrl),
        variantTheme: d.variantTheme,
        isFeatured: d.isFeatured,
        sortOrder: d.sortOrder,
        updatedAt: new Date(),
      })
      .where(eq(products.id, id))
      .returning();

    if (!updated[0]) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    res.json({ product: updated[0] });
  } catch (err) {
    console.error('Update product error:', err);
    res.status(500).json({ error: 'Failed to update product.' });
  }
});

app.delete('/api/admin/products/:id', requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid product ID.' });
    return;
  }
  try {
    await ensureReady();
    const deleted = await db.delete(products).where(eq(products.id, id)).returning();
    if (!deleted[0]) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    res.json({ ok: true });
  } catch (err) {
    console.error('Delete product error:', err);
    res.status(500).json({ error: 'Failed to delete product.' });
  }
});

// Secure product image upload (PNG, JPEG, WEBP <= 2 MB)
app.post('/api/admin/upload-image', requireAdmin, async (req, res) => {
  const schema = z.object({
    dataUrl: z.string().min(20),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid image payload.' });
    return;
  }

  const match = /^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/.exec(parsed.data.dataUrl);
  if (!match) {
    res.status(400).json({ error: 'Only PNG, JPEG, and WEBP image uploads are supported.' });
    return;
  }

  const mime = match[1];
  const base64Data = match[2];
  const buffer = Buffer.from(base64Data, 'base64');
  if (buffer.length > 2 * 1024 * 1024) {
    res.status(400).json({ error: 'Image file must be 2 MB or smaller.' });
    return;
  }

  const ext = mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg';
  const fileName = `product-${crypto.randomUUID()}.${ext}`;

  try {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
    const resolvedTarget = path.resolve(UPLOAD_DIR, fileName);
    if (!resolvedTarget.startsWith(UPLOAD_DIR + path.sep)) {
      res.status(400).json({ error: 'Invalid upload destination.' });
      return;
    }
    fs.writeFileSync(resolvedTarget, buffer);
    res.status(201).json({ imageUrl: `/uploads/${fileName}` });
  } catch (err) {
    console.error('Upload image error:', err);
    res.status(500).json({ error: 'Unable to save uploaded image.' });
  }
});

// Services CRUD
app.get('/api/admin/services', requireAdmin, async (_req, res) => {
  try {
    await ensureReady();
    const rows = await db.select().from(services).orderBy(services.sortOrder, services.serviceNumber);
    res.json({ services: rows });
  } catch (err) {
    console.error('Admin list services error:', err);
    res.status(500).json({ error: 'Failed to load services.' });
  }
});

app.post('/api/admin/services', requireAdmin, async (req, res) => {
  const parsed = serviceUpsertSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid service data.' });
    return;
  }
  try {
    await ensureReady();
    const d = parsed.data;
    const inserted = await db
      .insert(services)
      .values({
        serviceNumber: d.serviceNumber,
        title: d.title,
        slug: slugify(d.slug || d.title) || `service-${Date.now()}`,
        shortDescription: d.shortDescription,
        fullDescription: d.fullDescription,
        highlights: d.highlights,
        idealFor: d.idealFor,
        iconKey: d.iconKey,
        isActive: d.isActive,
        sortOrder: d.sortOrder,
      })
      .returning();
    res.status(201).json({ service: inserted[0] });
  } catch (err) {
    console.error('Create service error:', err);
    res.status(500).json({ error: 'Failed to create service.' });
  }
});

app.put('/api/admin/services/:id', requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid service ID.' });
    return;
  }
  const parsed = serviceUpsertSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid service data.' });
    return;
  }
  try {
    await ensureReady();
    const d = parsed.data;
    const updated = await db
      .update(services)
      .set({
        serviceNumber: d.serviceNumber,
        title: d.title,
        shortDescription: d.shortDescription,
        fullDescription: d.fullDescription,
        highlights: d.highlights,
        idealFor: d.idealFor,
        iconKey: d.iconKey,
        isActive: d.isActive,
        sortOrder: d.sortOrder,
        updatedAt: new Date(),
      })
      .where(eq(services.id, id))
      .returning();
    if (!updated[0]) {
      res.status(404).json({ error: 'Service not found.' });
      return;
    }
    res.json({ service: updated[0] });
  } catch (err) {
    console.error('Update service error:', err);
    res.status(500).json({ error: 'Failed to update service.' });
  }
});

app.delete('/api/admin/services/:id', requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid service ID.' });
    return;
  }
  try {
    await ensureReady();
    const deleted = await db.delete(services).where(eq(services.id, id)).returning();
    if (!deleted[0]) {
      res.status(404).json({ error: 'Service not found.' });
      return;
    }
    res.json({ ok: true });
  } catch (err) {
    console.error('Delete service error:', err);
    res.status(500).json({ error: 'Failed to delete service.' });
  }
});

// Admin Enquiries + History
app.get('/api/admin/enquiries', requireAdmin, async (req, res) => {
  try {
    await ensureReady();
    const categoryFilter = typeof req.query['category'] === 'string' ? req.query['category'].trim() : '';
    const statusFilter = typeof req.query['status'] === 'string' ? req.query['status'].trim() : '';
    const q = typeof req.query['q'] === 'string' ? req.query['q'].trim() : '';

    const conditions = [];
    if (categoryFilter && categoryFilter !== 'all') {
      conditions.push(eq(enquiries.category, categoryFilter));
    }
    if (statusFilter && statusFilter !== 'all') {
      conditions.push(eq(enquiries.status, statusFilter));
    }
    if (q) {
      const pattern = `%${q}%`;
      conditions.push(
        or(
          ilike(enquiries.customerName, pattern),
          ilike(enquiries.customerEmail, pattern),
          ilike(enquiries.enquiryCode, pattern),
          ilike(enquiries.itemName, pattern),
          ilike(enquiries.companyName, pattern),
        ),
      );
    }

    const rows =
      conditions.length > 0
        ? await db.select().from(enquiries).where(and(...conditions)).orderBy(desc(enquiries.createdAt))
        : await db.select().from(enquiries).orderBy(desc(enquiries.createdAt));

    const historyRows =
      rows.length > 0
        ? await db
            .select()
            .from(enquiryHistory)
            .where(sql`${enquiryHistory.enquiryId} IN (${sql.join(rows.map((r) => sql`${r.id}`), sql`, `)})`)
            .orderBy(desc(enquiryHistory.createdAt))
        : [];

    const historyMap = new Map<number, typeof historyRows>();
    for (const h of historyRows) {
      const arr = historyMap.get(h.enquiryId) || [];
      arr.push(h);
      historyMap.set(h.enquiryId, arr);
    }

    res.json({
      enquiries: rows.map((r) => ({ ...r, history: historyMap.get(r.id) || [] })),
    });
  } catch (err) {
    console.error('Admin enquiries error:', err);
    res.status(500).json({ error: 'Failed to load enquiries.' });
  }
});

app.patch('/api/admin/enquiries/:id', requireAdmin, async (req: AuthRequest, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid enquiry ID.' });
    return;
  }
  const schema = z.object({
    status: z.enum(['Pending', 'In Progress', 'Resolved']),
    adminNotes: z.string().trim().max(2000).optional(),
    note: z.string().trim().max(500).optional().default(''),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid status update payload.' });
    return;
  }

  try {
    await ensureReady();
    const existing = await db.select().from(enquiries).where(eq(enquiries.id, id)).limit(1);
    if (!existing[0]) {
      res.status(404).json({ error: 'Enquiry not found.' });
      return;
    }

    const updated = await db
      .update(enquiries)
      .set({
        status: parsed.data.status,
        adminNotes: parsed.data.adminNotes !== undefined ? parsed.data.adminNotes : existing[0].adminNotes,
        updatedAt: new Date(),
      })
      .where(eq(enquiries.id, id))
      .returning();

    await db.insert(enquiryHistory).values({
      enquiryId: id,
      previousStatus: existing[0].status,
      newStatus: parsed.data.status,
      note: parsed.data.note || `Status changed to ${parsed.data.status}.`,
      updatedByEmail: req.authUser?.email || 'admin@everdrink.in',
    });

    // Keep child application table statuses synchronized
    await Promise.all([
      db.update(distributorApplications).set({ status: parsed.data.status }).where(eq(distributorApplications.enquiryId, id)),
      db.update(franchiseApplications).set({ status: parsed.data.status }).where(eq(franchiseApplications.enquiryId, id)),
      db.update(bulkOrderRequests).set({ status: parsed.data.status }).where(eq(bulkOrderRequests.enquiryId, id)),
      db.update(corporateEnquiries).set({ status: parsed.data.status }).where(eq(corporateEnquiries.enquiryId, id)),
      db.update(contactMessages).set({ status: parsed.data.status }).where(eq(contactMessages.enquiryId, id)),
    ]);

    res.json({ enquiry: updated[0] });
  } catch (err) {
    console.error('Update enquiry error:', err);
    res.status(500).json({ error: 'Failed to update enquiry.' });
  }
});

// Specialized partner & bulk applications
app.get('/api/admin/applications', requireAdmin, async (_req, res) => {
  try {
    await ensureReady();
    const [distributors, franchises, bulkOrders, corporates, messages] = await Promise.all([
      db.select().from(distributorApplications).orderBy(desc(distributorApplications.createdAt)),
      db.select().from(franchiseApplications).orderBy(desc(franchiseApplications.createdAt)),
      db.select().from(bulkOrderRequests).orderBy(desc(bulkOrderRequests.createdAt)),
      db.select().from(corporateEnquiries).orderBy(desc(corporateEnquiries.createdAt)),
      db.select().from(contactMessages).orderBy(desc(contactMessages.createdAt)),
    ]);
    res.json({ distributors, franchises, bulkOrders, corporates, messages });
  } catch (err) {
    console.error('Admin applications error:', err);
    res.status(500).json({ error: 'Failed to load partner applications.' });
  }
});

// Admin Orders
app.get('/api/admin/orders', requireAdmin, async (_req, res) => {
  try {
    await ensureReady();
    const rows = await db.select().from(orders).orderBy(desc(orders.createdAt));
    res.json({ orders: rows });
  } catch (err) {
    console.error('Admin orders error:', err);
    res.status(500).json({ error: 'Failed to load orders.' });
  }
});

app.patch('/api/admin/orders/:id', requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  const schema = z.object({
    status: z.enum(['Pending', 'Confirmed', 'Processing', 'Dispatched', 'Delivered', 'Cancelled']),
  });
  const parsed = schema.safeParse(req.body);
  if (!Number.isInteger(id) || id <= 0 || !parsed.success) {
    res.status(400).json({ error: 'Invalid order update.' });
    return;
  }
  try {
    await ensureReady();
    const updated = await db
      .update(orders)
      .set({ status: parsed.data.status, updatedAt: new Date() })
      .where(eq(orders.id, id))
      .returning();
    if (!updated[0]) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    res.json({ order: updated[0] });
  } catch (err) {
    console.error('Update order error:', err);
    res.status(500).json({ error: 'Failed to update order status.' });
  }
});

// Admin Customers
app.get('/api/admin/customers', requireAdmin, async (_req, res) => {
  try {
    await ensureReady();
    const rows = await db
      .select({
        id: users.id,
        fullName: users.fullName,
        email: users.email,
        role: users.role,
        authProvider: users.authProvider,
        createdAt: users.createdAt,
        phone: customers.phone,
        companyName: customers.companyName,
        customerType: customers.customerType,
        city: customers.city,
        country: customers.country,
      })
      .from(users)
      .leftJoin(customers, eq(users.id, customers.userId))
      .orderBy(desc(users.createdAt));

    res.json({ customers: rows });
  } catch (err) {
    console.error('Admin customers error:', err);
    res.status(500).json({ error: 'Failed to load customers.' });
  }
});

// Admin CMS Site Content
app.get('/api/admin/content', requireAdmin, async (_req, res) => {
  try {
    await ensureReady();
    const rows = await db.select().from(siteContent).orderBy(siteContent.id);
    res.json({ items: rows });
  } catch (err) {
    console.error('Admin content error:', err);
    res.status(500).json({ error: 'Failed to load site content.' });
  }
});

app.put('/api/admin/content/:key', requireAdmin, async (req, res) => {
  const key = String(req.params.key).trim();
  const schema = z.object({ value: z.string().max(10000) });
  const parsed = schema.safeParse(req.body);
  if (!key || !parsed.success) {
    res.status(400).json({ error: 'Invalid content update.' });
    return;
  }
  try {
    await ensureReady();
    const updated = await db
      .update(siteContent)
      .set({ value: parsed.data.value, updatedAt: new Date() })
      .where(eq(siteContent.key, key))
      .returning();
    if (!updated[0]) {
      res.status(404).json({ error: 'Content key not found.' });
      return;
    }
    res.json({ item: updated[0] });
  } catch (err) {
    console.error('Update content error:', err);
    res.status(500).json({ error: 'Failed to update site content.' });
  }
});

// Unknown API routes return clean JSON 404
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

app.use('/uploads', express.static(UPLOAD_DIR, { dotfiles: 'ignore' }), (_req, res) => {
  res.status(404).json({ error: 'Uploaded asset not found.' });
});

async function startServer() {
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`EVERDRINK server listening on http://0.0.0.0:${PORT} (${isProd ? 'production' : 'development'})`);
  });

  const shutdown = (signal: string) => {
    console.log(`${signal} received, closing EVERDRINK HTTP server...`);
    server.close(() => {
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10_000).unref();
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

startServer().catch((err) => {
  console.error('Failed to start EVERDRINK server:', err);
  process.exit(1);
});
