import React, { useCallback, useEffect, useState } from 'react';
import {
  Edit2,
  LogOut,
  Plus,
  RefreshCw,
  Trash2,
  Upload,
} from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import {
  ENQUIRY_CATEGORIES,
  type EnquiryRecord,
  type OrderRecord,
  type ProductCategory,
  type ProductItem,
  type ServiceItem,
  type SiteContentItem,
} from '../shared/types.ts';

type AdminTab =
  | 'overview'
  | 'enquiries'
  | 'products'
  | 'services'
  | 'orders'
  | 'applications'
  | 'customers'
  | 'content';

function AdminGate() {
  const { setCustomSession, loginWithGoogle } = useApp();
  const [statusLoading, setStatusLoading] = useState(true);
  const [envPasscodeSet, setEnvPasscodeSet] = useState(false);
  const [passcodeClaimed, setPasscodeClaimed] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/auth/admin-status')
      .then((r) => r.json())
      .then((d) => {
        setEnvPasscodeSet(Boolean(d.envPasscodeSet));
        setPasscodeClaimed(Boolean(d.passcodeClaimed));
      })
      .catch(() => setError('Unable to check administrator configuration.'))
      .finally(() => setStatusLoading(false));
  }, []);

  const isFirstRunSetup = !envPasscodeSet && !passcodeClaimed;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (isFirstRunSetup && passcode !== confirmPasscode) {
      setError('Passcodes do not match.');
      return;
    }
    setBusy(true);
    try {
      const endpoint = isFirstRunSetup ? '/api/auth/admin-setup' : '/api/auth/admin-login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Administrator authentication failed.');
        return;
      }
      setCustomSession(data.token, data.user);
    } catch {
      setError('Network error while signing in.');
    } finally {
      setBusy(false);
    }
  };

  const handleGoogleAdmin = async () => {
    setError(null);
    setBusy(true);
    try {
      const profile = await loginWithGoogle();
      if (profile.role !== 'admin') {
        setError('This Google account does not have administrator permissions. Use the passcode login or configure ADMIN_EMAILS.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google Sign-In failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-[460px] mx-auto px-5 py-16 md:py-24">
      <div className="border border-[#DDE5EF] rounded-xl bg-white p-7 md:p-9 space-y-6">
        <div className="space-y-1.5 text-center">
          <p className="text-xs font-medium text-[#64748B]">Protected Console · Role-Based Access</p>
          <h1 className="font-serif text-2xl font-semibold text-[#0A1F44]">
            {statusLoading
              ? 'EverDrink Admin'
              : isFirstRunSetup
                ? 'First-Run Admin Setup'
                : 'EverDrink Admin Sign In'}
          </h1>
          <p className="text-xs text-[#475569] leading-relaxed">
            {isFirstRunSetup
              ? 'No administrator passcode is set yet. Claim a strong passcode now to lock the console. Setting ADMIN_PASSCODE in server secrets always overrides it.'
              : 'Enter the administrator passcode or sign in with an authorized administrator Google account.'}
          </p>
        </div>

        {!statusLoading && (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#334155] mb-1">
                {isFirstRunSetup ? 'Create Administrator Passcode *' : 'Administrator Passcode *'}
              </label>
              <input
                type="password"
                required
                minLength={isFirstRunSetup ? 8 : 1}
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder={isFirstRunSetup ? 'Minimum 8 characters' : 'Enter passcode'}
                className="w-full h-11 px-3 text-sm border border-[#CBD5E1] rounded-md ever-focus"
              />
            </div>

            {isFirstRunSetup && (
              <div>
                <label className="block text-xs font-semibold text-[#334155] mb-1">Confirm Passcode *</label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={confirmPasscode}
                  onChange={(e) => setConfirmPasscode(e.target.value)}
                  className="w-full h-11 px-3 text-sm border border-[#CBD5E1] rounded-md ever-focus"
                />
              </div>
            )}

            {error && <p className="p-3 bg-red-50 border border-red-200 rounded-md text-xs text-red-800">{error}</p>}

            <button
              type="submit"
              disabled={busy}
              className="w-full h-11 text-sm font-semibold text-white bg-[#0A1F44] hover:bg-[#143266] rounded-md cursor-pointer disabled:opacity-60"
            >
              {busy ? 'Verifying...' : isFirstRunSetup ? 'Claim Admin Access' : 'Sign In to Admin Console'}
            </button>
          </form>
        )}

        <div className="pt-3 border-t border-[#EEF2F6]">
          <button
            type="button"
            onClick={handleGoogleAdmin}
            disabled={busy}
            className="w-full h-10 text-xs font-semibold text-[#0A1F44] border border-[#C8D3E0] hover:bg-[#F4F7FB] rounded-md cursor-pointer"
          >
            Sign In with Authorized Google Account
          </button>
        </div>
      </div>
    </div>
  );
}

interface OverviewPayload {
  stats: {
    totalCustomers: number;
    totalProducts: number;
    totalServices: number;
    totalEnquiries: number;
    pendingEnquiries: number;
    inProgressEnquiries: number;
    resolvedEnquiries: number;
    totalOrders: number;
    distributorApplications: number;
    franchiseApplications: number;
    bulkOrderRequests: number;
    corporateEnquiries: number;
  };
  categoryBreakdown: Array<{ category: string; count: number }>;
  recentEnquiries: EnquiryRecord[];
  recentOrders: OrderRecord[];
  emailStatus: { configured: boolean; provider: string };
}

export function AdminDashboardPage() {
  const { user, authFetch, logout, refreshCatalog } = useApp();
  const [tab, setTab] = useState<AdminTab>('overview');
  const [loading, setLoading] = useState(false);
  const [banner, setBanner] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [overview, setOverview] = useState<OverviewPayload | null>(null);
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [enquiryCategory, setEnquiryCategory] = useState('all');
  const [enquiryStatus, setEnquiryStatus] = useState('all');
  const [enquirySearch, setEnquirySearch] = useState('');
  const [selectedEnquiry, setSelectedEnquiry] = useState<EnquiryRecord | null>(null);
  const [editEnquiryStatus, setEditEnquiryStatus] = useState<'Pending' | 'In Progress' | 'Resolved'>('Pending');
  const [editEnquiryNotes, setEditEnquiryNotes] = useState('');

  const [adminProducts, setAdminProducts] = useState<ProductItem[]>([]);
  const [adminCategories, setAdminCategories] = useState<ProductCategory[]>([]);
  const [editingProduct, setEditingProduct] = useState<Partial<ProductItem> | null>(null);
  const [featuresText, setFeaturesText] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);

  const [adminServices, setAdminServices] = useState<ServiceItem[]>([]);
  const [editingService, setEditingService] = useState<Partial<ServiceItem> | null>(null);
  const [highlightsText, setHighlightsText] = useState('');

  const [adminOrders, setAdminOrders] = useState<OrderRecord[]>([]);
  const [applications, setApplications] = useState<{
    distributors: Array<Record<string, unknown>>;
    franchises: Array<Record<string, unknown>>;
    bulkOrders: Array<Record<string, unknown>>;
    corporates: Array<Record<string, unknown>>;
    messages: Array<Record<string, unknown>>;
  } | null>(null);
  const [appSubTab, setAppSubTab] = useState<'distributors' | 'franchises' | 'bulkOrders' | 'corporates' | 'messages'>('distributors');

  const [customers, setCustomers] = useState<Array<Record<string, unknown>>>([]);
  const [contentList, setContentList] = useState<SiteContentItem[]>([]);

  const isAuthorizedAdmin = user?.role === 'admin';

  const notify = (type: 'ok' | 'err', text: string) => {
    setBanner({ type, text });
    window.setTimeout(() => setBanner(null), 5000);
  };

  const loadTabData = useCallback(async () => {
    if (!isAuthorizedAdmin) return;
    setLoading(true);
    try {
      if (tab === 'overview') {
        const res = await authFetch('/api/admin/overview');
        if (res.ok) setOverview(await res.json());
      } else if (tab === 'enquiries') {
        const params = new URLSearchParams();
        if (enquiryCategory !== 'all') params.set('category', enquiryCategory);
        if (enquiryStatus !== 'all') params.set('status', enquiryStatus);
        if (enquirySearch.trim()) params.set('q', enquirySearch.trim());
        const res = await authFetch(`/api/admin/enquiries?${params.toString()}`);
        if (res.ok) {
          const data = await res.json();
          setEnquiries(data.enquiries || []);
        }
      } else if (tab === 'products') {
        const res = await authFetch('/api/admin/products');
        if (res.ok) {
          const data = await res.json();
          setAdminProducts(data.products || []);
          setAdminCategories(data.categories || []);
        }
      } else if (tab === 'services') {
        const res = await authFetch('/api/admin/services');
        if (res.ok) {
          const data = await res.json();
          setAdminServices(data.services || []);
        }
      } else if (tab === 'orders') {
        const res = await authFetch('/api/admin/orders');
        if (res.ok) {
          const data = await res.json();
          setAdminOrders(data.orders || []);
        }
      } else if (tab === 'applications') {
        const res = await authFetch('/api/admin/applications');
        if (res.ok) setApplications(await res.json());
      } else if (tab === 'customers') {
        const res = await authFetch('/api/admin/customers');
        if (res.ok) {
          const data = await res.json();
          setCustomers(data.customers || []);
        }
      } else if (tab === 'content') {
        const res = await authFetch('/api/admin/content');
        if (res.ok) {
          const data = await res.json();
          setContentList(data.items || []);
        }
      }
    } catch {
      notify('err', 'Unable to load section data.');
    } finally {
      setLoading(false);
    }
  }, [authFetch, enquiryCategory, enquirySearch, enquiryStatus, isAuthorizedAdmin, tab]);

  useEffect(() => {
    void loadTabData();
  }, [loadTabData]);

  if (!isAuthorizedAdmin) {
    return <AdminGate />;
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingProduct) return;
    if (file.size > 2 * 1024 * 1024) {
      notify('err', 'Image file must be 2 MB or smaller.');
      return;
    }
    setUploadingImage(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      const res = await authFetch('/api/admin/upload-image', {
        method: 'POST',
        body: JSON.stringify({ dataUrl }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed.');
      setEditingProduct((p) => ({ ...p, imageUrl: data.imageUrl }));
      notify('ok', 'Image uploaded successfully.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    const isEdit = Boolean(editingProduct.id);
    const payload = {
      name: editingProduct.name || '',
      slug: editingProduct.slug || undefined,
      categoryId: editingProduct.categoryId ?? null,
      shortTagline: editingProduct.shortTagline || '',
      description: editingProduct.description || '',
      bottleSize: editingProduct.bottleSize || '500 ml',
      packagingInfo: editingProduct.packagingInfo || 'Recyclable PET bottle',
      features: featuresText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      price: String(editingProduct.price ?? '0'),
      currency: editingProduct.currency || 'INR',
      availabilityStatus: editingProduct.availabilityStatus || 'Proposed Concept',
      isCommercial: Boolean(editingProduct.isCommercial),
      imageUrl: editingProduct.imageUrl || '',
      variantTheme: editingProduct.variantTheme || 'natural',
      isFeatured: Boolean(editingProduct.isFeatured),
      sortOrder: Number(editingProduct.sortOrder ?? 10),
    };
    const res = await authFetch(
      isEdit ? `/api/admin/products/${editingProduct.id}` : '/api/admin/products',
      { method: isEdit ? 'PUT' : 'POST', body: JSON.stringify(payload) },
    );
    const data = await res.json();
    if (!res.ok) {
      notify('err', data.error || 'Failed to save product.');
      return;
    }
    notify('ok', isEdit ? 'Product updated.' : 'Product created.');
    setEditingProduct(null);
    await Promise.all([loadTabData(), refreshCatalog()]);
  };

  const handleDeleteProduct = async (id: number) => {
    const res = await authFetch(`/api/admin/products/${id}`, { method: 'DELETE' });
    if (!res.ok) {
      notify('err', 'Failed to delete product.');
      return;
    }
    notify('ok', 'Product deleted.');
    await Promise.all([loadTabData(), refreshCatalog()]);
  };

  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingService) return;
    const isEdit = Boolean(editingService.id);
    const payload = {
      serviceNumber: Number(editingService.serviceNumber ?? 1),
      title: editingService.title || '',
      shortDescription: editingService.shortDescription || '',
      fullDescription: editingService.fullDescription || '',
      highlights: highlightsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      idealFor: editingService.idealFor || '',
      iconKey: editingService.iconKey || 'droplets',
      isActive: editingService.isActive !== false,
      sortOrder: Number(editingService.sortOrder ?? 10),
    };
    const res = await authFetch(
      isEdit ? `/api/admin/services/${editingService.id}` : '/api/admin/services',
      { method: isEdit ? 'PUT' : 'POST', body: JSON.stringify(payload) },
    );
    if (!res.ok) {
      const d = await res.json();
      notify('err', d.error || 'Failed to save service.');
      return;
    }
    notify('ok', isEdit ? 'Service updated.' : 'Service created.');
    setEditingService(null);
    await Promise.all([loadTabData(), refreshCatalog()]);
  };

  const handleUpdateEnquiry = async () => {
    if (!selectedEnquiry) return;
    const res = await authFetch(`/api/admin/enquiries/${selectedEnquiry.id}`, {
      method: 'PATCH',
      body: JSON.stringify({
        status: editEnquiryStatus,
        adminNotes: editEnquiryNotes,
        note: `Updated via Admin Console to ${editEnquiryStatus}.`,
      }),
    });
    if (!res.ok) {
      notify('err', 'Unable to update enquiry.');
      return;
    }
    notify('ok', `Enquiry ${selectedEnquiry.enquiryCode} marked ${editEnquiryStatus}.`);
    setSelectedEnquiry(null);
    await loadTabData();
  };

  const handleUpdateOrderStatus = async (id: number, status: string) => {
    const res = await authFetch(`/api/admin/orders/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    if (!res.ok) {
      notify('err', 'Failed to update order status.');
      return;
    }
    notify('ok', `Order updated to ${status}.`);
    await loadTabData();
  };

  const handleSaveContent = async (key: string, value: string) => {
    const res = await authFetch(`/api/admin/content/${encodeURIComponent(key)}`, {
      method: 'PUT',
      body: JSON.stringify({ value }),
    });
    if (!res.ok) {
      notify('err', 'Failed to update content.');
      return;
    }
    notify('ok', 'Website content saved.');
    await refreshCatalog();
  };

  const navItems: Array<{ id: AdminTab; label: string }> = [
    { id: 'overview', label: 'Overview & Analytics' },
    { id: 'enquiries', label: 'Enquiries & Email' },
    { id: 'products', label: 'Products & Images' },
    { id: 'services', label: 'Services' },
    { id: 'orders', label: 'Orders' },
    { id: 'applications', label: 'Applications' },
    { id: 'customers', label: 'Customers' },
    { id: 'content', label: 'Website Content' },
  ];

  const maxBreakdown = Math.max(1, ...(overview?.categoryBreakdown.map((b) => b.count) || [1]));

  return (
    <div className="ever-page-enter max-w-[1360px] mx-auto px-5 md:px-8 py-8 md:py-10">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar */}
        <aside className="lg:w-60 shrink-0 space-y-5">
          <div className="pb-4 border-b border-[#DDE5EF]">
            <p className="text-xs font-medium text-[#64748B]">Administrator Console</p>
            <h1 className="font-serif text-xl font-semibold text-[#0A1F44] mt-0.5">EverDrink Ops</h1>
            <p className="text-xs font-mono text-[#64748B] truncate mt-1">{user.email}</p>
          </div>

          <nav className="flex lg:flex-col gap-1 overflow-x-auto pb-2 lg:pb-0">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`text-left px-3 py-2 text-sm font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  tab === item.id
                    ? 'bg-[#0A1F44] text-white'
                    : 'text-[#475569] hover:bg-[#F4F7FB] hover:text-[#0A1F44]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <button
            type="button"
            onClick={() => void logout()}
            className="hidden lg:inline-flex items-center gap-2 px-3 py-2 text-xs font-semibold text-[#475569] hover:text-[#0A1F44] cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </aside>

        {/* Main Workspace */}
        <div className="flex-1 min-w-0 space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-[#DDE5EF]">
            <h2 className="font-serif text-2xl font-semibold text-[#0A1F44]">
              {navItems.find((n) => n.id === tab)?.label}
            </h2>
            <button
              type="button"
              onClick={() => void loadTabData()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0A1F44] border border-[#C8D3E0] hover:bg-[#F4F7FB] rounded-md cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Refresh
            </button>
          </div>

          {banner && (
            <div
              className={`p-3 rounded-md border text-xs ${
                banner.type === 'ok'
                  ? 'bg-[#F4F7FB] border-[#0A1F44]/25 text-[#0A1F44]'
                  : 'bg-red-50 border-red-200 text-red-800'
              }`}
            >
              {banner.text}
            </div>
          )}

          {loading ? (
            <div className="h-64 bg-[#F4F7FB] rounded-lg animate-pulse" />
          ) : tab === 'overview' && overview ? (
            <div className="space-y-8">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-5 border-b border-[#DDE5EF] pb-6">
                {[
                  { label: 'Total Customers', value: overview.stats.totalCustomers },
                  { label: 'Total Products', value: overview.stats.totalProducts },
                  { label: 'Total Enquiries', value: overview.stats.totalEnquiries },
                  { label: 'Pending Enquiries', value: overview.stats.pendingEnquiries },
                  { label: 'Total Orders', value: overview.stats.totalOrders },
                  { label: 'Distributor Apps', value: overview.stats.distributorApplications },
                  { label: 'Bulk Requests', value: overview.stats.bulkOrderRequests },
                  { label: 'Corporate Enquiries', value: overview.stats.corporateEnquiries },
                ].map((k) => (
                  <div key={k.label} className="p-4 border border-[#DDE5EF] rounded-lg bg-white">
                    <p className="font-mono text-2xl font-semibold text-[#0A1F44] tabular-nums">{k.value}</p>
                    <p className="text-xs text-[#64748B] mt-1">{k.label}</p>
                  </div>
                ))}
              </div>

              <div className="p-5 bg-[#F4F7FB] border border-[#DDE5EF] rounded-lg text-xs text-[#334155]">
                <strong className="text-[#0A1F44]">Business Email Integration:</strong>{' '}
                {overview.emailStatus.configured
                  ? `Active via ${overview.emailStatus.provider.toUpperCase()}.`
                  : 'Not yet configured. Set BUSINESS_EMAIL_TO, BUSINESS_EMAIL_FROM, and RESEND_API_KEY (or SMTP_HOST, SMTP_USER, SMTP_PASS) in environment secrets after verifying your @everdrink.in mailbox.'}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="p-6 border border-[#DDE5EF] rounded-lg bg-white space-y-4">
                  <h3 className="font-serif text-lg font-semibold text-[#0A1F44]">Enquiries by Category</h3>
                  {overview.categoryBreakdown.length === 0 ? (
                    <p className="text-sm text-[#64748B]">No enquiries submitted yet.</p>
                  ) : (
                    <div className="space-y-3">
                      {overview.categoryBreakdown.map((item) => (
                        <div key={item.category} className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span className="text-[#334155] font-medium">{item.category}</span>
                            <span className="font-mono text-[#0A1F44] tabular-nums">{item.count}</span>
                          </div>
                          <div className="h-2 bg-[#EEF2F6] rounded-full overflow-hidden">
                            <div
                              className="h-full bg-[#0A1F44] rounded-full"
                              style={{ width: `${Math.max(6, (item.count / maxBreakdown) * 100)}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="p-6 border border-[#DDE5EF] rounded-lg bg-white space-y-4">
                  <h3 className="font-serif text-lg font-semibold text-[#0A1F44]">Recent Enquiries</h3>
                  {overview.recentEnquiries.length === 0 ? (
                    <p className="text-sm text-[#64748B]">Incoming enquiries will appear here.</p>
                  ) : (
                    <ul className="divide-y divide-[#EEF2F6] text-sm">
                      {overview.recentEnquiries.map((e) => (
                        <li key={e.id} className="py-2.5 flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <p className="font-medium text-[#0A1F44] truncate">{e.customerName}</p>
                            <p className="text-xs text-[#64748B] truncate">
                              {e.enquiryCode} · {e.category}
                            </p>
                          </div>
                          <span className="text-xs font-semibold text-[#0A1F44] whitespace-nowrap">{e.status}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          ) : tab === 'enquiries' ? (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-3">
                <input
                  type="text"
                  value={enquirySearch}
                  onChange={(e) => setEnquirySearch(e.target.value)}
                  placeholder="Search name, email, or reference ID"
                  className="h-10 px-3 text-sm border border-[#CBD5E1] rounded-md min-w-[220px]"
                />
                <select
                  value={enquiryCategory}
                  onChange={(e) => setEnquiryCategory(e.target.value)}
                  className="h-10 px-3 text-sm bg-white border border-[#CBD5E1] rounded-md"
                >
                  <option value="all">All Categories</option>
                  {ENQUIRY_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <select
                  value={enquiryStatus}
                  onChange={(e) => setEnquiryStatus(e.target.value)}
                  className="h-10 px-3 text-sm bg-white border border-[#CBD5E1] rounded-md"
                >
                  <option value="all">All Statuses</option>
                  <option value="Pending">Pending</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                </select>
              </div>

              {selectedEnquiry && (
                <div className="p-6 border border-[#0A1F44]/30 rounded-lg bg-[#F4F7FB] space-y-4">
                  <div className="flex justify-between items-start gap-4">
                    <div>
                      <p className="font-mono text-xs text-[#64748B]">{selectedEnquiry.enquiryCode}</p>
                      <h3 className="font-serif text-xl font-semibold text-[#0A1F44]">
                        {selectedEnquiry.customerName} — {selectedEnquiry.category}
                      </h3>
                      <p className="text-xs text-[#475569] mt-0.5">
                        {selectedEnquiry.customerEmail}
                        {selectedEnquiry.customerPhone ? ` · ${selectedEnquiry.customerPhone}` : ''}
                        {selectedEnquiry.companyName ? ` · ${selectedEnquiry.companyName}` : ''}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedEnquiry(null)}
                      className="text-xs font-semibold text-[#475569] hover:text-[#0A1F44] cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                  <p className="text-sm text-[#334155] whitespace-pre-wrap bg-white p-4 border border-[#DDE5EF] rounded-md">
                    {selectedEnquiry.message}
                  </p>
                  <p className="text-xs text-[#64748B]">Email Delivery: {selectedEnquiry.emailStatus} — {selectedEnquiry.emailNotice}</p>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <select
                      value={editEnquiryStatus}
                      onChange={(e) => setEditEnquiryStatus(e.target.value as typeof editEnquiryStatus)}
                      className="h-10 px-3 text-sm bg-white border border-[#CBD5E1] rounded-md"
                    >
                      <option value="Pending">Pending</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Resolved">Resolved</option>
                    </select>
                    <input
                      type="text"
                      value={editEnquiryNotes}
                      onChange={(e) => setEditEnquiryNotes(e.target.value)}
                      placeholder="Internal admin notes"
                      className="sm:col-span-2 h-10 px-3 text-sm bg-white border border-[#CBD5E1] rounded-md"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleUpdateEnquiry()}
                    className="px-5 py-2 text-xs font-semibold text-white bg-[#0A1F44] rounded-md cursor-pointer"
                  >
                    Save Enquiry Update
                  </button>

                  {selectedEnquiry.history && selectedEnquiry.history.length > 0 && (
                    <div className="pt-3 border-t border-[#DDE5EF] space-y-1.5">
                      <p className="text-xs font-semibold text-[#0A1F44]">Audit History</p>
                      {selectedEnquiry.history.map((h) => (
                        <p key={h.id} className="text-xs text-[#475569]">
                          <span className="font-mono">{new Date(h.createdAt).toLocaleString()}</span> · {h.newStatus} — {h.note} ({h.updatedByEmail})
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="overflow-x-auto border border-[#DDE5EF] rounded-lg">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-[#F4F7FB] border-b border-[#DDE5EF] text-xs font-semibold text-[#0A1F44]">
                      <th className="py-3 px-4">ID</th>
                      <th className="py-3 px-4">Customer</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4">Email</th>
                      <th className="py-3 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EEF2F6]">
                    {enquiries.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-[#64748B]">
                          No matching enquiries found.
                        </td>
                      </tr>
                    ) : (
                      enquiries.map((eq) => (
                        <tr key={eq.id} className="hover:bg-[#FAFCFF]">
                          <td className="py-3 px-4 font-mono text-xs text-[#0A1F44]">{eq.enquiryCode}</td>
                          <td className="py-3 px-4">
                            <p className="font-medium text-[#0A1F44]">{eq.customerName}</p>
                            <p className="text-xs text-[#64748B]">{eq.customerEmail}</p>
                          </td>
                          <td className="py-3 px-4 text-[#334155]">{eq.category}</td>
                          <td className="py-3 px-4 font-semibold text-[#0A1F44]">{eq.status}</td>
                          <td className="py-3 px-4 text-xs text-[#64748B]">{eq.emailStatus}</td>
                          <td className="py-3 px-4 text-right">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedEnquiry(eq);
                                setEditEnquiryStatus((eq.status as 'Pending' | 'In Progress' | 'Resolved') || 'Pending');
                                setEditEnquiryNotes(eq.adminNotes || '');
                              }}
                              className="text-xs font-semibold text-[#0A1F44] underline cursor-pointer"
                            >
                              Manage
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          ) : tab === 'products' ? (
            <div className="space-y-5">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setEditingProduct({
                      name: '',
                      categoryId: adminCategories[0]?.id ?? null,
                      shortTagline: '',
                      description: '',
                      bottleSize: '500 ml',
                      packagingInfo: 'Recyclable clear PET bottle',
                      price: '25.00',
                      currency: 'INR',
                      availabilityStatus: 'Proposed Concept',
                      isCommercial: false,
                      imageUrl: '',
                      variantTheme: 'natural',
                      isFeatured: false,
                      sortOrder: adminProducts.length + 1,
                    });
                    setFeaturesText('');
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0A1F44] rounded-md cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Add Product
                </button>
              </div>

              {editingProduct && (
                <form onSubmit={handleSaveProduct} className="p-6 border border-[#DDE5EF] rounded-lg bg-[#F4F7FB] space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="font-serif text-lg font-semibold text-[#0A1F44]">
                      {editingProduct.id ? `Edit: ${editingProduct.name}` : 'New Product'}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setEditingProduct(null)}
                      className="text-xs text-[#475569] hover:text-[#0A1F44] cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <input
                      type="text"
                      required
                      placeholder="Product Name *"
                      value={editingProduct.name || ''}
                      onChange={(e) => setEditingProduct((p) => ({ ...p, name: e.target.value }))}
                      className="h-10 px-3 text-sm bg-white border border-[#CBD5E1] rounded-md"
                    />
                    <select
                      value={editingProduct.categoryId ?? ''}
                      onChange={(e) =>
                        setEditingProduct((p) => ({ ...p, categoryId: e.target.value ? Number(e.target.value) : null }))
                      }
                      className="h-10 px-3 text-sm bg-white border border-[#CBD5E1] rounded-md"
                    >
                      <option value="">Uncategorized</option>
                      {adminCategories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      required
                      placeholder="Price (e.g., 20.00) *"
                      value={String(editingProduct.price ?? '')}
                      onChange={(e) => setEditingProduct((p) => ({ ...p, price: e.target.value }))}
                      className="h-10 px-3 text-sm bg-white border border-[#CBD5E1] rounded-md font-mono tabular-nums"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Bottle Size *"
                      value={editingProduct.bottleSize || ''}
                      onChange={(e) => setEditingProduct((p) => ({ ...p, bottleSize: e.target.value }))}
                      className="h-10 px-3 text-sm bg-white border border-[#CBD5E1] rounded-md"
                    />
                    <select
                      value={editingProduct.availabilityStatus || 'Proposed Concept'}
                      onChange={(e) => setEditingProduct((p) => ({ ...p, availabilityStatus: e.target.value }))}
                      className="h-10 px-3 text-sm bg-white border border-[#CBD5E1] rounded-md"
                    >
                      <option value="Available">Available</option>
                      <option value="Pre-Launch">Pre-Launch</option>
                      <option value="Proposed Concept">Proposed Concept</option>
                      <option value="Out of Stock">Out of Stock</option>
                    </select>
                    <select
                      value={editingProduct.variantTheme || 'natural'}
                      onChange={(e) => setEditingProduct((p) => ({ ...p, variantTheme: e.target.value }))}
                      className="h-10 px-3 text-sm bg-white border border-[#CBD5E1] rounded-md"
                    >
                      <option value="natural">Mockup: Natural Bottle</option>
                      <option value="mineral">Mockup: Mineral Glass</option>
                      <option value="sparkling">Mockup: Sparkling Navy</option>
                      <option value="energy">Mockup: Energy Can</option>
                      <option value="hydrate">Mockup: Hydrate Sport</option>
                    </select>
                  </div>
                  <input
                    type="text"
                    placeholder="Short tagline"
                    value={editingProduct.shortTagline || ''}
                    onChange={(e) => setEditingProduct((p) => ({ ...p, shortTagline: e.target.value }))}
                    className="w-full h-10 px-3 text-sm bg-white border border-[#CBD5E1] rounded-md"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Packaging information *"
                    value={editingProduct.packagingInfo || ''}
                    onChange={(e) => setEditingProduct((p) => ({ ...p, packagingInfo: e.target.value }))}
                    className="w-full h-10 px-3 text-sm bg-white border border-[#CBD5E1] rounded-md"
                  />
                  <textarea
                    required
                    rows={3}
                    placeholder="Full description *"
                    value={editingProduct.description || ''}
                    onChange={(e) => setEditingProduct((p) => ({ ...p, description: e.target.value }))}
                    className="w-full p-3 text-sm bg-white border border-[#CBD5E1] rounded-md"
                  />
                  <textarea
                    rows={3}
                    placeholder="Features (one per line)"
                    value={featuresText}
                    onChange={(e) => setFeaturesText(e.target.value)}
                    className="w-full p-3 text-sm bg-white border border-[#CBD5E1] rounded-md"
                  />
                  <div className="flex flex-wrap items-center gap-4">
                    <input
                      type="text"
                      placeholder="Image URL or upload file →"
                      value={editingProduct.imageUrl || ''}
                      onChange={(e) => setEditingProduct((p) => ({ ...p, imageUrl: e.target.value }))}
                      className="flex-1 min-w-[220px] h-10 px-3 text-sm bg-white border border-[#CBD5E1] rounded-md"
                    />
                    <label className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#0A1F44] bg-white border border-[#C8D3E0] rounded-md cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      {uploadingImage ? 'Uploading...' : 'Upload Image'}
                      <input type="file" accept="image/png,image/jpeg,image/webp" onChange={handleImageUpload} className="hidden" />
                    </label>
                  </div>
                  <div className="flex flex-wrap gap-6 text-xs text-[#334155]">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(editingProduct.isCommercial)}
                        onChange={(e) => setEditingProduct((p) => ({ ...p, isCommercial: e.target.checked }))}
                      />
                      Commercially Available Listing
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(editingProduct.isFeatured)}
                        onChange={(e) => setEditingProduct((p) => ({ ...p, isFeatured: e.target.checked }))}
                      />
                      Feature on Homepage
                    </label>
                  </div>
                  <button
                    type="submit"
                    className="px-6 py-2.5 text-xs font-semibold text-white bg-[#0A1F44] rounded-md cursor-pointer"
                  >
                    Save Product
                  </button>
                </form>
              )}

              <div className="overflow-x-auto border border-[#DDE5EF] rounded-lg">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-[#F4F7FB] border-b border-[#DDE5EF] text-xs font-semibold text-[#0A1F44]">
                      <th className="py-3 px-4">Product</th>
                      <th className="py-3 px-4">Size</th>
                      <th className="py-3 px-4 text-right">Price</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EEF2F6]">
                    {adminProducts.map((p) => (
                      <tr key={p.id}>
                        <td className="py-3 px-4">
                          <p className="font-semibold text-[#0A1F44]">{p.name}</p>
                          <p className="text-xs text-[#64748B]">{p.isCommercial ? 'Commercial' : 'Proposed Concept'}</p>
                        </td>
                        <td className="py-3 px-4 text-xs text-[#475569]">{p.bottleSize}</td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums">₹{Number(p.price).toFixed(2)}</td>
                        <td className="py-3 px-4 text-xs font-medium text-[#0A1F44]">{p.availabilityStatus}</td>
                        <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingProduct(p);
                              setFeaturesText((p.features || []).join('\n'));
                            }}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#0A1F44] hover:underline cursor-pointer"
                          >
                            <Edit2 className="w-3.5 h-3.5" /> Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDeleteProduct(p.id)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 hover:underline cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : tab === 'services' ? (
            <div className="space-y-5">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setEditingService({
                      serviceNumber: adminServices.length + 1,
                      title: '',
                      shortDescription: '',
                      fullDescription: '',
                      idealFor: '',
                      iconKey: 'droplets',
                      isActive: true,
                      sortOrder: adminServices.length + 1,
                    });
                    setHighlightsText('');
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0A1F44] rounded-md cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Add Service
                </button>
              </div>

              {editingService && (
                <form onSubmit={handleSaveService} className="p-6 border border-[#DDE5EF] rounded-lg bg-[#F4F7FB] space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    <input
                      type="number"
                      min={1}
                      required
                      value={editingService.serviceNumber ?? 1}
                      onChange={(e) => setEditingService((s) => ({ ...s, serviceNumber: Number(e.target.value) }))}
                      className="h-10 px-3 text-sm bg-white border border-[#CBD5E1] rounded-md"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Service Title *"
                      value={editingService.title || ''}
                      onChange={(e) => setEditingService((s) => ({ ...s, title: e.target.value }))}
                      className="sm:col-span-3 h-10 px-3 text-sm bg-white border border-[#CBD5E1] rounded-md"
                    />
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="Short Description *"
                    value={editingService.shortDescription || ''}
                    onChange={(e) => setEditingService((s) => ({ ...s, shortDescription: e.target.value }))}
                    className="w-full h-10 px-3 text-sm bg-white border border-[#CBD5E1] rounded-md"
                  />
                  <textarea
                    required
                    rows={3}
                    placeholder="Full Description *"
                    value={editingService.fullDescription || ''}
                    onChange={(e) => setEditingService((s) => ({ ...s, fullDescription: e.target.value }))}
                    className="w-full p-3 text-sm bg-white border border-[#CBD5E1] rounded-md"
                  />
                  <textarea
                    rows={3}
                    placeholder="Highlights (one per line)"
                    value={highlightsText}
                    onChange={(e) => setHighlightsText(e.target.value)}
                    className="w-full p-3 text-sm bg-white border border-[#CBD5E1] rounded-md"
                  />
                  <div className="flex gap-3">
                    <button type="submit" className="px-5 py-2 text-xs font-semibold text-white bg-[#0A1F44] rounded-md cursor-pointer">
                      Save Service
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingService(null)}
                      className="px-5 py-2 text-xs font-semibold text-[#475569] border border-[#C8D3E0] rounded-md cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              <div className="divide-y divide-[#DDE5EF] border border-[#DDE5EF] rounded-lg bg-white">
                {adminServices.map((s) => (
                  <div key={s.id} className="p-4 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold text-[#0A1F44]">
                        {String(s.serviceNumber).padStart(2, '0')}. {s.title}
                      </p>
                      <p className="text-xs text-[#64748B]">{s.shortDescription}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingService(s);
                        setHighlightsText((s.highlights || []).join('\n'));
                      }}
                      className="text-xs font-semibold text-[#0A1F44] underline cursor-pointer shrink-0"
                    >
                      Edit
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ) : tab === 'orders' ? (
            <div className="overflow-x-auto border border-[#DDE5EF] rounded-lg">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-[#F4F7FB] border-b border-[#DDE5EF] text-xs font-semibold text-[#0A1F44]">
                    <th className="py-3 px-4">Order #</th>
                    <th className="py-3 px-4">Customer</th>
                    <th className="py-3 px-4 text-right">Subtotal</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF2F6]">
                  {adminOrders.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-[#64748B]">
                        No orders recorded yet.
                      </td>
                    </tr>
                  ) : (
                    adminOrders.map((o) => (
                      <tr key={o.id}>
                        <td className="py-3 px-4 font-mono text-xs text-[#0A1F44]">{o.orderNumber}</td>
                        <td className="py-3 px-4">
                          <p className="font-medium text-[#0A1F44]">{o.customerName}</p>
                          <p className="text-xs text-[#64748B]">{o.customerEmail}</p>
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums">₹{Number(o.subtotal).toFixed(2)}</td>
                        <td className="py-3 px-4">
                          <select
                            value={o.status}
                            onChange={(e) => void handleUpdateOrderStatus(o.id, e.target.value)}
                            className="h-8 px-2 text-xs bg-white border border-[#CBD5E1] rounded"
                          >
                            {['Pending', 'Confirmed', 'Processing', 'Dispatched', 'Delivered', 'Cancelled'].map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          ) : tab === 'applications' && applications ? (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-1 p-1 bg-[#F4F7FB] border border-[#DDE5EF] rounded-lg w-fit">
                {(
                  [
                    { id: 'distributors', label: `Distributors (${applications.distributors.length})` },
                    { id: 'franchises', label: `Franchises (${applications.franchises.length})` },
                    { id: 'bulkOrders', label: `Bulk Orders (${applications.bulkOrders.length})` },
                    { id: 'corporates', label: `Corporate (${applications.corporates.length})` },
                    { id: 'messages', label: `Messages (${applications.messages.length})` },
                  ] as const
                ).map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setAppSubTab(st.id)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer whitespace-nowrap ${
                      appSubTab === st.id ? 'bg-[#0A1F44] text-white' : 'text-[#475569] hover:text-[#0A1F44]'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>

              <div className="overflow-x-auto border border-[#DDE5EF] rounded-lg">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-[#F4F7FB] border-b border-[#DDE5EF] text-xs font-semibold text-[#0A1F44]">
                      <th className="py-3 px-4">Applicant / Contact</th>
                      <th className="py-3 px-4">Key Detail</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EEF2F6]">
                    {applications[appSubTab].length === 0 ? (
                      <tr>
                        <td colSpan={4} className="py-8 text-center text-[#64748B]">
                          No entries in this queue yet.
                        </td>
                      </tr>
                    ) : (
                      applications[appSubTab].map((row, idx) => (
                        <tr key={String(row.id ?? idx)}>
                          <td className="py-3 px-4">
                            <p className="font-medium text-[#0A1F44]">
                              {String(row.applicantName || row.customerName || row.contactName || row.senderName || '—')}
                            </p>
                            <p className="text-xs text-[#64748B]">{String(row.email || '')}</p>
                          </td>
                          <td className="py-3 px-4 text-xs text-[#334155]">
                            {String(
                              row.territory ||
                                row.targetLocation ||
                                (row.productName ? `${row.productName} · ${row.quantityCases} cases` : '') ||
                                row.companyName ||
                                row.subject ||
                                '—',
                            )}
                          </td>
                          <td className="py-3 px-4 font-semibold text-[#0A1F44]">{String(row.status || 'Pending')}</td>
                          <td className="py-3 px-4 font-mono text-xs text-[#64748B]">
                            {row.createdAt ? new Date(String(row.createdAt)).toLocaleDateString() : '—'}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          ) : tab === 'customers' ? (
            <div className="overflow-x-auto border border-[#DDE5EF] rounded-lg">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-[#F4F7FB] border-b border-[#DDE5EF] text-xs font-semibold text-[#0A1F44]">
                    <th className="py-3 px-4">Name</th>
                    <th className="py-3 px-4">Email</th>
                    <th className="py-3 px-4">Role / Type</th>
                    <th className="py-3 px-4">Location</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF2F6]">
                  {customers.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-[#64748B]">
                        No registered accounts yet.
                      </td>
                    </tr>
                  ) : (
                    customers.map((c) => (
                      <tr key={String(c.id)}>
                        <td className="py-3 px-4 font-medium text-[#0A1F44]">{String(c.fullName || '—')}</td>
                        <td className="py-3 px-4 text-xs font-mono text-[#334155]">{String(c.email)}</td>
                        <td className="py-3 px-4 text-xs text-[#475569] capitalize">
                          {String(c.role)} · {String(c.customerType || 'individual')}
                        </td>
                        <td className="py-3 px-4 text-xs text-[#64748B]">
                          {[c.city, c.country].filter(Boolean).join(', ') || '—'}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          ) : tab === 'content' ? (
            <div className="space-y-4">
              {contentList.map((item) => (
                <div key={item.key} className="p-5 border border-[#DDE5EF] rounded-lg bg-white space-y-2">
                  <label className="block text-xs font-semibold text-[#0A1F44]">{item.label}</label>
                  <p className="text-[11px] font-mono text-[#64748B]">{item.key}</p>
                  <textarea
                    rows={item.key.includes('json') ? 6 : 2}
                    value={item.value}
                    onChange={(e) => {
                      const v = e.target.value;
                      setContentList((prev) => prev.map((c) => (c.key === item.key ? { ...c, value: v } : c)));
                    }}
                    className="w-full p-3 text-sm border border-[#CBD5E1] rounded-md"
                  />
                  <button
                    type="button"
                    onClick={() => void handleSaveContent(item.key, item.value)}
                    className="px-4 py-1.5 text-xs font-semibold text-white bg-[#0A1F44] rounded-md cursor-pointer"
                  >
                    Save Field
                  </button>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
