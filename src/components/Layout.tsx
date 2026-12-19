import React, { useState } from 'react';
import {
  Building2,
  Droplets,
  Handshake,
  Headphones,
  Menu,
  Package,
  Store,
  Truck,
  Wine,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { EverDrinkEmblem, EverDrinkWordmark } from './BrandVisuals.tsx';
import type { PageId } from '../shared/types.ts';

export function ServiceIcon({ iconKey, className = 'w-5 h-5' }: { iconKey: string; className?: string }) {
  switch (iconKey) {
    case 'store':
      return <Store className={className} />;
    case 'truck':
      return <Truck className={className} />;
    case 'building':
      return <Building2 className={className} />;
    case 'wine':
      return <Wine className={className} />;
    case 'package':
      return <Package className={className} />;
    case 'handshake':
      return <Handshake className={className} />;
    case 'headphones':
      return <Headphones className={className} />;
    default:
      return <Droplets className={className} />;
  }
}

export function TopNav() {
  const { page, navigate, user } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks: Array<{ label: string; target: PageId; match: PageId[] }> = [
    { label: 'Products', target: 'products', match: ['products', 'product-detail'] },
    { label: 'Services', target: 'services', match: ['services', 'service-detail'] },
    {
      label: 'Partnerships',
      target: 'partnerships',
      match: ['partnerships', 'distributor', 'bulk-orders', 'corporate'],
    },
    { label: 'Research', target: 'research', match: ['research'] },
    { label: 'Contact', target: 'contact', match: ['contact', 'support'] },
  ];

  const handleGo = (target: PageId) => {
    setMobileOpen(false);
    navigate(target);
  };

  const primaryActionTarget: PageId = user ? (user.role === 'admin' ? 'admin' : 'dashboard') : 'login';
  const primaryActionLabel = user ? (user.role === 'admin' ? 'Admin' : 'Dashboard') : 'Sign In';

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#DDE5EF]">
      <div className="max-w-[1200px] mx-auto px-5 md:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text wordmark */}
        <button
          type="button"
          onClick={() => handleGo('home')}
          className="ever-focus cursor-pointer whitespace-nowrap shrink-0 text-xl"
          aria-label="EverDrink Home"
        >
          <EverDrinkWordmark />
        </button>

        {/* Zone 2: 5 concise single-line text nav links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#475569]">
          {navLinks.map((item) => {
            const active = item.match.includes(page);
            return (
              <button
                key={item.target}
                type="button"
                onClick={() => handleGo(item.target)}
                className={`cursor-pointer whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors duration-150 ${
                  active
                    ? 'border-[#0A1F44] text-[#0A1F44]'
                    : 'border-transparent hover:text-[#0A1F44] hover:border-[#C8D3E0]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action (+ mobile hamburger) */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleGo(primaryActionTarget)}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold text-white bg-[#0A1F44] hover:bg-[#143266] rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ever-focus"
          >
            {primaryActionLabel}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 text-[#0A1F44] hover:bg-[#F4F7FB] rounded-md cursor-pointer"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#DDE5EF] bg-white px-5 py-4 space-y-2">
          {navLinks.map((item) => (
            <button
              key={item.target}
              type="button"
              onClick={() => handleGo(item.target)}
              className="block w-full text-left py-2.5 text-sm font-medium text-[#0A1F44] border-b border-[#F1F5F9] cursor-pointer"
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => handleGo('about')}
            className="block w-full text-left py-2.5 text-sm font-medium text-[#475569] border-b border-[#F1F5F9] cursor-pointer"
          >
            About EverDrink
          </button>
          <button
            type="button"
            onClick={() => handleGo('distributor')}
            className="block w-full text-left py-2.5 text-sm font-medium text-[#475569] border-b border-[#F1F5F9] cursor-pointer"
          >
            Distributor Registration
          </button>
          <button
            type="button"
            onClick={() => handleGo('bulk-orders')}
            className="block w-full text-left py-2.5 text-sm font-medium text-[#475569] border-b border-[#F1F5F9] cursor-pointer"
          >
            Bulk Orders
          </button>
          <div className="pt-2 flex gap-3">
            <button
              type="button"
              onClick={() => handleGo(primaryActionTarget)}
              className="flex-1 py-2.5 px-4 text-xs font-semibold text-white bg-[#0A1F44] rounded-md cursor-pointer"
            >
              {primaryActionLabel}
            </button>
            <button
              type="button"
              onClick={() => handleGo('admin')}
              className="py-2.5 px-4 text-xs font-semibold text-[#0A1F44] border border-[#C8D3E0] rounded-md cursor-pointer"
            >
              Admin
            </button>
          </div>
        </div>
      )}
    </header>
  );
}

export function Footer() {
  const { navigate, content } = useApp();
  const tagline = content['hero_tagline'] || 'PURE BY NATURE. PREMIUM BY CHOICE.';
  const slogan = content['hero_slogan'] || 'REFRESH YOUR EVERY MOMENT.';

  const colBrand: Array<{ label: string; target: PageId }> = [
    { label: 'Home', target: 'home' },
    { label: 'About EverDrink', target: 'about' },
    { label: 'Our Products', target: 'products' },
    { label: 'Our Services', target: 'services' },
    { label: 'Research & PRD', target: 'research' },
  ];

  const colBusiness: Array<{ label: string; target: PageId }> = [
    { label: 'Business Partnerships', target: 'partnerships' },
    { label: 'Distributor Registration', target: 'distributor' },
    { label: 'Bulk Orders', target: 'bulk-orders' },
    { label: 'Corporate Supply', target: 'corporate' },
    { label: 'Customer Support', target: 'support' },
  ];

  const colAccount: Array<{ label: string; target: PageId }> = [
    { label: 'Contact Us', target: 'contact' },
    { label: 'Customer Login', target: 'login' },
    { label: 'Register Account', target: 'register' },
    { label: 'Customer Dashboard', target: 'dashboard' },
    { label: 'Admin Portal', target: 'admin' },
  ];

  return (
    <footer className="bg-[#0A1F44] text-white mt-20">
      <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/15">
          <div className="md:col-span-4 space-y-4">
            <div className="flex items-center gap-3">
              <EverDrinkEmblem light size={34} />
              <EverDrinkWordmark light className="text-2xl" />
            </div>
            <p className="text-sm text-[#CBD5E1] font-medium tracking-wide">{tagline}</p>
            <p className="text-sm text-[#94A3B8] leading-relaxed max-w-xs">
              {slogan} Premium packaged drinking water and beverage platform engineered for retail, corporate, hospitality, and regional distribution.
            </p>
            <p className="text-xs text-[#94A3B8] font-mono">Domain: everdrink.in</p>
            {content['public_email_label'] && content['public_email_label'].includes('@') && (
              <p className="text-xs text-[#CBD5E1]">
                <a
                  href={`mailto:${content['public_email_label']}`}
                  className="hover:text-white underline-offset-4 hover:underline transition-colors"
                >
                  {content['public_email_label']}
                </a>
              </p>
            )}
          </div>

          <div className="md:col-span-2 md:col-start-6 space-y-3">
            <h4 className="text-xs font-semibold text-[#C8D3E0] tracking-wider">Company</h4>
            <ul className="space-y-2.5 text-sm text-[#CBD5E1]">
              {colBrand.map((l) => (
                <li key={l.target}>
                  <button
                    type="button"
                    onClick={() => navigate(l.target)}
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    {l.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h4 className="text-xs font-semibold text-[#C8D3E0] tracking-wider">Business & Supply</h4>
            <ul className="space-y-2.5 text-sm text-[#CBD5E1]">
              {colBusiness.map((l) => (
                <li key={l.target}>
                  <button
                    type="button"
                    onClick={() => navigate(l.target)}
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    {l.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h4 className="text-xs font-semibold text-[#C8D3E0] tracking-wider">Portals</h4>
            <ul className="space-y-2.5 text-sm text-[#CBD5E1]">
              {colAccount.map((l) => (
                <li key={l.target}>
                  <button
                    type="button"
                    onClick={() => navigate(l.target)}
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    {l.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#94A3B8]">
          <p>© {new Date().getFullYear()} EVERDRINK. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => navigate('privacy')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => navigate('terms')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Terms & Conditions
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0A1F44]">
      <TopNav />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
