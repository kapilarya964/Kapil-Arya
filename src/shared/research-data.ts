export interface ResearchBlock {
  title: string;
  evidenceType: 'Industry Context' | 'Estimate / Range' | 'Business Assumption';
  summary: string;
  points: string[];
}

export const MARKET_RESEARCH_SECTIONS: ResearchBlock[] = [
  {
    title: 'Beverage Industry Overview',
    evidenceType: 'Industry Context',
    summary:
      'Packaged drinking water represents the highest-volume segment of India’s non-alcoholic beverage market, supported by rising urbanization, travel mobility, hospitality recovery, and hygiene awareness. Globally, consumers continue diversifying toward premium table waters, sparkling water, and lower-sugar functional formats.',
    points: [
      'Retail packaged water relies heavily on wide distribution reach, shelf availability, and repeat purchase frequency.',
      'Institutional B2B channels (offices, hotels, banquets, weddings, and events) provide steadier bulk order volumes and predictable fulfillment calendars.',
      'International benchmark brands prove strong margin potential for cohesive packaging design (glass, navy/silver visual cues, and crisp brand storytelling).',
    ],
  },
  {
    title: 'Current Market Trends',
    evidenceType: 'Industry Context',
    summary:
      'Packaging sustainability, premium table presentation, digital B2B ordering, and diversified beverage portfolios are reshaping distributor and buyer expectations across metro and Tier-2/3 cities.',
    points: [
      'Growing shift from generic plastic labels toward cleaner, minimalist bottle branding in hotels, conferences, and executive boardrooms.',
      'Rising preference for recyclability messaging and lightweight PET / returnable glass alternatives where logistics permit.',
      'Higher demand for transparent online enquiry, bulk quoting, and distributor onboarding rather than purely offline phone trees.',
      'Clearer regulatory scrutiny in India (BIS IS 14543 for packaged drinking water, FSSAI licensing) requiring accurate label claims.',
    ],
  },
  {
    title: 'Target Audience & Customer Requirements',
    evidenceType: 'Business Assumption',
    summary:
      'EverDrink targets four complementary customer segments with distinct packaging, pricing, and fulfillment expectations.',
    points: [
      'Everyday Retail Consumers: Reliable taste, clean tamper-evident cap, affordable single-serve 500 ml / 1 L pricing.',
      'Supermarkets & General Trade: Shelf-ready 24-pack cartons, consistent supply cadence, competitive retailer margin.',
      'Corporate & Hospitality Buyers: Aesthetic navy-and-silver table bottles, scheduled recurring deliveries, consolidated invoicing.',
      'Distributors & Franchise Applicants: Transparent territory terms, clear distinction between live and planned SKUs, responsive partner support.',
    ],
  },
  {
    title: 'Brand Positioning & Unique Selling Proposition (USP)',
    evidenceType: 'Business Assumption',
    summary:
      'Positioned at the accessible-premium tier under the tagline "PURE BY NATURE. PREMIUM BY CHOICE.", EverDrink bridges everyday affordability with international corporate-grade presentation.',
    points: [
      'Distinctive visual identity: Deep navy serif typography paired with silver accents and crisp transparent clarity.',
      'Unified digital platform connecting product discovery, 8 specialized services, bulk quotes, distributor intake, and customer tracking.',
      'Honest portfolio transparency: Clearly separates commercially available lines from pre-launch concepts.',
    ],
  },
  {
    title: 'Revenue Model & Commercial Opportunities',
    evidenceType: 'Estimate / Range',
    summary:
      'Revenue streams scale across multi-tier B2B and direct institutional channels as regulatory approvals and regional bottling partnerships come online.',
    points: [
      'Primary revenue (illustrative assumption): Wholesale case sales to regional distributors and general trade.',
      'Recurring revenue: Monthly corporate workplace water supply agreements and hospitality dining contracts.',
      'Event-driven volume: Seasonal peak demand across weddings, summits, exhibitions, and festivals.',
      'Future margin expansion: Higher-ASP concepts (EverDrink Mineral, Sparkling, Energy, Hydrate) following lab validation and compliance.',
    ],
  },
  {
    title: 'Distribution, Retail & Future Expansion Strategy',
    evidenceType: 'Business Assumption',
    summary:
      'Phased regional expansion prioritizes dense cluster logistics to protect freight unit economics before scaling nationally or internationally.',
    points: [
      'Phase 1 (Local Cluster): Establish core EverDrink Natural availability via direct corporate, hospitality, and pilot retail accounts.',
      'Phase 2 (Regional Network): Onboard verified city distributors and super-stockists using the digital Distributor Registration pipeline.',
      'Phase 3 (Portfolio Expansion): Introduce compliant glass Mineral and Sparkling SKUs for hotels, cafes, and modern trade.',
      'Phase 4 (Multi-State & Export Readiness): Evaluate co-packing partnerships, franchise nodes, and international trade compliance.',
    ],
  },
];

export const COMPETITOR_MATRIX = [
  {
    brand: 'Bisleri',
    market: 'India (National Leader)',
    positioning: 'Mass-market trust & widest reach',
    formats: '250 ml – 20 L PET, Wedza, Vedica (premium)',
    everdrinkDifferentiation: 'More boutique navy-and-silver visual identity and unified digital B2B enquiry portal.',
  },
  {
    brand: 'Kinley (Coca-Cola)',
    market: 'India (Global Backed)',
    positioning: 'Reliable everyday FMCG distribution',
    formats: '250 ml – 2 L PET',
    everdrinkDifferentiation: 'Dedicated hospitality, wedding, and custom corporate supply focus with agile onboarding.',
  },
  {
    brand: 'Aquafina (PepsiCo)',
    market: 'India & International',
    positioning: 'Mainstream purified water & QSR reach',
    formats: '500 ml, 1 L, 2 L PET',
    everdrinkDifferentiation: 'Direct partner application workflow and premium minimalist corporate presentation.',
  },
  {
    brand: 'Bailley (Parle Agro)',
    market: 'India',
    positioning: 'Value-focused high-volume retail',
    formats: '250 ml – 20 L PET',
    everdrinkDifferentiation: 'Clear tiering into Mineral, Sparkling, and future functional concepts.',
  },
  {
    brand: 'Evian / Acqua Panna',
    market: 'International / Luxury India',
    positioning: 'Ultra-premium imported natural mineral water',
    formats: 'Glass & premium PET (330 ml – 1 L)',
    everdrinkDifferentiation: 'Accessible-premium domestic price positioning suited for wider Indian hospitality scale.',
  },
  {
    brand: 'Perrier / S.Pellegrino',
    market: 'International',
    positioning: 'Iconic sparkling dining table water',
    formats: 'Glass & cans (250 ml – 750 ml)',
    everdrinkDifferentiation: 'Planned EverDrink Sparkling concept targets similar dining aesthetics at local cost structure.',
  },
];

export const SWOT_DATA = {
  strengths: [
    'Cohesive, timeless Navy Blue, White, and Silver international brand identity.',
    'Full-stack digital platform linking frontend, backend API, PostgreSQL database, customer & admin dashboards.',
    'Transparent product labeling distinguishing commercial supply from planned beverage concepts.',
    'Eight structured service lines covering B2C, retail, wholesale, corporate, hospitality, and partnerships.',
  ],
  weaknesses: [
    'New market entrant without legacy retail shelf presence or nationwide bottling plants yet.',
    'Higher initial unit logistics cost before route density and co-packing volume scale.',
    'Pre-launch concepts (Mineral, Sparkling, Energy, Hydrate) require R&D and regulatory approvals.',
    'Official @everdrink.in transactional mailbox requires DNS/SMTP setup before live outbound emails.',
  ],
  opportunities: [
    'Rapid expansion of corporate workplaces, co-working spaces, boutique hotels, and destination weddings.',
    'Growing willingness to adopt visually refined bottled water for boardrooms and events.',
    'Digital B2B ordering and streamlined distributor intake across underserved Tier-2/3 markets.',
    'Long-term brand extension into carbonated table water and functional beverages.',
  ],
  threats: [
    'Intense price competition and trade discounting by entrenched national beverage conglomerates.',
    'Strict compliance requirements (BIS, FSSAI, EPR plastic waste rules) and fluctuating PET resin costs.',
    'Thin distribution margins in general trade if freight distances exceed optimal plant radius.',
    'Brand imitation risks necessitating trademark registration and tamper-evident packaging.',
  ],
};

export interface PrdSection {
  number: number;
  title: string;
  body: string;
  details: string[];
}

export const PRD_SECTIONS: PrdSection[] = [
  {
    number: 1,
    title: 'Executive Summary',
    body: 'EVERDRINK is a scalable beverage business platform designed to launch and operate a premium packaged drinking water and beverage brand under the tagline "PURE BY NATURE. PREMIUM BY CHOICE." It unifies customer discovery, B2B partner intake, enquiry routing, role-protected administration, and PostgreSQL persistence.',
    details: [
      'Covers flagship EverDrink Natural plus 4 clearly flagged proposed beverage concepts.',
      'Digitizes all 8 core service workflows from retail supply to distributor partnerships.',
      'Built on React, TypeScript, Tailwind CSS, Express.js, Drizzle ORM, Cloud SQL PostgreSQL, and Firebase Authentication.',
    ],
  },
  {
    number: 2,
    title: 'Project Overview',
    body: 'Unlike a static brochure site, the EverDrink web application functions as an operational hub connecting public visitors, registered customers, prospective distributors, and internal administrators against a single relational database.',
    details: [
      'Domain identity configured for everdrink.in (mail delivery activated once domain/mailbox is verified).',
      'Clean separation of live commercial listings vs. proposed pre-launch concepts.',
    ],
  },
  {
    number: 3,
    title: 'Business Objectives',
    body: 'Establish credible international brand equity online, capture qualified retail/wholesale/corporate/distributor leads in a structured database, and give operators full self-service control over pricing, products, services, and enquiry status.',
    details: [
      '100% of website forms persist to PostgreSQL with unique reference codes (ED-YYYY-XXXXXX).',
      'Eliminate unconfigured mock workflows by validating inputs and storing real records.',
    ],
  },
  {
    number: 4,
    title: 'Problem Statement',
    body: 'Emerging beverage brands often suffer from fragmented enquiry handling across informal chat apps, static product PDFs with outdated prices, and unverified partner submissions lacking structured tracking.',
    details: [
      'No centralized status visibility for customers checking quote or application progress.',
      'No single source of truth linking distributor applications, corporate leads, and bulk order requests.',
    ],
  },
  {
    number: 5,
    title: 'Proposed Solution',
    body: 'A cohesive full-stack business platform featuring a public showcase, 10 specialized enquiry intake channels, customer self-service dashboard, RBAC-protected admin console, and server-side email dispatch architecture.',
    details: [
      'Dual authentication: Google Sign-In via Firebase Auth and scrypt-hashed email/password accounts.',
      'Configurable SMTP / Resend email module prepared for verified @everdrink.in delivery.',
    ],
  },
  {
    number: 6,
    title: 'Target Audience',
    body: 'Primary personas span everyday retail shoppers, supermarket/store procurement leads, corporate facility managers, hospitality/event planners, wholesale traders, and prospective territory distributors/franchisees.',
    details: [
      'Individual buyers seeking reliable supply and product clarity.',
      'B2B decision makers evaluating case sizes, packaging standards, and delivery cadence.',
    ],
  },
  {
    number: 7,
    title: 'Market Research Summary',
    body: 'Packaged drinking water anchors India’s non-alcoholic beverage volumes. Differentiated aesthetics, disciplined regional logistics, and digital B2B workflows are the highest-leverage wedges for a challenger brand.',
    details: [
      'Clear labeling separates verified industry context from business assumptions and estimates.',
      'No unverified medical, therapeutic, or certification claims are published anywhere on the platform.',
    ],
  },
  {
    number: 8,
    title: 'Competitor Analysis Summary',
    body: 'Evaluates domestic leaders (Bisleri, Kinley, Aquafina, Bailley) and international benchmarks (Evian, Acqua Panna, Perrier, S.Pellegrino) to position EverDrink in the accessible-premium tier.',
    details: [
      'Full comparison matrix rendered in the Business Research tab above.',
      'Emphasizes modern corporate-hospitality aesthetic and unified digital ordering.',
    ],
  },
  {
    number: 9,
    title: 'Product Requirements',
    body: 'Dynamic database-backed catalogue featuring 5 product lines: EverDrink Natural (Commercial), EverDrink Mineral, EverDrink Sparkling, EverDrink Energy, and EverDrink Hydrate (Proposed Concepts).',
    details: [
      'Each SKU stores name, slug, category, bottle size, packaging, features list, configurable price, availability, commercial flag, and image.',
      'Admin CRUD supports adding, editing, deleting, pricing updates, and PNG/JPEG/WEBP image uploads.',
    ],
  },
  {
    number: 10,
    title: 'Services Requirements',
    body: 'All 8 official services are stored in PostgreSQL with dedicated overview cards, full detail views, ideal-for segments, key highlights, and pre-filled service enquiry forms.',
    details: [
      '1. Premium Drinking Water Supply · 2. Retail & Store Supply · 3. Wholesale Distribution · 4. Corporate Beverage Solutions',
      '5. Events & Hospitality Supply · 6. Bulk Order Services · 7. Distributor & Franchise Partnerships · 8. Customer Support & Assistance',
    ],
  },
  {
    number: 11,
    title: 'Functional Requirements',
    body: 'Complete page routing across Home, About, Products, Product Detail, Services, Service Detail, Partnerships, Distributor Registration, Bulk Orders, Corporate Supply, Research & PRD, Contact, Support, Login, Register, Customer Dashboard, Admin Dashboard, Privacy, and Terms.',
    details: [
      'Server-calculated order totals from live database product prices.',
      'Unified enquiry submission engine writing both central enquiries table and specialized relational sub-tables.',
    ],
  },
  {
    number: 12,
    title: 'Non-Functional Requirements',
    body: 'Responsive layouts across mobile, tablet, and desktop (1440px baseline), WCAG AA contrast, tabular numeric formatting, graceful empty/loading/error states, and sub-200ms UI interaction feedback.',
    details: [
      'Reduced-motion support via prefers-reduced-motion media query.',
      'Strict image safety with fallback vector mockups ensuring zero broken image frames.',
    ],
  },
  {
    number: 13,
    title: 'User Journey',
    body: 'Visitors land on the EverDrink hero showcase, explore products or the 8 services, inspect specifications or business research, submit a targeted enquiry (or sign in to place an order request), and receive a unique tracking ID visible in their Customer Dashboard.',
    details: [
      'Administrators review incoming requests, filter by category/status, record internal notes, and update statuses (Pending -> In Progress -> Resolved).',
    ],
  },
  {
    number: 14,
    title: 'UI/UX Requirements',
    body: 'Navy Blue (#0A1F44), Crisp White (#FFFFFF), Ice Mist (#F4F7FB), and Brushed Silver (#C8D3E0) palette anchored by Playfair Display serif branding, Plus Jakarta Sans UI typography, and JetBrains Mono tabular data.',
    details: [
      'Single-row 3-zone header navigation with no wrapped links or decorative badge clutter.',
      'Clean hairline dividers, zero pill clutter, consistent spacing ratios, and responsive slide-over mobile nav.',
    ],
  },
  {
    number: 15,
    title: 'Technical Architecture',
    body: 'Unified Node.js / Express.js server serving Vite-built React SPA static assets in production (Vite middleware in dev) alongside RESTful /api/* endpoints connected to Cloud SQL PostgreSQL via Drizzle ORM.',
    details: [
      'No browser-direct database credentials; all SQL access strictly server-side.',
      'Firebase ID tokens verified cryptographically via Firebase Admin SDK.',
    ],
  },
  {
    number: 16,
    title: 'Frontend Architecture',
    body: 'Modular React 19 + TypeScript application organized into shared types, context state, reusable navigation/footer/bottle visuals, public brand pages, customer portal, admin console, and research/PRD modules.',
    details: [
      'Auth session tokens kept exclusively in memory (never written to localStorage).',
      'Client-side SPA routing with hash synchronization for reload-safe navigation.',
    ],
  },
  {
    number: 17,
    title: 'Backend Architecture',
    body: 'Express.js server (`server.ts`) structured with Zod request validation, scrypt password hashing, HMAC-signed custom sessions, RBAC middleware, lazy idempotent database seeding, and Resend/SMTP email service.',
    details: [
      'No startup connection probes; pg.Pool connects lazily on request.',
      'In-memory 60-second duplicate enquiry guard plus honeypot spam field.',
    ],
  },
  {
    number: 18,
    title: 'Database Design (PostgreSQL)',
    body: '17 normalized relational tables managed via Drizzle ORM (`src/db/schema.ts`): roles, users, admins, customers, product_categories, products, services, orders, enquiries, enquiry_history, distributor_applications, franchise_applications, bulk_order_requests, corporate_enquiries, contact_messages, site_content, and system_settings.',
    details: [
      'Foreign keys with explicit cascade / set-null semantics maintain referential integrity.',
      'Automated timestamps (`created_at`, `updated_at`) across transactional tables.',
    ],
  },
  {
    number: 19,
    title: 'API Documentation',
    body: 'All REST endpoints use JSON payloads, parameterized Drizzle queries, strict HTTP status codes, and Bearer Authorization for protected routes.',
    details: [
      'Public: GET /api/bootstrap, /api/products, /api/products/:slug, /api/services, /api/services/:slug, POST /api/enquiries',
      'Auth: POST /api/auth/register, /api/auth/login, /api/auth/admin-setup, /api/auth/admin-login, GET /api/auth/me, /api/auth/admin-status',
      'Customer (requireAuth): GET /api/customer/dashboard, PUT /api/customer/profile, POST /api/customer/orders',
      'Admin (requireAdmin): GET /api/admin/overview, CRUD /api/admin/products, POST /api/admin/upload-image, CRUD /api/admin/services, GET/PATCH /api/admin/enquiries, GET /api/admin/applications, GET/PATCH /api/admin/orders, GET /api/admin/customers, GET/PUT /api/admin/content',
    ],
  },
  {
    number: 20,
    title: 'Security Requirements',
    body: 'Server-side secrets stay exclusively in environment variables; passwords hashed with per-user salted scrypt; constant-time token/passcode verification; parameterized SQL; strict HTML escaping on outbound emails; path traversal confinement on uploads; X-Content-Type-Options and strict Referrer-Policy headers.',
    details: [
      'No wildcard CORS on authenticated endpoints; no X-Frame-Options blocking preview frames.',
      'Admin passcode setup uses atomic one-time claim locked once set or overridden by ADMIN_PASSCODE.',
    ],
  },
  {
    number: 21,
    title: 'Admin Permissions & RBAC',
    body: 'Role-based access control enforces separation between customer accounts and administrators. Every `/api/admin/*` route rejects unauthenticated calls (401) and non-admin callers (403).',
    details: [
      'Initial admin can claim the one-time setup passcode inside the Admin portal or configure ADMIN_PASSCODE / ADMIN_EMAILS in environment secrets.',
      'Administrators can manage products, pricing, availability, images, services, enquiries, orders, customers, and editable site copy.',
    ],
  },
  {
    number: 22,
    title: 'Testing Strategy',
    body: 'Combines TypeScript static verification, Vite production bundling, database schema introspection against `information_schema.columns`, manual API validation, and responsive viewport QA.',
    details: [
      'Verify form validation, duplicate submission guard, customer isolation, admin RBAC rejection, and graceful unconfigured-email messaging.',
      'Confirm zero broken images and accessible contrast across light and navy surfaces.',
    ],
  },
  {
    number: 23,
    title: 'Deployment Strategy',
    body: 'Deploy the Node.js Express server via `npm run build` followed by `npm start` (`tsx server.ts`) connected to Cloud SQL PostgreSQL with runtime secrets (`SQL_HOST`, `SQL_USER`, `SQL_PASSWORD`, `SQL_DB_NAME`, `ADMIN_PASSCODE`, email credentials).',
    details: [
      'Configure DNS SPF, DKIM, and DMARC records on `everdrink.in` before enabling live outbound emails.',
      'Set automated daily PostgreSQL backups and retention policies on Cloud SQL.',
    ],
  },
  {
    number: 24,
    title: 'Development Roadmap',
    body: 'Executed across structured phases from business discovery through database provisioning, core APIs, storefront UI, customer/admin dashboards, email infrastructure, and verification.',
    details: [
      'Phases 1–3: Research, Brand Identity, PRD & Schema Architecture',
      'Phases 4–8: Full-Stack Website, Express API, Cloud SQL PostgreSQL, Customer & Admin Dashboards',
      'Phases 9–11: Business Email Wiring, Security Verification, Production Deployment & Handover',
    ],
  },
  {
    number: 25,
    title: 'Future Scope',
    body: 'Planned platform evolution once commercial distribution matures.',
    details: [
      'Online payment gateway integration (Razorpay / Stripe) with automated GST invoicing.',
      'Distributor inventory portal, territory heatmaps, and shipment GPS tracking.',
      'Multi-language storefront support for international export markets and QR batch traceability.',
      'Automated recurring corporate hydration subscriptions and sustainability bottle-return metrics.',
    ],
  },
];
