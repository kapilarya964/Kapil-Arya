import React, { useState } from 'react';
import { CheckCircle2, Mail } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { ENQUIRY_CATEGORIES, type EnquiryCategory } from '../shared/types.ts';

interface EnquiryFormProps {
  defaultCategory?: EnquiryCategory;
  defaultItemName?: string;
  lockCategory?: boolean;
  title?: string;
  subtitle?: string;
  submitLabel?: string;
  extraMode?: 'none' | 'distributor' | 'franchise' | 'bulk' | 'corporate';
}

interface SubmissionReceipt {
  enquiryCode: string;
  emailStatus: string;
  emailNotice: string;
  confirmationText: string;
}

export function EnquiryForm({
  defaultCategory = 'General Contact',
  defaultItemName = '',
  lockCategory = false,
  title,
  subtitle,
  submitLabel = 'Submit Enquiry',
  extraMode = 'none',
}: EnquiryFormProps) {
  const { user, authFetch, emailStatus, products } = useApp();

  const [category, setCategory] = useState<EnquiryCategory>(defaultCategory);
  const [customerName, setCustomerName] = useState(user?.fullName || '');
  const [customerEmail, setCustomerEmail] = useState(user?.email || '');
  const [customerPhone, setCustomerPhone] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [itemName, setItemName] = useState(defaultItemName);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // Honeypot

  // Specialized metadata fields
  const [territory, setTerritory] = useState('');
  const [warehouseSpace, setWarehouseSpace] = useState('');
  const [investmentCapacity, setInvestmentCapacity] = useState('');
  const [experienceYears, setExperienceYears] = useState('');
  const [targetLocation, setTargetLocation] = useState('');
  const [investmentRange, setInvestmentRange] = useState('');
  const [premisesStatus, setPremisesStatus] = useState('Owned');
  const [bottleSize, setBottleSize] = useState('500 ml');
  const [quantityCases, setQuantityCases] = useState('100');
  const [deliveryLocation, setDeliveryLocation] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [employeeCount, setEmployeeCount] = useState('');
  const [monthlyVolume, setMonthlyVolume] = useState('');
  const [officeCity, setOfficeCity] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<SubmissionReceipt | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const metadata: Record<string, unknown> = {};
    if (extraMode === 'distributor') {
      metadata.territory = territory;
      metadata.warehouseSpace = warehouseSpace;
      metadata.investmentCapacity = investmentCapacity;
      metadata.experienceYears = experienceYears;
    } else if (extraMode === 'franchise') {
      metadata.targetLocation = targetLocation;
      metadata.investmentRange = investmentRange;
      metadata.premisesStatus = premisesStatus;
    } else if (extraMode === 'bulk') {
      metadata.productName = itemName || 'EverDrink Natural';
      metadata.bottleSize = bottleSize;
      metadata.quantityCases = Number(quantityCases) || 100;
      metadata.deliveryLocation = deliveryLocation;
      metadata.targetDate = targetDate;
    } else if (extraMode === 'corporate') {
      metadata.employeeCount = employeeCount;
      metadata.monthlyVolume = monthlyVolume;
      metadata.officeCity = officeCity;
    }

    const payload = {
      category,
      customerName,
      customerEmail,
      customerPhone,
      companyName,
      subject: subject || category,
      itemName: itemName || defaultItemName,
      message,
      website,
      metadata,
    };

    try {
      const fetcher = user ? authFetch : fetch;
      const res = await fetcher('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Unable to submit enquiry. Please verify all fields.');
        return;
      }
      setReceipt({
        enquiryCode: data.enquiryCode,
        emailStatus: data.emailStatus,
        emailNotice: data.emailNotice || '',
        confirmationText: data.confirmationText,
      });
      setMessage('');
      setSubject('');
    } catch {
      setError('Network error while submitting your request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (receipt) {
    return (
      <div className="bg-[#F4F7FB] border border-[#DDE5EF] rounded-lg p-6 md:p-8 space-y-4">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="w-6 h-6 text-[#0A1F44] shrink-0 mt-0.5" />
          <div className="space-y-2">
            <h3 className="font-serif text-xl font-semibold text-[#0A1F44]">Enquiry Received</h3>
            <p className="text-sm text-[#334155] leading-relaxed">
              Thank you for contacting EverDrink. We have successfully received your enquiry. Our team will review your request and get back to you.
            </p>
            <p className="text-xs font-semibold tracking-wider text-[#0A1F44]">
              PURE BY NATURE. PREMIUM BY CHOICE.
            </p>
          </div>
        </div>

        <div className="pt-4 border-t border-[#DDE5EF] grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div>
            <span className="text-[#64748B]">Reference ID</span>
            <p className="font-mono font-semibold text-[#0A1F44] mt-0.5 tabular-nums">{receipt.enquiryCode}</p>
          </div>
          <div>
            <span className="text-[#64748B]">Category</span>
            <p className="font-medium text-[#0A1F44] mt-0.5">{category}</p>
          </div>
        </div>

        <div className="pt-3 border-t border-[#DDE5EF] flex items-start gap-2 text-xs text-[#475569]">
          <Mail className="w-4 h-4 shrink-0 mt-0.5 text-[#0A1F44]" />
          <span>
            {receipt.emailStatus === 'sent'
              ? 'Confirmation emailed and routed to the official EverDrink mailbox.'
              : receipt.emailNotice}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setReceipt(null)}
          className="px-4 py-2 text-xs font-semibold text-[#0A1F44] bg-white border border-[#C8D3E0] hover:bg-[#EAF0F7] rounded-md transition-colors cursor-pointer"
        >
          Submit Another Enquiry
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white border border-[#DDE5EF] rounded-lg p-6 md:p-8 space-y-5">
      {(title || subtitle) && (
        <div className="space-y-1 pb-3 border-b border-[#EEF2F6]">
          {title && <h3 className="font-serif text-xl font-semibold text-[#0A1F44]">{title}</h3>}
          {subtitle && <p className="text-sm text-[#475569]">{subtitle}</p>}
        </div>
      )}

      {/* Honeypot field hidden from human visitors */}
      <input
        type="text"
        name="website"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
      />

      {!lockCategory && (
        <div>
          <label className="block text-xs font-semibold text-[#334155] mb-1.5">Enquiry Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as EnquiryCategory)}
            className="w-full h-11 px-3 text-sm bg-white border border-[#CBD5E1] rounded-md text-[#0A1F44] ever-focus"
          >
            {ENQUIRY_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-[#334155] mb-1.5">Full Name *</label>
          <input
            type="text"
            required
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Your full name"
            className="w-full h-11 px-3 text-sm border border-[#CBD5E1] rounded-md text-[#0A1F44] ever-focus"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#334155] mb-1.5">Email Address *</label>
          <input
            type="email"
            required
            value={customerEmail}
            onChange={(e) => setCustomerEmail(e.target.value)}
            placeholder="you@company.com"
            className="w-full h-11 px-3 text-sm border border-[#CBD5E1] rounded-md text-[#0A1F44] ever-focus"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-[#334155] mb-1.5">Phone Number</label>
          <input
            type="tel"
            value={customerPhone}
            onChange={(e) => setCustomerPhone(e.target.value)}
            placeholder="+91 98XXX XXXXX"
            className="w-full h-11 px-3 text-sm border border-[#CBD5E1] rounded-md text-[#0A1F44] ever-focus"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#334155] mb-1.5">
            {extraMode === 'distributor' || extraMode === 'corporate' ? 'Business / Company Name *' : 'Company / Organization'}
          </label>
          <input
            type="text"
            required={extraMode === 'distributor' || extraMode === 'corporate'}
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            placeholder="Optional company name"
            className="w-full h-11 px-3 text-sm border border-[#CBD5E1] rounded-md text-[#0A1F44] ever-focus"
          />
        </div>
      </div>

      {extraMode === 'distributor' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#EEF2F6]">
          <div>
            <label className="block text-xs font-semibold text-[#334155] mb-1.5">Preferred Territory / City *</label>
            <input
              type="text"
              required
              value={territory}
              onChange={(e) => setTerritory(e.target.value)}
              placeholder="e.g., Mumbai West, Pune, Jaipur"
              className="w-full h-11 px-3 text-sm border border-[#CBD5E1] rounded-md text-[#0A1F44] ever-focus"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#334155] mb-1.5">Warehouse Capacity (sq. ft.)</label>
            <input
              type="text"
              value={warehouseSpace}
              onChange={(e) => setWarehouseSpace(e.target.value)}
              placeholder="e.g., 1,500 sq. ft."
              className="w-full h-11 px-3 text-sm border border-[#CBD5E1] rounded-md text-[#0A1F44] ever-focus"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#334155] mb-1.5">Investment Capacity</label>
            <input
              type="text"
              value={investmentCapacity}
              onChange={(e) => setInvestmentCapacity(e.target.value)}
              placeholder="e.g., INR 5–10 Lakhs"
              className="w-full h-11 px-3 text-sm border border-[#CBD5E1] rounded-md text-[#0A1F44] ever-focus"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#334155] mb-1.5">Beverage / FMCG Experience</label>
            <input
              type="text"
              value={experienceYears}
              onChange={(e) => setExperienceYears(e.target.value)}
              placeholder="e.g., 4 years in retail supply"
              className="w-full h-11 px-3 text-sm border border-[#CBD5E1] rounded-md text-[#0A1F44] ever-focus"
            />
          </div>
        </div>
      )}

      {extraMode === 'franchise' && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-[#EEF2F6]">
          <div>
            <label className="block text-xs font-semibold text-[#334155] mb-1.5">Target City / Region *</label>
            <input
              type="text"
              required
              value={targetLocation}
              onChange={(e) => setTargetLocation(e.target.value)}
              placeholder="City or district"
              className="w-full h-11 px-3 text-sm border border-[#CBD5E1] rounded-md text-[#0A1F44] ever-focus"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#334155] mb-1.5">Investment Budget</label>
            <input
              type="text"
              value={investmentRange}
              onChange={(e) => setInvestmentRange(e.target.value)}
              placeholder="Estimated budget"
              className="w-full h-11 px-3 text-sm border border-[#CBD5E1] rounded-md text-[#0A1F44] ever-focus"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#334155] mb-1.5">Premises Status</label>
            <select
              value={premisesStatus}
              onChange={(e) => setPremisesStatus(e.target.value)}
              className="w-full h-11 px-3 text-sm bg-white border border-[#CBD5E1] rounded-md text-[#0A1F44] ever-focus"
            >
              <option value="Owned">Owned Space</option>
              <option value="Leased">Leased Space</option>
              <option value="Searching">Currently Evaluating</option>
            </select>
          </div>
        </div>
      )}

      {extraMode === 'bulk' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#EEF2F6]">
          <div>
            <label className="block text-xs font-semibold text-[#334155] mb-1.5">Product Line</label>
            <select
              value={itemName || 'EverDrink Natural'}
              onChange={(e) => setItemName(e.target.value)}
              className="w-full h-11 px-3 text-sm bg-white border border-[#CBD5E1] rounded-md text-[#0A1F44] ever-focus"
            >
              {products.map((p) => (
                <option key={p.id} value={p.name}>
                  {p.name} ({p.availabilityStatus})
                </option>
              ))}
              {products.length === 0 && <option value="EverDrink Natural">EverDrink Natural</option>}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#334155] mb-1.5">Bottle Size</label>
            <select
              value={bottleSize}
              onChange={(e) => setBottleSize(e.target.value)}
              className="w-full h-11 px-3 text-sm bg-white border border-[#CBD5E1] rounded-md text-[#0A1F44] ever-focus"
            >
              <option value="250 ml">250 ml</option>
              <option value="500 ml">500 ml</option>
              <option value="750 ml">750 ml</option>
              <option value="1 L">1 L</option>
              <option value="20 L Jar">20 L Jar</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#334155] mb-1.5">Estimated Quantity (Cases)</label>
            <input
              type="number"
              min={1}
              value={quantityCases}
              onChange={(e) => setQuantityCases(e.target.value)}
              className="w-full h-11 px-3 text-sm border border-[#CBD5E1] rounded-md text-[#0A1F44] tabular-nums ever-focus"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#334155] mb-1.5">Delivery City *</label>
            <input
              type="text"
              required
              value={deliveryLocation}
              onChange={(e) => setDeliveryLocation(e.target.value)}
              placeholder="City / venue address"
              className="w-full h-11 px-3 text-sm border border-[#CBD5E1] rounded-md text-[#0A1F44] ever-focus"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-[#334155] mb-1.5">Target Delivery Date</label>
            <input
              type="date"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              className="w-full h-11 px-3 text-sm border border-[#CBD5E1] rounded-md text-[#0A1F44] ever-focus"
            />
          </div>
        </div>
      )}

      {extraMode === 'corporate' && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-[#EEF2F6]">
          <div>
            <label className="block text-xs font-semibold text-[#334155] mb-1.5">Office City *</label>
            <input
              type="text"
              required
              value={officeCity}
              onChange={(e) => setOfficeCity(e.target.value)}
              placeholder="e.g., Bengaluru"
              className="w-full h-11 px-3 text-sm border border-[#CBD5E1] rounded-md text-[#0A1F44] ever-focus"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#334155] mb-1.5">Employee Count</label>
            <input
              type="text"
              value={employeeCount}
              onChange={(e) => setEmployeeCount(e.target.value)}
              placeholder="e.g., 150–300"
              className="w-full h-11 px-3 text-sm border border-[#CBD5E1] rounded-md text-[#0A1F44] ever-focus"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#334155] mb-1.5">Monthly Volume Est.</label>
            <input
              type="text"
              value={monthlyVolume}
              onChange={(e) => setMonthlyVolume(e.target.value)}
              placeholder="e.g., 80 cases / month"
              className="w-full h-11 px-3 text-sm border border-[#CBD5E1] rounded-md text-[#0A1F44] ever-focus"
            />
          </div>
        </div>
      )}

      {extraMode === 'none' && (
        <div>
          <label className="block text-xs font-semibold text-[#334155] mb-1.5">Product / Service Reference</label>
          <input
            type="text"
            value={itemName}
            onChange={(e) => setItemName(e.target.value)}
            placeholder="Optional product or service name"
            className="w-full h-11 px-3 text-sm border border-[#CBD5E1] rounded-md text-[#0A1F44] ever-focus"
          />
        </div>
      )}

      <div>
        <label className="block text-xs font-semibold text-[#334155] mb-1.5">Message / Requirements *</label>
        <textarea
          required
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Share volume needs, delivery timeline, or partnership questions..."
          className="w-full p-3 text-sm border border-[#CBD5E1] rounded-md text-[#0A1F44] ever-focus"
        />
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-md text-xs text-red-800">
          {error}
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
        <p className="text-xs text-[#64748B]">
          {emailStatus.configured
            ? 'Stored securely and routed to the official EverDrink mailbox.'
            : 'Saved directly to the EverDrink database. Email dispatch activates once @everdrink.in SMTP/Resend secrets are set.'}
        </p>
        <button
          type="submit"
          disabled={submitting}
          className="px-6 py-2.5 text-sm font-semibold text-white bg-[#0A1F44] hover:bg-[#143266] disabled:opacity-60 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ever-focus"
        >
          {submitting ? 'Submitting...' : submitLabel}
        </button>
      </div>
    </form>
  );
}
