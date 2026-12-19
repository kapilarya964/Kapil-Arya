import { useState } from 'react';
import { ArrowRight, Mail, MapPin, Phone } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { EnquiryForm } from '../components/EnquiryForm.tsx';

export function PartnershipsPage() {
  const { navigate } = useApp();
  const [formMode, setFormMode] = useState<'Franchise Partnership' | 'Retail Partnership' | 'Wholesale Enquiry' | 'Business Collaboration'>('Franchise Partnership');

  return (
    <div className="ever-page-enter max-w-[1200px] mx-auto px-5 md:px-8 py-12 md:py-16 space-y-12">
      <div className="space-y-3 pb-8 border-b border-[#DDE5EF] max-w-2xl">
        <p className="text-xs font-medium text-[#64748B]">Business Partnerships · Network Expansion</p>
        <h1 className="font-serif text-3xl md:text-4xl font-semibold text-[#0A1F44]">
          Grow With EverDrink
        </h1>
        <p className="text-sm md:text-base text-[#475569] leading-relaxed">
          We collaborate with retail outlets, regional wholesalers, franchise investors, corporate workplaces, and hospitality groups across India and international trade corridors.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {[
          {
            title: 'Distributor Network',
            desc: 'Territory-based FMCG distribution for EverDrink product lines.',
            action: () => navigate('distributor'),
            label: 'Register as Distributor',
          },
          {
            title: 'Bulk Order Quotes',
            desc: 'Large-volume event, wedding, and institutional hydration supply.',
            action: () => navigate('bulk-orders'),
            label: 'Open Bulk Quote Form',
          },
          {
            title: 'Corporate Supply',
            desc: 'Scheduled drinking water replenishment for modern offices.',
            action: () => navigate('corporate'),
            label: 'Corporate Solutions',
          },
          {
            title: 'Franchise & Trade',
            desc: 'Evaluate city franchise, retail chain, or collaboration models.',
            action: () => setFormMode('Franchise Partnership'),
            label: 'Apply Below',
          },
        ].map((card) => (
          <div key={card.title} className="p-5 border border-[#DDE5EF] rounded-lg bg-white flex flex-col justify-between space-y-4">
            <div className="space-y-1.5">
              <h2 className="font-serif text-lg font-semibold text-[#0A1F44]">{card.title}</h2>
              <p className="text-xs text-[#475569] leading-relaxed">{card.desc}</p>
            </div>
            <button
              type="button"
              onClick={card.action}
              className="text-xs font-semibold text-[#0A1F44] hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              {card.label} <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>

      <div className="space-y-5">
        <div className="flex flex-wrap gap-1 p-1 bg-[#F4F7FB] border border-[#DDE5EF] rounded-lg w-fit">
          {(
            [
              'Franchise Partnership',
              'Retail Partnership',
              'Wholesale Enquiry',
              'Business Collaboration',
            ] as const
          ).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setFormMode(m)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-md cursor-pointer whitespace-nowrap ${
                formMode === m ? 'bg-[#0A1F44] text-white' : 'text-[#475569] hover:text-[#0A1F44]'
              }`}
            >
              {m}
            </button>
          ))}
        </div>

        <div className="max-w-3xl">
          <EnquiryForm
            key={formMode}
            defaultCategory={formMode}
            lockCategory
            extraMode={formMode === 'Franchise Partnership' ? 'franchise' : 'none'}
            title={formMode}
            subtitle="All partnership applications are recorded in PostgreSQL and tracked inside the Admin Dashboard."
            submitLabel={`Submit ${formMode}`}
          />
        </div>
      </div>
    </div>
  );
}

export function DistributorPage() {
  return (
    <div className="ever-page-enter max-w-[1200px] mx-auto px-5 md:px-8 py-12 md:py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-5 space-y-5">
          <p className="text-xs font-medium text-[#64748B]">Distributor Registration</p>
          <h1 className="font-serif text-3xl md:text-4xl font-semibold text-[#0A1F44]">
            Join the EverDrink Distribution Network
          </h1>
          <p className="text-sm md:text-base text-[#475569] leading-relaxed">
            Share your preferred city or district, storage capability, and FMCG experience. Our partnerships team reviews every submission against planned regional supply routes.
          </p>
          <div className="pt-4 border-t border-[#DDE5EF] space-y-3 text-sm text-[#334155]">
            <p><strong className="text-[#0A1F44]">Step 1:</strong> Submit territory application with warehouse details.</p>
            <p><strong className="text-[#0A1F44]">Step 2:</strong> Receive a unique reference ID and status tracking.</p>
            <p><strong className="text-[#0A1F44]">Step 3:</strong> Commercial review covering margins, MOQs, and logistics.</p>
          </div>
        </div>
        <div className="lg:col-span-7">
          <EnquiryForm
            defaultCategory="Distributor Registration"
            lockCategory
            extraMode="distributor"
            title="Territory Distributor Application"
            subtitle="All fields are validated and saved directly to the distributor applications database."
            submitLabel="Submit Distributor Application"
          />
        </div>
      </div>
    </div>
  );
}

export function BulkOrdersPage() {
  const { enquiryPrefill } = useApp();
  return (
    <div className="ever-page-enter max-w-[1200px] mx-auto px-5 md:px-8 py-12 md:py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-5 space-y-5">
          <p className="text-xs font-medium text-[#64748B]">Bulk Order Services</p>
          <h1 className="font-serif text-3xl md:text-4xl font-semibold text-[#0A1F44]">
            Volume Beverage Supply for Events & Trade
          </h1>
          <p className="text-sm md:text-base text-[#475569] leading-relaxed">
            Request tailored quotations for weddings, conferences, hotels, festivals, educational campuses, or wholesale stock replenishment.
          </p>
          <div className="pt-4 border-t border-[#DDE5EF] space-y-2 text-sm text-[#475569]">
            <p>Standard case pack: 24 bottles (250 ml / 500 ml) or 12 bottles (1 L).</p>
            <p>Custom delivery scheduling based on regional fleet availability.</p>
          </div>
        </div>
        <div className="lg:col-span-7">
          <EnquiryForm
            defaultCategory="Bulk Order"
            defaultItemName={enquiryPrefill?.itemName || 'EverDrink Natural'}
            lockCategory
            extraMode="bulk"
            title="Request a Bulk Order Quotation"
            subtitle="Specify bottle format, case count, and target venue city."
            submitLabel="Submit Bulk Quote Request"
          />
        </div>
      </div>
    </div>
  );
}

export function CorporateSupplyPage() {
  return (
    <div className="ever-page-enter max-w-[1200px] mx-auto px-5 md:px-8 py-12 md:py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-5 space-y-5">
          <p className="text-xs font-medium text-[#64748B]">Corporate Beverage Solutions</p>
          <h1 className="font-serif text-3xl md:text-4xl font-semibold text-[#0A1F44]">
            Reliable Hydration for Modern Workplaces
          </h1>
          <p className="text-sm md:text-base text-[#475569] leading-relaxed">
            Designed for corporate offices, IT parks, co-working hubs, and executive boardrooms seeking clean presentation and predictable recurring deliveries.
          </p>
          <div className="pt-4 border-t border-[#DDE5EF] space-y-2 text-sm text-[#475569]">
            <p>Single point of contact for procurement and monthly replenishment.</p>
            <p>Compact boardroom bottles plus everyday floor supply options.</p>
          </div>
        </div>
        <div className="lg:col-span-7">
          <EnquiryForm
            defaultCategory="Corporate Supply"
            lockCategory
            extraMode="corporate"
            title="Corporate Supply Enquiry"
            subtitle="Estimate headcount and monthly case demand for a custom supply schedule."
            submitLabel="Submit Corporate Enquiry"
          />
        </div>
      </div>
    </div>
  );
}

export function ContactPage() {
  const { content, emailStatus } = useApp();
  return (
    <div className="ever-page-enter max-w-[1200px] mx-auto px-5 md:px-8 py-12 md:py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-4 space-y-6">
          <div className="space-y-2">
            <p className="text-xs font-medium text-[#64748B]">Contact Us</p>
            <h1 className="font-serif text-3xl md:text-4xl font-semibold text-[#0A1F44]">
              Get in Touch With EverDrink
            </h1>
            <p className="text-sm text-[#475569] leading-relaxed">
              Reach out for product details, wholesale pricing, retail partnerships, corporate supply, or general enquiries.
            </p>
          </div>

          <div className="space-y-4 pt-4 border-t border-[#DDE5EF] text-sm text-[#334155]">
            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 text-[#0A1F44] shrink-0 mt-1" />
              <div>
                <p className="font-semibold text-[#0A1F44]">Email</p>
                {content['public_email_label'] && content['public_email_label'].includes('@') ? (
                  <a
                    href={`mailto:${content['public_email_label']}`}
                    className="text-xs text-[#0A1F44] font-mono underline hover:text-[#143266]"
                  >
                    {content['public_email_label']}
                  </a>
                ) : (
                  <p className="text-xs text-[#64748B] font-mono">everdrink.in</p>
                )}
                <p className="text-xs text-[#475569] mt-0.5">
                  {emailStatus.configured
                    ? 'Automated email dispatch active.'
                    : 'All form enquiries are saved directly in the database and visible in the Admin Dashboard.'}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-[#0A1F44] shrink-0 mt-1" />
              <div>
                <p className="font-semibold text-[#0A1F44]">Region</p>
                <p className="text-xs text-[#475569]">{content['office_region'] || 'India & International Markets'}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="w-4 h-4 text-[#0A1F44] shrink-0 mt-1" />
              <div>
                <p className="font-semibold text-[#0A1F44]">Support Desk</p>
                <p className="text-xs text-[#475569]">Use the form to receive a tracked enquiry reference ID immediately.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-8">
          <EnquiryForm
            defaultCategory="General Contact"
            title="Send Us a Message"
            subtitle="Choose any of the 10 enquiry categories so your request reaches the right team."
          />
        </div>
      </div>
    </div>
  );
}

export function SupportPage() {
  const { navigate } = useApp();
  return (
    <div className="ever-page-enter max-w-[1200px] mx-auto px-5 md:px-8 py-12 md:py-16 space-y-12">
      <div className="space-y-3 pb-8 border-b border-[#DDE5EF] max-w-2xl">
        <p className="text-xs font-medium text-[#64748B]">Customer Support & Assistance</p>
        <h1 className="font-serif text-3xl md:text-4xl font-semibold text-[#0A1F44]">
          How Can We Assist You?
        </h1>
        <p className="text-sm md:text-base text-[#475569] leading-relaxed">
          Track previous enquiries inside your{' '}
          <button
            type="button"
            onClick={() => navigate('dashboard')}
            className="text-[#0A1F44] font-semibold underline cursor-pointer"
          >
            Customer Dashboard
          </button>{' '}
          or submit a new support ticket below.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-5">
          {[
            {
              q: 'How do I check my enquiry status?',
              a: 'Sign in using the same email address used on your enquiry form to view Pending, In Progress, and Resolved status updates inside your Customer Dashboard.',
            },
            {
              q: 'Which products are commercially available today?',
              a: 'Each catalogue card and detail page clearly labels whether a product is Commercially Available or a Proposed Pre-Launch Concept.',
            },
            {
              q: 'How are bulk or distributor requests reviewed?',
              a: 'Applications are stored directly in our PostgreSQL database with a unique tracking ID and reviewed inside the EverDrink Admin Console.',
            },
          ].map((faq) => (
            <div key={faq.q} className="pb-4 border-b border-[#DDE5EF] space-y-1.5">
              <h2 className="text-sm font-semibold text-[#0A1F44]">{faq.q}</h2>
              <p className="text-sm text-[#475569] leading-relaxed">{faq.a}</p>
            </div>
          ))}
        </div>

        <div className="lg:col-span-7">
          <EnquiryForm
            defaultCategory="Customer Support"
            lockCategory
            title="Submit a Support Ticket"
            subtitle="Include your order number or reference ID if applicable."
            submitLabel="Submit Support Request"
          />
        </div>
      </div>
    </div>
  );
}

export function LegalPage({ type }: { type: 'privacy' | 'terms' }) {
  const isPrivacy = type === 'privacy';
  return (
    <div className="ever-page-enter max-w-[820px] mx-auto px-5 md:px-8 py-12 md:py-16 space-y-8">
      <div className="space-y-2 pb-6 border-b border-[#DDE5EF]">
        <p className="text-xs font-medium text-[#64748B]">Legal Documentation · everdrink.in</p>
        <h1 className="font-serif text-3xl font-semibold text-[#0A1F44]">
          {isPrivacy ? 'Privacy Policy' : 'Terms & Conditions'}
        </h1>
      </div>

      {isPrivacy ? (
        <div className="space-y-5 text-sm text-[#334155] leading-relaxed">
          <p>
            EVERDRINK respects your privacy. This policy explains how information submitted via our website forms, customer registration, and business enquiry channels is handled.
          </p>
          <h2 className="font-serif text-lg font-semibold text-[#0A1F44] pt-2">1. Information We Collect</h2>
          <p>
            When you create an account or submit an enquiry, we collect your name, email address, optional phone number, company details, and message requirements. Passwords are stored exclusively as salted cryptographic hashes.
          </p>
          <h2 className="font-serif text-lg font-semibold text-[#0A1F44] pt-2">2. Purpose of Processing</h2>
          <p>
            Information is used solely to review enquiries, coordinate supply or partnership discussions, display your own history inside the Customer Dashboard, and send enquiry confirmation messages once the verified business email service is active.
          </p>
          <h2 className="font-serif text-lg font-semibold text-[#0A1F44] pt-2">3. Data Protection & Access Control</h2>
          <p>
            Records are stored in a secured PostgreSQL database with role-based access control. Customers can only access their own account profile, enquiries, and order records. We do not sell personal information to third parties.
          </p>
        </div>
      ) : (
        <div className="space-y-5 text-sm text-[#334155] leading-relaxed">
          <p>
            By accessing or submitting enquiries through the EVERDRINK web platform, you agree to the following terms.
          </p>
          <h2 className="font-serif text-lg font-semibold text-[#0A1F44] pt-2">1. Product Availability & Concepts</h2>
          <p>
            Product lines marked as &quot;Proposed Concept&quot; are exploratory designs and formulations not yet commercially released. Prices shown on the website are indicative, configurable values and do not constitute a binding retail offer until formally confirmed in writing.
          </p>
          <h2 className="font-serif text-lg font-semibold text-[#0A1F44] pt-2">2. No Unverified Claims</h2>
          <p>
            EverDrink does not make unverified medical, therapeutic, nutritional, or certification claims. Official specifications and compliance markings are issued only after completion of applicable regulatory testing.
          </p>
          <h2 className="font-serif text-lg font-semibold text-[#0A1F44] pt-2">3. Distributor & Bulk Enquiries</h2>
          <p>
            Submitting a distributor, franchise, corporate, or bulk order request creates a review record and does not guarantee territory allocation or supply contract approval.
          </p>
        </div>
      )}
    </div>
  );
}
