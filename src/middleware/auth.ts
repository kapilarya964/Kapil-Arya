import type { Request, Response, NextFunction } from 'express';
import { eq } from 'drizzle-orm';
import { adminAuth } from '../lib/firebase-admin.ts';
import { db } from '../db/index.ts';
import { customers, users } from '../db/schema.ts';
import { verifySessionToken } from '../server/auth-utils.ts';

export interface AuthenticatedUser {
  id: number;
  uid: string;
  email: string;
  fullName: string;
  role: 'customer' | 'admin';
  authProvider: string;
}

export interface AuthRequest extends Request {
  authUser?: AuthenticatedUser;
}

function getConfiguredAdminEmails(): string[] {
  const raw = process.env['ADMIN_EMAILS'] || '';
  return raw
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

async function resolveUserFromToken(token: string): Promise<AuthenticatedUser | null> {
  // 1. Check custom signed EverDrink session token
  if (token.startsWith('ed.')) {
    const payload = verifySessionToken(token);
    if (!payload) return null;

    if (payload.userId === 0 && payload.role === 'admin') {
      return {
        id: 0,
        uid: payload.uid,
        email: payload.email,
        fullName: 'EverDrink Administrator',
        role: 'admin',
        authProvider: 'admin_passcode',
      };
    }

    const found = await db
      .select({
        id: users.id,
        uid: users.uid,
        email: users.email,
        fullName: users.fullName,
        role: users.role,
        authProvider: users.authProvider,
        isActive: users.isActive,
      })
      .from(users)
      .where(eq(users.id, payload.userId))
      .limit(1);

    const row = found[0];
    if (!row || !row.isActive) return null;

    return {
      id: row.id,
      uid: row.uid,
      email: row.email,
      fullName: row.fullName,
      role: row.role === 'admin' ? 'admin' : 'customer',
      authProvider: row.authProvider,
    };
  }

  // 2. Verify Firebase ID Token (Google Sign-In)
  try {
    const decoded = await adminAuth.verifyIdToken(token);
    const email = (decoded.email || '').trim().toLowerCase();
    const uid = decoded.uid;
    if (!uid || !email) return null;

    const fullName = decoded.name || email.split('@')[0] || 'EverDrink Member';
    const isAdminEnv = getConfiguredAdminEmails().includes(email);

    const existingRows = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
    let userRow = existingRows[0];

    if (!userRow) {
      // Check if an account with this email already exists (only link when Google verifies email)
      const byEmail = decoded.email_verified
        ? await db.select().from(users).where(eq(users.email, email)).limit(1)
        : [];
      if (byEmail[0]) {
        const updated = await db
          .update(users)
          .set({
            uid,
            fullName: byEmail[0].fullName || fullName,
            role: isAdminEnv ? 'admin' : byEmail[0].role,
            updatedAt: new Date(),
          })
          .where(eq(users.id, byEmail[0].id))
          .returning();
        userRow = updated[0];
      } else {
        const inserted = await db
          .insert(users)
          .values({
            uid,
            email,
            fullName,
            authProvider: 'google',
            role: isAdminEnv ? 'admin' : 'customer',
          })
          .onConflictDoUpdate({
            target: users.uid,
            set: { email, updatedAt: new Date() },
          })
          .returning();
        userRow = inserted[0];
      }
    } else if (isAdminEnv && userRow.role !== 'admin') {
      const updated = await db
        .update(users)
        .set({ role: 'admin', updatedAt: new Date() })
        .where(eq(users.id, userRow.id))
        .returning();
      userRow = updated[0];
    }

    if (!userRow || !userRow.isActive) return null;

    // Ensure customer profile row exists
    await db
      .insert(customers)
      .values({ userId: userRow.id })
      .onConflictDoNothing({ target: customers.userId });

    return {
      id: userRow.id,
      uid: userRow.uid,
      email: userRow.email,
      fullName: userRow.fullName,
      role: userRow.role === 'admin' ? 'admin' : 'customer',
      authProvider: userRow.authProvider,
    };
  } catch (err) {
    console.error('Firebase token verification error:', err);
    return null;
  }
}

function extractBearer(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice('Bearer '.length).trim();
  return token || null;
}

export const optionalAuth = async (req: AuthRequest, _res: Response, next: NextFunction): Promise<void> => {
  const token = extractBearer(req);
  if (!token) {
    next();
    return;
  }
  try {
    const resolved = await resolveUserFromToken(token);
    if (resolved) {
      req.authUser = resolved;
    }
  } catch (err) {
    console.error('Optional auth lookup failed:', err);
  }
  next();
};

export const requireAuth = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  const token = extractBearer(req);
  if (!token) {
    res.status(401).json({ error: 'Authentication required. Please sign in.' });
    return;
  }
  try {
    const resolved = await resolveUserFromToken(token);
    if (!resolved) {
      res.status(401).json({ error: 'Invalid or expired session. Please sign in again.' });
      return;
    }
    req.authUser = resolved;
    next();
  } catch (err) {
    console.error('Auth verification error:', err);
    res.status(500).json({ error: 'Authentication service temporarily unavailable.' });
  }
};

export const requireAdmin = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  const token = extractBearer(req);
  if (!token) {
    res.status(401).json({ error: 'Administrator authentication required.' });
    return;
  }
  try {
    const resolved = await resolveUserFromToken(token);
    if (!resolved) {
      res.status(401).json({ error: 'Invalid or expired administrator session.' });
      return;
    }
    if (resolved.role !== 'admin') {
      res.status(403).json({ error: 'Forbidden: Administrator permissions are required.' });
      return;
    }
    req.authUser = resolved;
    next();
  } catch (err) {
    console.error('Admin verification error:', err);
    res.status(500).json({ error: 'Authentication service temporarily unavailable.' });
  }
};
