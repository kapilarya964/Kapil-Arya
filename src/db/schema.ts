import { relations } from 'drizzle-orm';
import {
  boolean,
  integer,
  jsonb,
  numeric,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export const roles = pgTable('roles', {
  id: serial('id').primaryKey(),
  name: text('name').notNull().unique(), // 'customer', 'admin', 'super_admin'
  description: text('description').notNull(),
  permissions: jsonb('permissions').$type<string[]>().notNull().default([]),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(), // Firebase UID or 'local:<uuid>'
  email: text('email').notNull().unique(),
  fullName: text('full_name').notNull().default(''),
  passwordHash: text('password_hash'), // scrypt hash for email/password accounts
  authProvider: text('auth_provider').notNull().default('google'), // 'google' | 'password'
  role: text('role').notNull().default('customer'), // 'customer' | 'admin'
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const admins = pgTable('admins', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull()
    .unique(),
  roleId: integer('role_id').references(() => roles.id, { onDelete: 'set null' }),
  department: text('department').notNull().default('Operations'),
  canManageCatalog: boolean('can_manage_catalog').notNull().default(true),
  canManageEnquiries: boolean('can_manage_enquiries').notNull().default(true),
  canManageContent: boolean('can_manage_content').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const customers = pgTable('customers', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull()
    .unique(),
  phone: text('phone').notNull().default(''),
  companyName: text('company_name').notNull().default(''),
  customerType: text('customer_type').notNull().default('individual'), // 'individual' | 'retail' | 'wholesale' | 'corporate' | 'hospitality'
  address: text('address').notNull().default(''),
  city: text('city').notNull().default(''),
  state: text('state').notNull().default(''),
  country: text('country').notNull().default('India'),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const productCategories = pgTable('product_categories', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  description: text('description').notNull().default(''),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const products = pgTable('products', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  categoryId: integer('category_id').references(() => productCategories.id, {
    onDelete: 'set null',
  }),
  shortTagline: text('short_tagline').notNull().default(''),
  description: text('description').notNull(),
  bottleSize: text('bottle_size').notNull(),
  packagingInfo: text('packaging_info').notNull(),
  features: jsonb('features').$type<string[]>().notNull().default([]),
  price: numeric('price', { precision: 10, scale: 2 }).notNull().default('0.00'),
  currency: text('currency').notNull().default('INR'),
  availabilityStatus: text('availability_status').notNull().default('Proposed Concept'), // 'Available' | 'Pre-Launch' | 'Proposed Concept' | 'Out of Stock'
  isCommercial: boolean('is_commercial').notNull().default(false),
  imageUrl: text('image_url').notNull().default(''),
  variantTheme: text('variant_theme').notNull().default('natural'), // 'natural' | 'mineral' | 'sparkling' | 'energy' | 'hydrate'
  isFeatured: boolean('is_featured').notNull().default(false),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const services = pgTable('services', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  serviceNumber: integer('service_number').notNull(),
  title: text('title').notNull(),
  shortDescription: text('short_description').notNull(),
  fullDescription: text('full_description').notNull(),
  highlights: jsonb('highlights').$type<string[]>().notNull().default([]),
  idealFor: text('ideal_for').notNull().default(''),
  iconKey: text('icon_key').notNull().default('droplets'),
  isActive: boolean('is_active').notNull().default(true),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const orders = pgTable('orders', {
  id: serial('id').primaryKey(),
  orderNumber: text('order_number').notNull().unique(),
  userId: integer('user_id').references(() => users.id, { onDelete: 'set null' }),
  customerName: text('customer_name').notNull(),
  customerEmail: text('customer_email').notNull(),
  customerPhone: text('customer_phone').notNull().default(''),
  items: jsonb('items')
    .$type<Array<{ productId: number; name: string; quantity: number; unitPrice: number; bottleSize: string }>>()
    .notNull()
    .default([]),
  subtotal: numeric('subtotal', { precision: 12, scale: 2 }).notNull().default('0.00'),
  currency: text('currency').notNull().default('INR'),
  status: text('status').notNull().default('Pending'), // 'Pending' | 'Confirmed' | 'Processing' | 'Dispatched' | 'Delivered' | 'Cancelled'
  shippingAddress: text('shipping_address').notNull().default(''),
  notes: text('notes').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const enquiries = pgTable('enquiries', {
  id: serial('id').primaryKey(),
  enquiryCode: text('enquiry_code').notNull().unique(),
  userId: integer('user_id').references(() => users.id, { onDelete: 'set null' }),
  category: text('category').notNull(), // one of the 10 official enquiry categories
  subject: text('subject').notNull().default(''),
  itemName: text('item_name').notNull().default(''),
  customerName: text('customer_name').notNull(),
  customerEmail: text('customer_email').notNull(),
  customerPhone: text('customer_phone').notNull().default(''),
  companyName: text('company_name').notNull().default(''),
  message: text('message').notNull(),
  metadata: jsonb('metadata').$type<Record<string, unknown>>().notNull().default({}),
  status: text('status').notNull().default('Pending'), // 'Pending' | 'In Progress' | 'Resolved'
  emailStatus: text('email_status').notNull().default('not_configured'), // 'sent' | 'not_configured' | 'failed'
  emailNotice: text('email_notice').notNull().default(''),
  adminNotes: text('admin_notes').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const enquiryHistory = pgTable('enquiry_history', {
  id: serial('id').primaryKey(),
  enquiryId: integer('enquiry_id')
    .references(() => enquiries.id, { onDelete: 'cascade' })
    .notNull(),
  previousStatus: text('previous_status').notNull().default(''),
  newStatus: text('new_status').notNull(),
  note: text('note').notNull().default(''),
  updatedByEmail: text('updated_by_email').notNull().default('system'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const distributorApplications = pgTable('distributor_applications', {
  id: serial('id').primaryKey(),
  enquiryId: integer('enquiry_id').references(() => enquiries.id, { onDelete: 'cascade' }),
  applicantName: text('applicant_name').notNull(),
  email: text('email').notNull(),
  phone: text('phone').notNull().default(''),
  businessName: text('business_name').notNull(),
  territory: text('territory').notNull(),
  warehouseSpace: text('warehouse_space').notNull().default(''),
  investmentCapacity: text('investment_capacity').notNull().default(''),
  experienceYears: text('experience_years').notNull().default(''),
  status: text('status').notNull().default('Pending'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const franchiseApplications = pgTable('franchise_applications', {
  id: serial('id').primaryKey(),
  enquiryId: integer('enquiry_id').references(() => enquiries.id, { onDelete: 'cascade' }),
  applicantName: text('applicant_name').notNull(),
  email: text('email').notNull(),
  phone: text('phone').notNull().default(''),
  targetLocation: text('target_location').notNull(),
  investmentRange: text('investment_range').notNull().default(''),
  premisesStatus: text('premises_status').notNull().default(''),
  background: text('background').notNull().default(''),
  status: text('status').notNull().default('Pending'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const bulkOrderRequests = pgTable('bulk_order_requests', {
  id: serial('id').primaryKey(),
  enquiryId: integer('enquiry_id').references(() => enquiries.id, { onDelete: 'cascade' }),
  customerName: text('customer_name').notNull(),
  email: text('email').notNull(),
  phone: text('phone').notNull().default(''),
  productName: text('product_name').notNull(),
  bottleSize: text('bottle_size').notNull().default('500 ml'),
  quantityCases: integer('quantity_cases').notNull().default(100),
  deliveryLocation: text('delivery_location').notNull(),
  targetDate: text('target_date').notNull().default(''),
  status: text('status').notNull().default('Pending'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const corporateEnquiries = pgTable('corporate_enquiries', {
  id: serial('id').primaryKey(),
  enquiryId: integer('enquiry_id').references(() => enquiries.id, { onDelete: 'cascade' }),
  contactName: text('contact_name').notNull(),
  email: text('email').notNull(),
  phone: text('phone').notNull().default(''),
  companyName: text('company_name').notNull(),
  employeeCount: text('employee_count').notNull().default(''),
  monthlyVolume: text('monthly_volume').notNull().default(''),
  officeCity: text('office_city').notNull(),
  status: text('status').notNull().default('Pending'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const contactMessages = pgTable('contact_messages', {
  id: serial('id').primaryKey(),
  enquiryId: integer('enquiry_id').references(() => enquiries.id, { onDelete: 'cascade' }),
  senderName: text('sender_name').notNull(),
  email: text('email').notNull(),
  phone: text('phone').notNull().default(''),
  subject: text('subject').notNull(),
  body: text('body').notNull(),
  status: text('status').notNull().default('Pending'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const siteContent = pgTable('site_content', {
  id: serial('id').primaryKey(),
  key: text('key').notNull().unique(),
  label: text('label').notNull(),
  value: text('value').notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const systemSettings = pgTable('system_settings', {
  key: text('key').primaryKey(),
  value: text('value').notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Relations
export const productCategoriesRelations = relations(productCategories, ({ many }) => ({
  products: many(products),
}));

export const productsRelations = relations(products, ({ one }) => ({
  category: one(productCategories, {
    fields: [products.categoryId],
    references: [productCategories.id],
  }),
}));

export const enquiriesRelations = relations(enquiries, ({ many, one }) => ({
  history: many(enquiryHistory),
  user: one(users, {
    fields: [enquiries.userId],
    references: [users.id],
  }),
}));

export const enquiryHistoryRelations = relations(enquiryHistory, ({ one }) => ({
  enquiry: one(enquiries, {
    fields: [enquiryHistory.enquiryId],
    references: [enquiries.id],
  }),
}));
