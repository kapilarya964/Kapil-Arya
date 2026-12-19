import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { EverDrinkEmblem, ProductVisual } from '../components/BrandVisuals.tsx';
import { EnquiryForm } from '../components/EnquiryForm.tsx';
import { ServiceIcon } from '../components/Layout.tsx';
import type { DemoTestimonial } from '../shared/types.ts';

function parseDemoTestimonials(raw: string | undefined): DemoTestimonial[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function formatPrice(price: string, currency: string) {
  const num = Number(price);
  if (!Number.isFinite(num)) return `${currency} ${price}`;
  return `${currency === 'INR' ? '₹' : currency + ' '}${num.toFixed(2)}`;
}

export function HomePage() {
  const { products, services, content, navigate, catalogLoading } = useApp();

  const tagline = content['hero_tagline'] || 'PURE BY NATURE. PREMIUM BY CHOICE.';
  const slogan = content['hero_slogan'] || 'REFRESH YOUR EVERY MOMENT.';
  const heroSubtitle =
    content['hero_subtitle'] ||
    'An international beverage platform built on clarity, modern packaging, and dependable retail, wholesale, corporate, and hospitality supply.';
  const aboutSummary =
    content['about_summary'] ||
    'EverDrink unites deep navy-and-silver aesthetics with reliable packaged drinking water supply and thoughtfully planned beverage concepts.';
  const testimonials = useMemo(
    () => parseDemoTestimonials(content['demo_testimonials_json']),
    [content],
  );

  const featuredProducts = useMemo(() => {
    const f = products.filter((p) => p.isFeatured);
    return (f.length > 0 ? f : products).slice(0, 3);
  }, [products]);

  const categoriesSummary = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of products) {
      const key = p.categoryName || 'Beverages';
      map.set(key, (map.get(key) || 0) + 1);
    }
    return Array.from(map.entries());
  }, [products]);

  return (
    <div className="ever-page-enter">
      {/* Hero Section */}
      <section className="bg-gradient-to-b from-[#F4F7FB] to-white border-b border-[#DDE5EF]">
        <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-12 md:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
              <p className="text-xs font-medium tracking-wider text-[#64748B]">
                International Beverage Company · everdrink.in
              </p>

              <h1
                className="font-serif font-bold text-[#0A1F44] leading-[1.08] tracking-tight"
                style={{ fontSize: 'clamp(2.25rem, 4.4vw, 3.6rem)' }}
              >
                {tagline}
              </h1>

              <p className="text-base md:text-lg text-[#334155] leading-relaxed max-w-xl">
                {heroSubtitle}
              </p>

              <p className="text-sm font-medium text-[#0A1F44] tracking-wide">
                {slogan}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => navigate('products')}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#0A1F44] hover:bg-[#143266] rounded-md transition-colors cursor-pointer whitespace-nowrap ever-focus"
                >
                  Explore Products
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('distributor')}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-[#0A1F44] bg-white border border-[#C8D3E0] hover:bg-[#EAF0F7] rounded-md transition-colors cursor-pointer whitespace-nowrap ever-focus"
                >
                  Become a Distributor
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 flex">
              <div className="w-full rounded-xl overflow-hidden border border-[#DDE5EF] bg-[#EAF2FA] shadow-sm min-h-[380px] lg:min-h-[460px]">
                <img
                  src="/assets/aistudio/ever_drink_png_d01fcfa8.png"
                  alt="EverDrink 500 ml Premium Packaged Drinking Water campaign visual"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center"
                />
              </div>
            </div>
          </div>

          {/* Full-width summary strip below split */}
          <div className="mt-12 pt-8 border-t border-[#DDE5EF] grid grid-cols-2 md:grid-cols-4 gap-6">
            <div>
              <p className="font-mono text-2xl font-semibold text-[#0A1F44] tabular-nums">{products.length}</p>
              <p className="text-xs text-[#64748B] mt-1">Product Lines</p>
            </div>
            <div>
              <p className="font-mono text-2xl font-semibold text-[#0A1F44] tabular-nums">{services.length || 8}</p>
              <p className="text-xs text-[#64748B] mt-1">Dedicated B2B & Retail Services</p>
            </div>
            <div>
              <p className="font-mono text-2xl font-semibold text-[#0A1F44] tabular-nums">10</p>
              <p className="text-xs text-[#64748B] mt-1">Connected Enquiry Channels</p>
            </div>
            <div>
              <p className="font-mono text-2xl font-semibold text-[#0A1F44] tabular-nums">25</p>
              <p className="text-xs text-[#64748B] mt-1">Documented PRD Sections</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-[1200px] mx-auto px-5 md:px-8 py-16 md:py-20 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs font-medium text-[#64748B]">
              Product Portfolio{categoriesSummary.length > 0 ? ` · ${categoriesSummary.map(([k]) => k).join(' / ')}` : ''}
            </p>
            <h2 className="font-serif text-2xl md:text-3xl font-semibold text-[#0A1F44]">
              Signature Water & Beverage Lines
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('products')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0A1F44] hover:underline whitespace-nowrap cursor-pointer"
          >
            View All Products
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {catalogLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-96 bg-[#F4F7FB] border border-[#DDE5EF] rounded-lg animate-pulse" />
            ))}
          </div>
        ) : featuredProducts.length === 0 ? (
          <div className="py-12 px-6 text-center border border-[#DDE5EF] rounded-lg bg-[#F4F7FB] space-y-2">
            <p className="font-serif text-lg font-semibold text-[#0A1F44]">No products listed yet</p>
            <p className="text-sm text-[#475569]">Add products anytime from the Admin Console to display them here.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredProducts.map((prod) => (
              <article
                key={prod.id}
                onClick={() => navigate('product-detail', { slug: prod.slug })}
                className="group flex flex-col border border-[#DDE5EF] rounded-lg bg-white overflow-hidden cursor-pointer transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md"
              >
                <ProductVisual product={prod} className="aspect-[4/3]" />
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-1.5">
                    <p className="text-xs text-[#64748B]">
                      {prod.categoryName || 'Beverage'} · {prod.isCommercial ? 'Commercial Supply' : 'Proposed Concept'}
                    </p>
                    <h3 className="font-serif text-lg font-semibold text-[#0A1F44]">{prod.name}</h3>
                    <p className="text-sm text-[#475569] line-clamp-2">{prod.shortTagline || prod.description}</p>
                  </div>
                  <div className="pt-3 border-t border-[#EEF2F6] flex items-center justify-between text-sm">
                    <span className="font-mono font-semibold text-[#0A1F44] tabular-nums">
                      {formatPrice(prod.price, prod.currency)}
                    </span>
                    <span className="text-xs font-medium text-[#475569]">{prod.availabilityStatus}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Eight Official Services */}
      <section className="bg-[#F4F7FB] border-y border-[#DDE5EF] py-16 md:py-20">
        <div className="max-w-[1200px] mx-auto px-5 md:px-8 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-medium text-[#64748B]">Complete Supply Ecosystem</p>
              <h2 className="font-serif text-2xl md:text-3xl font-semibold text-[#0A1F44]">
                Eight Dedicated EverDrink Services
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('services')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0A1F44] hover:underline whitespace-nowrap cursor-pointer"
            >
              Explore All Services
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {services.map((svc) => (
              <button
                key={svc.id}
                type="button"
                onClick={() => navigate('service-detail', { slug: svc.slug })}
                className="text-left p-5 bg-white border border-[#DDE5EF] rounded-lg flex flex-col justify-between space-y-4 hover:border-[#0A1F44]/40 transition-colors cursor-pointer"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-[#0A1F44]">
                    <ServiceIcon iconKey={svc.iconKey} className="w-5 h-5" />
                    <span className="font-mono text-xs text-[#64748B] tabular-nums">
                      0{svc.serviceNumber}
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold text-[#0A1F44] leading-snug">{svc.title}</h3>
                  <p className="text-xs text-[#475569] leading-relaxed">{svc.shortDescription}</p>
                </div>
                <span className="text-xs font-semibold text-[#0A1F44] inline-flex items-center gap-1">
                  Details <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose EverDrink + About */}
      <section className="max-w-[1200px] mx-auto px-5 md:px-8 py-16 md:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5 space-y-5">
            <EverDrinkEmblem size={40} />
            <p className="text-xs font-medium text-[#64748B]">About EverDrink</p>
            <h2 className="font-serif text-2xl md:text-3xl font-semibold text-[#0A1F44]">
              Designed for Modern Global Standards
            </h2>
            <p className="text-sm md:text-base text-[#475569] leading-relaxed">{aboutSummary}</p>
            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={() => navigate('about')}
                className="px-5 py-2.5 text-xs font-semibold text-[#0A1F44] border border-[#C8D3E0] hover:bg-[#F4F7FB] rounded-md cursor-pointer"
              >
                Read Brand Story
              </button>
              <button
                type="button"
                onClick={() => navigate('research')}
                className="px-5 py-2.5 text-xs font-semibold text-[#0A1F44] border border-transparent hover:underline cursor-pointer"
              >
                View Market Research & PRD
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 divide-y divide-[#DDE5EF] border-y border-[#DDE5EF]">
            {[
              {
                title: '01. Honest Portfolio Transparency',
                body: 'Every product clearly identifies whether it is commercially available supply or a proposed pre-launch concept—with zero unverified health or certification claims.',
              },
              {
                title: '02. Connected Backend Operations',
                body: 'Retail, wholesale, corporate, hospitality, bulk order, and distributor submissions flow straight into PostgreSQL with unique reference tracking IDs.',
              },
              {
                title: '03. Cohesive Navy & Silver Brand Presence',
                body: 'Crafted to stand out calmly on supermarket shelves, executive boardroom tables, hotel dining rooms, and formal weddings.',
              },
              {
                title: '04. Ready for Scale & Partnerships',
                body: 'Role-based admin console gives operators instant control over configurable pricing, product images, services, orders, and territory applications.',
              },
            ].map((item) => (
              <div key={item.title} className="py-5 grid grid-cols-1 sm:grid-cols-12 gap-2">
                <h3 className="sm:col-span-5 text-sm font-semibold text-[#0A1F44]">{item.title}</h3>
                <p className="sm:col-span-7 text-sm text-[#475569] leading-relaxed">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Business Partnership Banner */}
      <section className="bg-[#0A1F44] text-white py-14 md:py-16">
        <div className="max-w-[1200px] mx-auto px-5 md:px-8 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-medium text-[#C8D3E0]">Distribution & Corporate Growth</p>
            <h2 className="font-serif text-2xl md:text-3xl font-semibold">
              Partner With EverDrink Across Retail, Corporate & Hospitality Channels
            </h2>
            <p className="text-sm text-[#CBD5E1] leading-relaxed">
              Submit structured territory applications for distributorship, franchise evaluation, recurring office supply, or event bulk quantities.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate('distributor')}
              className="px-5 py-2.5 text-sm font-semibold text-[#0A1F44] bg-white hover:bg-[#EAF0F7] rounded-md cursor-pointer whitespace-nowrap"
            >
              Distributor Registration
            </button>
            <button
              type="button"
              onClick={() => navigate('bulk-orders')}
              className="px-5 py-2.5 text-sm font-semibold text-white border border-white/35 hover:bg-white/10 rounded-md cursor-pointer whitespace-nowrap"
            >
              Request Bulk Quote
            </button>
          </div>
        </div>
      </section>

      {/* Demo Testimonials (Clearly Marked) */}
      {testimonials.length > 0 && (
        <section className="max-w-[1200px] mx-auto px-5 md:px-8 py-16 space-y-8 border-b border-[#DDE5EF]">
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-[#64748B]">Illustrative Sample Content (Demo Only)</p>
            <h2 className="font-serif text-2xl font-semibold text-[#0A1F44]">
              Sample Partner Perspectives
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <figure key={t.name} className="p-6 border border-[#DDE5EF] rounded-lg bg-white flex flex-col justify-between space-y-4">
                <blockquote className="text-sm text-[#334155] leading-relaxed">“{t.quote}”</blockquote>
                <figcaption className="pt-3 border-t border-[#EEF2F6]">
                  <p className="text-sm font-semibold text-[#0A1F44]">{t.name}</p>
                  <p className="text-xs text-[#64748B]">
                    {t.role} · {t.organization}
                  </p>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      {/* Quick Contact & Enquiry */}
      <section className="max-w-[1200px] mx-auto px-5 md:px-8 pt-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-4 space-y-3">
            <p className="text-xs font-medium text-[#64748B]">Direct Business Desk</p>
            <h2 className="font-serif text-2xl md:text-3xl font-semibold text-[#0A1F44]">
              Start a Conversation
            </h2>
            <p className="text-sm text-[#475569] leading-relaxed">
              Every enquiry is logged into the EverDrink database with a unique tracking ID.
              {content['public_email_label'] && content['public_email_label'].includes('@') && (
                <>
                  {' '}You can also write directly to{' '}
                  <a
                    href={`mailto:${content['public_email_label']}`}
                    className="font-mono text-xs text-[#0A1F44] underline hover:text-[#143266]"
                  >
                    {content['public_email_label']}
                  </a>
                  .
                </>
              )}
            </p>
          </div>
          <div className="lg:col-span-8">
            <EnquiryForm
              defaultCategory="General Contact"
              submitLabel="Send Business Enquiry"
            />
          </div>
        </div>
      </section>
    </div>
  );
}

export function AboutPage() {
  const { content, navigate } = useApp();
  return (
    <div className="ever-page-enter max-w-[1200px] mx-auto px-5 md:px-8 py-12 md:py-16 space-y-14">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-7 space-y-5">
          <p className="text-xs font-medium text-[#64748B]">About EVERDRINK</p>
          <h1 className="font-serif text-3xl md:text-4xl font-semibold text-[#0A1F44]">
            Built for Purity, Presentation & Dependable Supply
          </h1>
          <p className="text-base text-[#334155] leading-relaxed">
            {content['about_summary'] ||
              'EverDrink is a modern beverage and packaged drinking water venture uniting timeless navy-and-silver aesthetics with disciplined distribution planning.'}
          </p>
          <p className="text-sm text-[#475569] leading-relaxed">
            Our brand identity rests on two enduring commitments: clear product honesty (clearly distinguishing commercially available drinking water from pre-launch concepts) and an end-to-end digital business infrastructure serving consumers, retail stores, corporate offices, hotels, and regional distributors.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('products')}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0A1F44] hover:bg-[#143266] rounded-md cursor-pointer"
            >
              Browse Catalogue
            </button>
            <button
              type="button"
              onClick={() => navigate('research')}
              className="px-5 py-2.5 text-sm font-semibold text-[#0A1F44] border border-[#C8D3E0] hover:bg-[#F4F7FB] rounded-md cursor-pointer"
            >
              Business Research & PRD
            </button>
          </div>
        </div>
        <div className="lg:col-span-5">
          <div className="rounded-xl overflow-hidden border border-[#DDE5EF] aspect-[3/4] max-h-[520px] w-full bg-[#EAF2FA]">
            <img
              src="/assets/aistudio/ever_drink_png_d01fcfa8.png"
              alt="EverDrink official brand poster"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-10 border-t border-[#DDE5EF]">
        <div className="p-6 border border-[#DDE5EF] rounded-lg space-y-2">
          <h2 className="font-serif text-lg font-semibold text-[#0A1F44]">Brand Colours & Identity</h2>
          <p className="text-sm text-[#475569] leading-relaxed">
            Anchored in deep Navy Blue, crisp White, transparent clarity, and brushed Silver accents—engineered to feel trustworthy across retail and international hospitality.
          </p>
        </div>
        <div className="p-6 border border-[#DDE5EF] rounded-lg space-y-2">
          <h2 className="font-serif text-lg font-semibold text-[#0A1F44]">Responsible Product Claims</h2>
          <p className="text-sm text-[#475569] leading-relaxed">
            We publish zero unverified nutritional, medical, or certification claims. Commercial release of Mineral, Sparkling, Energy, and Hydrate follows formal lab and regulatory review.
          </p>
        </div>
        <div className="p-6 border border-[#DDE5EF] rounded-lg space-y-2">
          <h2 className="font-serif text-lg font-semibold text-[#0A1F44]">Market Horizon</h2>
          <p className="text-sm text-[#475569] leading-relaxed">
            Structured initially for high-reliability clusters in India (<span className="font-mono text-xs">everdrink.in</span>), with scalable packaging and software foundations for international growth.
          </p>
        </div>
      </div>
    </div>
  );
}

export function ProductsPage() {
  const { products, categories, navigate, catalogLoading, catalogError } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [availabilityFilter, setAvailabilityFilter] = useState<string>('all');

  const filtered = useMemo(() => {
    return products.filter((p) => {
      if (selectedCategory !== 'all' && String(p.categoryId) !== selectedCategory) return false;
      if (availabilityFilter === 'commercial' && !p.isCommercial) return false;
      if (availabilityFilter === 'concept' && p.isCommercial) return false;
      return true;
    });
  }, [products, selectedCategory, availabilityFilter]);

  return (
    <div className="ever-page-enter max-w-[1200px] mx-auto px-5 md:px-8 py-12 md:py-16 space-y-10">
      <div className="space-y-3 pb-8 border-b border-[#DDE5EF] max-w-2xl">
        <p className="text-xs font-medium text-[#64748B]">Our Products · Configurable Catalogue</p>
        <h1 className="font-serif text-3xl md:text-4xl font-semibold text-[#0A1F44]">
          EverDrink Beverage Collection
        </h1>
        <p className="text-sm md:text-base text-[#475569] leading-relaxed">
          All product specifications and indicative prices are database-managed. Proposed beverage concepts are clearly distinguished from commercially available supply, with no unverified health or certification claims.
        </p>
      </div>

      {/* Interactive Filter Bars */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F4F7FB] border border-[#DDE5EF] rounded-lg w-fit">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
              selectedCategory === 'all' ? 'bg-[#0A1F44] text-white' : 'text-[#475569] hover:text-[#0A1F44]'
            }`}
          >
            All Categories
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setSelectedCategory(String(c.id))}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer whitespace-nowrap ${
                selectedCategory === String(c.id) ? 'bg-[#0A1F44] text-white' : 'text-[#475569] hover:text-[#0A1F44]'
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#F4F7FB] border border-[#DDE5EF] rounded-lg w-fit">
          {(
            [
              { id: 'all', label: 'All Status' },
              { id: 'commercial', label: 'Commercial' },
              { id: 'concept', label: 'Proposed Concepts' },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setAvailabilityFilter(f.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer whitespace-nowrap ${
                availabilityFilter === f.id ? 'bg-white text-[#0A1F44] shadow-sm' : 'text-[#475569] hover:text-[#0A1F44]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {catalogError && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-md text-sm text-red-800">{catalogError}</div>
      )}

      {catalogLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-96 bg-[#F4F7FB] border border-[#DDE5EF] rounded-lg animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-16 text-center border border-[#DDE5EF] rounded-lg bg-[#F4F7FB] space-y-2">
          <p className="font-serif text-lg font-semibold text-[#0A1F44]">No matching products</p>
          <p className="text-sm text-[#475569]">Try resetting the category or status filter above.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {filtered.map((prod) => (
            <article
              key={prod.id}
              className="group border border-[#DDE5EF] rounded-lg bg-white overflow-hidden flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md"
            >
              <button
                type="button"
                onClick={() => navigate('product-detail', { slug: prod.slug })}
                className="text-left cursor-pointer w-full"
              >
                <ProductVisual product={prod} className="aspect-[4/3]" />
              </button>

              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-1.5">
                  <p className="text-xs text-[#64748B]">
                    {prod.categoryName || 'Beverage'} · {prod.isCommercial ? 'Commercially Available' : 'Proposed Concept'}
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate('product-detail', { slug: prod.slug })}
                    className="font-serif text-xl font-semibold text-[#0A1F44] hover:underline text-left cursor-pointer"
                  >
                    {prod.name}
                  </button>
                  <p className="text-sm text-[#475569] leading-relaxed line-clamp-2">{prod.description}</p>
                  <p className="text-xs font-mono text-[#64748B] pt-1">{prod.bottleSize}</p>
                </div>

                <div className="pt-4 border-t border-[#EEF2F6] flex items-center justify-between gap-3">
                  <div>
                    <p className="font-mono text-base font-semibold text-[#0A1F44] tabular-nums">
                      {formatPrice(prod.price, prod.currency)}
                    </p>
                    <p className="text-xs text-[#64748B]">{prod.availabilityStatus}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('product-detail', { slug: prod.slug })}
                    className="px-4 py-2 text-xs font-semibold text-white bg-[#0A1F44] hover:bg-[#143266] rounded-md cursor-pointer whitespace-nowrap"
                  >
                    View Details
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export function ProductDetailPage() {
  const { products, activeSlug, navigate } = useApp();
  const product = products.find((p) => p.slug === activeSlug) || products[0];

  if (!product) {
    return (
      <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-20 text-center space-y-4">
        <p className="font-serif text-2xl text-[#0A1F44]">Product not found</p>
        <button
          type="button"
          onClick={() => navigate('products')}
          className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0A1F44] rounded-md cursor-pointer"
        >
          Back to Catalogue
        </button>
      </div>
    );
  }

  return (
    <div className="ever-page-enter max-w-[1200px] mx-auto px-5 md:px-8 py-10 md:py-14 space-y-14">
      <button
        type="button"
        onClick={() => navigate('products')}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#475569] hover:text-[#0A1F44] cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Our Products
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-6">
          <div className="border border-[#DDE5EF] rounded-xl overflow-hidden bg-[#EAF2FA]">
            <ProductVisual product={product} className="aspect-[4/3] lg:aspect-square" />
          </div>
        </div>

        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-2 pb-5 border-b border-[#DDE5EF]">
            <p className="text-xs font-medium text-[#64748B]">
              {product.categoryName || 'Beverage'} ·{' '}
              {product.isCommercial ? 'Commercially Available Listing' : 'Proposed Pre-Launch Concept'}
            </p>
            <h1 className="font-serif text-3xl md:text-4xl font-semibold text-[#0A1F44]">
              {product.name}
            </h1>
            <p className="text-sm font-medium text-[#475569]">{product.shortTagline}</p>
          </div>

          <div className="flex items-baseline justify-between gap-4 pb-5 border-b border-[#DDE5EF]">
            <div>
              <p className="text-xs text-[#64748B]">Indicative Unit Price (Configurable)</p>
              <p className="font-mono text-2xl font-semibold text-[#0A1F44] tabular-nums mt-0.5">
                {formatPrice(product.price, product.currency)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-[#64748B]">Availability</p>
              <p className="text-sm font-semibold text-[#0A1F44] mt-0.5">{product.availabilityStatus}</p>
            </div>
          </div>

          <p className="text-sm md:text-base text-[#334155] leading-relaxed">{product.description}</p>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4 border-y border-[#EEF2F6] text-sm">
            <div>
              <dt className="text-xs text-[#64748B]">Bottle Size</dt>
              <dd className="font-medium text-[#0A1F44] mt-0.5">{product.bottleSize}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#64748B]">Packaging Information</dt>
              <dd className="text-[#334155] mt-0.5">{product.packagingInfo}</dd>
            </div>
          </dl>

          {product.features.length > 0 && (
            <div className="space-y-2.5">
              <h2 className="text-xs font-semibold text-[#0A1F44] tracking-wide">Key Specifications</h2>
              <ul className="space-y-2 text-sm text-[#334155]">
                {product.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#0A1F44] shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {!product.isCommercial && (
            <div className="p-4 bg-[#F4F7FB] border border-[#DDE5EF] rounded-md text-xs text-[#475569] leading-relaxed">
              Notice: This item is a <strong className="text-[#0A1F44]">proposed beverage concept</strong>. Final formulation, packaging, pricing, and regulatory compliance occur prior to commercial release. No nutritional or health claims are asserted.
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            <a
              href="#product-enquiry"
              className="px-6 py-3 text-sm font-semibold text-white bg-[#0A1F44] hover:bg-[#143266] rounded-md"
            >
              Enquire About {product.name}
            </a>
            <button
              type="button"
              onClick={() => navigate('bulk-orders', { prefill: { itemName: product.name, category: 'Bulk Order' } })}
              className="px-6 py-3 text-sm font-semibold text-[#0A1F44] border border-[#C8D3E0] hover:bg-[#F4F7FB] rounded-md cursor-pointer"
            >
              Bulk Order Quote
            </button>
          </div>
        </div>
      </div>

      <section id="product-enquiry" className="pt-8 border-t border-[#DDE5EF]">
        <div className="max-w-3xl">
          <EnquiryForm
            defaultCategory="Product Enquiry"
            defaultItemName={product.name}
            lockCategory
            title={`Enquire About ${product.name}`}
            subtitle="Request pricing sheets, sample availability, or distributor details for this product line."
            submitLabel="Submit Product Enquiry"
          />
        </div>
      </section>
    </div>
  );
}

export function ServicesPage() {
  const { services, navigate } = useApp();
  return (
    <div className="ever-page-enter max-w-[1200px] mx-auto px-5 md:px-8 py-12 md:py-16 space-y-12">
      <div className="space-y-3 pb-8 border-b border-[#DDE5EF] max-w-2xl">
        <p className="text-xs font-medium text-[#64748B]">Our Services · Eight Core Solutions</p>
        <h1 className="font-serif text-3xl md:text-4xl font-semibold text-[#0A1F44]">
          Comprehensive Beverage Supply & Partnership Services
        </h1>
        <p className="text-sm md:text-base text-[#475569] leading-relaxed">
          From everyday packaged drinking water replenishment to nationwide distributor onboarding, select any service below for complete scope details and direct enquiry submission.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {services.map((svc) => (
          <article
            key={svc.id}
            className="p-6 md:p-7 border border-[#DDE5EF] rounded-lg bg-white flex flex-col justify-between space-y-5"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between text-[#0A1F44]">
                <ServiceIcon iconKey={svc.iconKey} className="w-6 h-6" />
                <span className="font-mono text-xs text-[#64748B] tabular-nums">
                  Service {String(svc.serviceNumber).padStart(2, '0')}
                </span>
              </div>
              <h2 className="font-serif text-xl font-semibold text-[#0A1F44]">{svc.title}</h2>
              <p className="text-sm text-[#475569] leading-relaxed">{svc.fullDescription}</p>
              {svc.idealFor && (
                <p className="text-xs text-[#64748B] pt-1">
                  <strong className="text-[#0A1F44]">Ideal for:</strong> {svc.idealFor}
                </p>
              )}
            </div>

            <div className="pt-4 border-t border-[#EEF2F6] flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => navigate('service-detail', { slug: svc.slug })}
                className="text-xs font-semibold text-[#0A1F44] hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                View Full Service Details
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => navigate('service-detail', { slug: svc.slug })}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#0A1F44] hover:bg-[#143266] rounded-md cursor-pointer"
              >
                Enquire Now
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export function ServiceDetailPage() {
  const { services, activeSlug, navigate } = useApp();
  const service = services.find((s) => s.slug === activeSlug) || services[0];

  if (!service) {
    return null;
  }

  const mappedCategory =
    service.serviceNumber === 2
      ? 'Retail Partnership'
      : service.serviceNumber === 3
        ? 'Wholesale Enquiry'
        : service.serviceNumber === 4
          ? 'Corporate Supply'
          : service.serviceNumber === 6
            ? 'Bulk Order'
            : service.serviceNumber === 7
              ? 'Distributor Registration'
              : service.serviceNumber === 8
                ? 'Customer Support'
                : 'General Contact';

  return (
    <div className="ever-page-enter max-w-[1200px] mx-auto px-5 md:px-8 py-10 md:py-14 space-y-12">
      <button
        type="button"
        onClick={() => navigate('services')}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#475569] hover:text-[#0A1F44] cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Our Services
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-5 space-y-6">
          <div className="flex items-center gap-3 text-[#0A1F44]">
            <ServiceIcon iconKey={service.iconKey} className="w-7 h-7" />
            <span className="font-mono text-xs text-[#64748B] tabular-nums">
              Service {String(service.serviceNumber).padStart(2, '0')} of {services.length}
            </span>
          </div>

          <h1 className="font-serif text-3xl md:text-4xl font-semibold text-[#0A1F44]">
            {service.title}
          </h1>

          <p className="text-base text-[#334155] leading-relaxed">{service.fullDescription}</p>

          {service.idealFor && (
            <div className="p-4 bg-[#F4F7FB] border border-[#DDE5EF] rounded-md text-sm text-[#334155]">
              <span className="block text-xs font-semibold text-[#64748B] mb-1">Ideal For</span>
              {service.idealFor}
            </div>
          )}

          {service.highlights.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-xs font-semibold text-[#0A1F44] tracking-wide">Service Highlights</h2>
              <ul className="space-y-2.5 text-sm text-[#334155]">
                {service.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#0A1F44] shrink-0 mt-0.5" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="lg:col-span-7">
          <EnquiryForm
            defaultCategory={mappedCategory}
            defaultItemName={service.title}
            title={`Enquire: ${service.title}`}
            subtitle="Submit your requirement directly to the EverDrink operations team."
            submitLabel="Submit Service Enquiry"
            extraMode={
              service.serviceNumber === 4
                ? 'corporate'
                : service.serviceNumber === 6
                  ? 'bulk'
                  : service.serviceNumber === 7
                    ? 'distributor'
                    : 'none'
            }
          />
        </div>
      </div>
    </div>
  );
}
