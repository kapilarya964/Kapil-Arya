export const ENQUIRY_CATEGORIES = [
  'General Contact',
  'Product Enquiry',
  'Bulk Order',
  'Wholesale Enquiry',
  'Retail Partnership',
  'Corporate Supply',
  'Distributor Registration',
  'Franchise Partnership',
  'Customer Support',
  'Business Collaboration',
] as const;

export type EnquiryCategory = (typeof ENQUIRY_CATEGORIES)[number];

export type EnquiryStatus = 'Pending' | 'In Progress' | 'Resolved';

export type AvailabilityStatus = 'Available' | 'Pre-Launch' | 'Proposed Concept' | 'Out of Stock';

export type OrderStatus = 'Pending' | 'Confirmed' | 'Processing' | 'Dispatched' | 'Delivered' | 'Cancelled';

export type PageId =
  | 'home'
  | 'about'
  | 'products'
  | 'product-detail'
  | 'services'
  | 'service-detail'
  | 'partnerships'
  | 'distributor'
  | 'bulk-orders'
  | 'corporate'
  | 'research'
  | 'contact'
  | 'support'
  | 'login'
  | 'register'
  | 'dashboard'
  | 'admin'
  | 'privacy'
  | 'terms';

export interface ProductCategory {
  id: number;
  slug: string;
  name: string;
  description: string;
  sortOrder: number;
}

export interface ProductItem {
  id: number;
  slug: string;
  name: string;
  categoryId: number | null;
  categoryName?: string;
  shortTagline: string;
  description: string;
  bottleSize: string;
  packagingInfo: string;
  features: string[];
  price: string;
  currency: string;
  availabilityStatus: string;
  isCommercial: boolean;
  imageUrl: string;
  variantTheme: string;
  isFeatured: boolean;
  sortOrder: number;
}

export interface ServiceItem {
  id: number;
  slug: string;
  serviceNumber: number;
  title: string;
  shortDescription: string;
  fullDescription: string;
  highlights: string[];
  idealFor: string;
  iconKey: string;
  isActive: boolean;
  sortOrder: number;
}

export interface SiteContentItem {
  id: number;
  key: string;
  label: string;
  value: string;
}

export interface DemoTestimonial {
  name: string;
  role: string;
  organization: string;
  quote: string;
}

export interface AuthUserProfile {
  id: number;
  uid: string;
  email: string;
  fullName: string;
  role: 'customer' | 'admin';
  authProvider: string;
}

export interface CustomerProfile {
  phone: string;
  companyName: string;
  customerType: string;
  address: string;
  city: string;
  state: string;
  country: string;
}

export interface EnquiryHistoryRow {
  id: number;
  enquiryId: number;
  previousStatus: string;
  newStatus: string;
  note: string;
  updatedByEmail: string;
  createdAt: string;
}

export interface EnquiryRecord {
  id: number;
  enquiryCode: string;
  userId: number | null;
  category: string;
  subject: string;
  itemName: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  companyName: string;
  message: string;
  metadata: Record<string, unknown>;
  status: string;
  emailStatus: string;
  emailNotice: string;
  adminNotes: string;
  createdAt: string;
  updatedAt: string;
  history?: EnquiryHistoryRow[];
}

export interface OrderRecord {
  id: number;
  orderNumber: string;
  userId: number | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  items: Array<{ productId: number; name: string; quantity: number; unitPrice: number; bottleSize: string }>;
  subtotal: string;
  currency: string;
  status: string;
  shippingAddress: string;
  notes: string;
  createdAt: string;
}

export interface EmailConfigSummary {
  configured: boolean;
  provider: string;
  hasRecipient: boolean;
  hasSender: boolean;
}
