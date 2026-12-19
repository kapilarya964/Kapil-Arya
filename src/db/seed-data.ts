import { db } from './index.ts';
import { productCategories, roles, services, siteContent } from './schema.ts';

let seededOnce = false;

export const INITIAL_ROLES = [
  {
    name: 'customer',
    description: 'Registered customer with access to own profile, orders, and enquiries.',
    permissions: ['profile:read', 'profile:write', 'enquiries:own', 'orders:own'],
  },
  {
    name: 'admin',
    description: 'Operations administrator managing products, services, enquiries, orders, and CMS content.',
    permissions: [
      'catalog:manage',
      'services:manage',
      'enquiries:manage',
      'orders:manage',
      'customers:read',
      'content:manage',
    ],
  },
  {
    name: 'super_admin',
    description: 'Full platform governance including role assignments and configuration.',
    permissions: ['*'],
  },
];

export const INITIAL_CATEGORIES = [
  {
    slug: 'packaged-water',
    name: 'Packaged Drinking Water',
    description: 'Core everyday and mineral-balanced bottled drinking water lines.',
    sortOrder: 1,
  },
  {
    slug: 'sparkling',
    name: 'Sparkling Water',
    description: 'Carbonated table water concepts designed for dining, events, and hospitality.',
    sortOrder: 2,
  },
  {
    slug: 'functional-beverages',
    name: 'Functional Beverages',
    description: 'Proposed energy and hydration beverage concepts under development.',
    sortOrder: 3,
  },
];

export const INITIAL_PRODUCTS = [
  {
    slug: 'everdrink-natural',
    name: 'EverDrink Natural',
    categorySlug: 'packaged-water',
    shortTagline: 'Flagship premium packaged drinking water.',
    description:
      'EverDrink Natural is our core packaged drinking water line crafted for crisp taste, clarity, and dependable everyday hydration across retail, corporate workplaces, and hospitality venues. Indicative pricing shown for business enquiries.',
    bottleSize: '500 ml (also planned: 250 ml, 1 L, 20 L)',
    packagingInfo: 'Recyclable clear PET bottle with navy tamper-evident cap and moisture-resistant silver-white label. Case pack: 24 bottles.',
    features: [
      'Multi-stage filtration and quality-controlled bottling process',
      'Clear recyclable PET packaging with sealed tamper-evident cap',
      'Designed for retail shelves, offices, travel, and dining tables',
      'Configurable bulk case packs for wholesale and event buyers',
    ],
    price: '20.00',
    currency: 'INR',
    availabilityStatus: 'Available',
    isCommercial: true,
    imageUrl: '/assets/aistudio/ever_drink_png_d01fcfa8.png',
    variantTheme: 'natural',
    isFeatured: true,
    sortOrder: 1,
  },
  {
    slug: 'everdrink-mineral',
    name: 'EverDrink Mineral',
    categorySlug: 'packaged-water',
    shortTagline: 'Mineral-enhanced drinking water concept.',
    description:
      'A proposed mineral-balanced drinking water concept positioned for discerning consumers, executive boardrooms, and fine hospitality. Specifications, mineral profile targets, and regulatory approvals are finalized prior to commercial release.',
    bottleSize: '750 ml (concept: 500 ml, 1 L)',
    packagingInfo: 'Proposed clear glass and thick-wall recyclable PET options with brushed silver-accented wrap label. Case pack: 12 / 24 units.',
    features: [
      'Proposed balanced mineral formulation for smooth mouthfeel',
      'Concept packaging tailored for premium dining and boardrooms',
      'Designed for hospitality table service and boutique retail',
      'Pre-launch concept — commercial specifications subject to final approval',
    ],
    price: '45.00',
    currency: 'INR',
    availabilityStatus: 'Proposed Concept',
    isCommercial: false,
    imageUrl: '',
    variantTheme: 'mineral',
    isFeatured: true,
    sortOrder: 2,
  },
  {
    slug: 'everdrink-sparkling',
    name: 'EverDrink Sparkling',
    categorySlug: 'sparkling',
    shortTagline: 'Premium carbonated sparkling water concept.',
    description:
      'A proposed finely carbonated sparkling water designed for hotels, lounges, celebratory events, and modern retail. Balanced effervescence without added sugar or artificial flavoring.',
    bottleSize: '330 ml (concept: 500 ml, 750 ml)',
    packagingInfo: 'Proposed sleek cobalt-accented glass bottle and brushed-silver aluminum can format. Case pack: 24 units.',
    features: [
      'Fine, crisp carbonation tailored for chilled serving',
      'Zero-sugar concept suited for pairing with dining and mocktails',
      'Proposed glass and recyclable can formats for hotels and cafés',
      'Pre-launch concept — available for distributor interest enquiries',
    ],
    price: '65.00',
    currency: 'INR',
    availabilityStatus: 'Proposed Concept',
    isCommercial: false,
    imageUrl: '',
    variantTheme: 'sparkling',
    isFeatured: true,
    sortOrder: 3,
  },
  {
    slug: 'everdrink-energy',
    name: 'EverDrink Energy',
    categorySlug: 'functional-beverages',
    shortTagline: 'Modern energy beverage concept.',
    description:
      'A proposed energy beverage line currently in concept and formulation planning. Created to explore modern urban retail, convenience stores, and active lifestyle channels following full regulatory review. No medical or performance claims are made.',
    bottleSize: '250 ml (concept: 330 ml)',
    packagingInfo: 'Proposed matte navy and brushed silver sleek aluminum can. Case pack: 24 cans.',
    features: [
      'Sleek matte-navy and silver international can design concept',
      'Targeted at convenience retail, gyms, and event sponsorships',
      'Formulation subject to full FSSAI / local regulatory compliance prior to launch',
      'Proposed concept — open for feedback and retail buyer enquiries',
    ],
    price: '95.00',
    currency: 'INR',
    availabilityStatus: 'Proposed Concept',
    isCommercial: false,
    imageUrl: '',
    variantTheme: 'energy',
    isFeatured: false,
    sortOrder: 4,
  },
  {
    slug: 'everdrink-hydrate',
    name: 'EverDrink Hydrate',
    categorySlug: 'functional-beverages',
    shortTagline: 'Everyday hydration beverage concept.',
    description:
      'A proposed light hydration beverage concept aimed at daily commuters, sports clubs, and warm-weather retail markets. Currently in product discovery and packaging validation stage; no unverified nutritional or health claims are made.',
    bottleSize: '500 ml (concept: 750 ml)',
    packagingInfo: 'Proposed ergonomic grip recyclable PET bottle with flip-sport cap option. Case pack: 24 bottles.',
    features: [
      'Proposed ergonomic bottle design for on-the-go convenience',
      'Positioned as a refreshing everyday beverage concept',
      'Open to distributor, corporate campus, and retail pilot enquiries',
      'Proposed concept — final nutrition panel pending laboratory testing',
    ],
    price: '50.00',
    currency: 'INR',
    availabilityStatus: 'Proposed Concept',
    isCommercial: false,
    imageUrl: '',
    variantTheme: 'hydrate',
    isFeatured: false,
    sortOrder: 5,
  },
];

export const INITIAL_SERVICES = [
  {
    slug: 'premium-drinking-water-supply',
    serviceNumber: 1,
    title: 'Premium Drinking Water Supply',
    shortDescription: 'Providing premium packaged drinking water for everyday hydration.',
    fullDescription:
      'Reliable supply of EverDrink packaged drinking water tailored for households, residential communities, and individual buyers seeking clean packaging, crisp taste, and dependable delivery coordination.',
    highlights: [
      'Consistent bottle quality and tamper-evident sealing',
      'Flexible pack quantities for regular replenishment',
      'Dedicated order tracking through customer portal',
      'Transparent indicative pricing and schedule confirmation',
    ],
    idealFor: 'Households, residential societies, clinics, and everyday consumers',
    iconKey: 'droplets',
    sortOrder: 1,
  },
  {
    slug: 'retail-store-supply',
    serviceNumber: 2,
    title: 'Retail & Store Supply',
    shortDescription: 'Supplying EverDrink products to retail shops, supermarkets and stores.',
    fullDescription:
      'Structured retail replenishment for general trade outlets, modern supermarkets, convenience stores, and specialty grocers. Includes shelf-ready case packs and brand display guidance.',
    highlights: [
      'Shelf-ready 24-unit case configurations',
      'Consistent navy-and-silver visual presence on shelf',
      'Repeat restocking schedules coordinated with regional partners',
      'Direct retail partnership enquiry and onboarding workflow',
    ],
    idealFor: 'Supermarkets, kirana stores, convenience chains, and specialty grocers',
    iconKey: 'store',
    sortOrder: 2,
  },
  {
    slug: 'wholesale-distribution',
    serviceNumber: 3,
    title: 'Wholesale Distribution',
    shortDescription: 'Bulk beverage supply for wholesalers and business distributors.',
    fullDescription:
      'Volume-oriented beverage procurement for regional wholesalers, cash-and-carry operators, and institutional traders requiring predictable dispatch planning and tiered commercial pricing.',
    highlights: [
      'Tiered volume quote options based on case commitments',
      'Palletized loading and regional dispatch coordination',
      'Single point of contact for repeat purchase orders',
      'Real-time enquiry status tracking via admin & customer portal',
    ],
    idealFor: 'Beverage wholesalers, super stockists, and institutional suppliers',
    iconKey: 'truck',
    sortOrder: 3,
  },
  {
    slug: 'corporate-beverage-solutions',
    serviceNumber: 4,
    title: 'Corporate Beverage Solutions',
    shortDescription: 'Beverage supply solutions for offices, companies and corporate workplaces.',
    fullDescription:
      'Scheduled packaged drinking water and planned beverage line supply for offices, IT parks, co-working spaces, and conference rooms with consolidated invoicing and reliable recurring delivery.',
    highlights: [
      'Dedicated recurring delivery cadence for office floors and meeting rooms',
      'Compact 250 ml, 500 ml, and 1 L bottle planning for boardrooms',
      'Dedicated corporate account enquiry management',
      'Centralized order history and monthly replenishment coordination',
    ],
    idealFor: 'Corporate headquarters, IT parks, co-working hubs, and conference centers',
    iconKey: 'building',
    sortOrder: 4,
  },
  {
    slug: 'events-hospitality-supply',
    serviceNumber: 5,
    title: 'Events & Hospitality Supply',
    shortDescription: 'Beverage solutions for hotels, restaurants, weddings and special events.',
    fullDescription:
      'Refined table-ready bottled water and upcoming sparkling concepts designed to elevate guest presentation across boutique hotels, fine dining restaurants, banquets, weddings, and private gatherings.',
    highlights: [
      'Event-specific quantity estimation and timed venue dispatch',
      'Clean premium bottle styling suitable for formal table settings',
      'Support for weddings, summits, exhibitions, and banquets',
      'Buffer stock planning options for high-attendance functions',
    ],
    idealFor: 'Hotels, restaurants, caterers, wedding planners, and event organizers',
    iconKey: 'wine',
    sortOrder: 5,
  },
  {
    slug: 'bulk-order-services',
    serviceNumber: 6,
    title: 'Bulk Order Services',
    shortDescription: 'Convenient bulk ordering options for individual and business customers.',
    fullDescription:
      'Streamlined bulk quote and order intake for large one-time or periodic requirements—ranging from community programs and sports meets to retail promotions and seasonal stockpiling.',
    highlights: [
      'Structured bulk order request form capturing case count and target date',
      'Transparent quotation review before fulfillment confirmation',
      'Direct backend logging with unique reference tracking ID',
      'Flexible bottle size selection based on commercial availability',
    ],
    idealFor: 'Event hosts, educational institutions, NGOs, and commercial buyers',
    iconKey: 'package',
    sortOrder: 6,
  },
  {
    slug: 'distributor-franchise-partnerships',
    serviceNumber: 7,
    title: 'Distributor & Franchise Partnerships',
    shortDescription: 'Building business partnerships and expanding the EverDrink distribution network.',
    fullDescription:
      'Structured expansion model inviting ambitious entrepreneurs, regional distributors, and territory partners to evaluate EverDrink distributorship and future franchise opportunities across India and international markets.',
    highlights: [
      'Territory-based application review covering warehouse and network readiness',
      'Dedicated distributor and franchise intake forms',
      'Transparent evaluation workflow managed in the Admin Dashboard',
      'Planned brand identity and trade-marketing enablement kits',
    ],
    idealFor: 'Regional distributors, FMCG entrepreneurs, and franchise investors',
    iconKey: 'handshake',
    sortOrder: 7,
  },
  {
    slug: 'customer-support-assistance',
    serviceNumber: 8,
    title: 'Customer Support & Assistance',
    shortDescription: 'Dedicated assistance for product enquiries, orders and customer feedback.',
    fullDescription:
      'Responsive customer care connecting buyers, partners, and prospective distributors directly with the EverDrink team for product details, order updates, feedback, and service coordination.',
    highlights: [
      'Centralized enquiry logging with unique reference IDs',
      'Status visibility: Pending, In Progress, and Resolved',
      'Automatic acknowledgement workflow once business email is configured',
      'Self-service enquiry history inside the Customer Dashboard',
    ],
    idealFor: 'All retail buyers, corporate clients, distributors, and visitors',
    iconKey: 'headphones',
    sortOrder: 8,
  },
];

export const INITIAL_SITE_CONTENT = [
  {
    key: 'hero_tagline',
    label: 'Primary Brand Tagline',
    value: 'PURE BY NATURE. PREMIUM BY CHOICE.',
  },
  {
    key: 'hero_slogan',
    label: 'Secondary Slogan',
    value: 'REFRESH YOUR EVERY MOMENT.',
  },
  {
    key: 'hero_subtitle',
    label: 'Hero Supporting Narrative',
    value:
      'An international beverage platform built on clarity, modern packaging, and dependable retail, wholesale, corporate, and hospitality supply.',
  },
  {
    key: 'about_summary',
    label: 'About EverDrink Overview',
    value:
      'EverDrink is a modern beverage and packaged drinking water venture uniting timeless navy-and-silver aesthetics with disciplined distribution planning. Beginning with our flagship EverDrink Natural drinking water line and expanding through carefully evaluated mineral, sparkling, energy, and hydration concepts, we partner with retailers, corporate workplaces, hospitality venues, and regional distributors.',
  },
  {
    key: 'office_region',
    label: 'Headquarters / Market Focus',
    value: 'India & International Expansion (everdrink.in)',
  },
  {
    key: 'public_email_label',
    label: 'Official Business Email Display',
    value: 'kapilarya964@gmail.com',
  },
  {
    key: 'demo_testimonials_json',
    label: 'Demo Testimonials (Clearly Labelled JSON)',
    value: JSON.stringify([
      {
        name: 'Rohan Malhotra',
        role: 'Procurement Manager',
        organization: 'Sample Corporate Park (Demo)',
        quote:
          'Demo entry: Having a single digital portal to log monthly drinking water cases and track enquiry status keeps our office operations predictable.',
      },
      {
        name: 'Meera Nair',
        role: 'Banquet Operations Lead',
        organization: 'Harborview Hospitality (Demo)',
        quote:
          'Demo entry: The clean navy-and-silver bottle aesthetic fits seamlessly beside formal dinnerware at conferences and wedding banquets.',
      },
      {
        name: 'Vikram Deshmukh',
        role: 'Regional FMCG Trader',
        organization: 'Deccan Retail Distributors (Demo)',
        quote:
          'Demo entry: Clear separation between commercially available lines and upcoming beverage concepts gives distributors confidence during onboarding.',
      },
    ]),
  },
];

export async function ensureSeeded(): Promise<void> {
  if (seededOnce) return;

  for (const r of INITIAL_ROLES) {
    await db
      .insert(roles)
      .values(r)
      .onConflictDoNothing({ target: roles.name });
  }

  for (const cat of INITIAL_CATEGORIES) {
    await db
      .insert(productCategories)
      .values(cat)
      .onConflictDoNothing({ target: productCategories.slug });
  }

  // Sample products intentionally not auto-seeded so the catalogue starts at 0 until added via Admin Dashboard.

  for (const svc of INITIAL_SERVICES) {
    await db
      .insert(services)
      .values(svc)
      .onConflictDoNothing({ target: services.slug });
  }

  for (const item of INITIAL_SITE_CONTENT) {
    await db
      .insert(siteContent)
      .values(item)
      .onConflictDoNothing({ target: siteContent.key });
  }

  seededOnce = true;
}
