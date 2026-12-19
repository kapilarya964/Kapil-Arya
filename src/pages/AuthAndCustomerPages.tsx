import React, { useCallback, useEffect, useState } from 'react';
import { LogOut, Package, Plus, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import type { CustomerProfile, EnquiryRecord, OrderRecord } from '../shared/types.ts';

export function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const { navigate, setCustomSession, loginWithGoogle } = useApp();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [customerType, setCustomerType] = useState<'individual' | 'retail' | 'wholesale' | 'corporate' | 'hospitality'>('individual');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const endpoint = mode === 'register' ? '/api/auth/register' : '/api/auth/login';
      const body =
        mode === 'register'
          ? { fullName, email, password, phone, companyName, customerType }
          : { email, password };
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Authentication failed.');
        return;
      }
      setCustomSession(data.token, data.user);
      navigate(data.user.role === 'admin' ? 'admin' : 'dashboard');
    } catch {
      setError('Unable to connect to authentication server.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError(null);
    setLoading(true);
    try {
      const profile = await loginWithGoogle();
      navigate(profile.role === 'admin' ? 'admin' : 'dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google Sign-In was cancelled or failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ever-page-enter max-w-[460px] mx-auto px-5 py-14 md:py-20">
      <div className="border border-[#DDE5EF] rounded-xl bg-white p-7 md:p-9 space-y-6">
        <div className="space-y-1.5 text-center">
          <p className="text-xs font-medium text-[#64748B]">
            {mode === 'login' ? 'Customer Portal Access' : 'Create EverDrink Account'}
          </p>
          <h1 className="font-serif text-2xl font-semibold text-[#0A1F44]">
            {mode === 'login' ? 'Sign In to EverDrink' : 'Register Customer Account'}
          </h1>
        </div>

        <button
          type="button"
          onClick={handleGoogle}
          disabled={loading}
          className="w-full h-11 px-4 text-sm font-semibold text-[#0A1F44] bg-white border border-[#CBD5E1] hover:bg-[#F4F7FB] rounded-md transition-colors cursor-pointer disabled:opacity-60"
        >
          Continue with Google
        </button>

        <div className="relative flex items-center py-1">
          <div className="flex-grow border-t border-[#E2E8F0]" />
          <span className="shrink mx-3 text-xs text-[#64748B]">or with email</span>
          <div className="flex-grow border-t border-[#E2E8F0]" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <div>
              <label className="block text-xs font-semibold text-[#334155] mb-1">Full Name *</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full h-11 px-3 text-sm border border-[#CBD5E1] rounded-md ever-focus"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#334155] mb-1">Email Address *</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full h-11 px-3 text-sm border border-[#CBD5E1] rounded-md ever-focus"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#334155] mb-1">Password *</label>
            <input
              type="password"
              required
              minLength={mode === 'register' ? 8 : 1}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={mode === 'register' ? 'Minimum 8 characters' : 'Enter password'}
              className="w-full h-11 px-3 text-sm border border-[#CBD5E1] rounded-md ever-focus"
            />
          </div>

          {mode === 'register' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#334155] mb-1">Phone</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full h-11 px-3 text-sm border border-[#CBD5E1] rounded-md ever-focus"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#334155] mb-1">Account Type</label>
                  <select
                    value={customerType}
                    onChange={(e) => setCustomerType(e.target.value as typeof customerType)}
                    className="w-full h-11 px-3 text-sm bg-white border border-[#CBD5E1] rounded-md ever-focus"
                  >
                    <option value="individual">Individual</option>
                    <option value="retail">Retail Store</option>
                    <option value="wholesale">Wholesaler</option>
                    <option value="corporate">Corporate</option>
                    <option value="hospitality">Hospitality</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#334155] mb-1">Company (Optional)</label>
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full h-11 px-3 text-sm border border-[#CBD5E1] rounded-md ever-focus"
                />
              </div>
            </>
          )}

          {error && <p className="p-3 bg-red-50 border border-red-200 rounded-md text-xs text-red-800">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full h-11 text-sm font-semibold text-white bg-[#0A1F44] hover:bg-[#143266] rounded-md cursor-pointer disabled:opacity-60"
          >
            {loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div className="pt-3 border-t border-[#EEF2F6] text-center text-xs text-[#475569] space-y-2">
          {mode === 'login' ? (
            <p>
              New to EverDrink?{' '}
              <button
                type="button"
                onClick={() => navigate('register')}
                className="font-semibold text-[#0A1F44] underline cursor-pointer"
              >
                Create an account
              </button>
            </p>
          ) : (
            <p>
              Already registered?{' '}
              <button
                type="button"
                onClick={() => navigate('login')}
                className="font-semibold text-[#0A1F44] underline cursor-pointer"
              >
                Sign in
              </button>
            </p>
          )}
          <p>
            Administrator?{' '}
            <button
              type="button"
              onClick={() => navigate('admin')}
              className="font-semibold text-[#0A1F44] underline cursor-pointer"
            >
              Open Admin Console
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

export function CustomerDashboardPage() {
  const { user, authFetch, logout, navigate, products } = useApp();
  const [tab, setTab] = useState<'enquiries' | 'orders' | 'profile'>('enquiries');
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [profile, setProfile] = useState<CustomerProfile>({
    phone: '',
    companyName: '',
    customerType: 'individual',
    address: '',
    city: '',
    state: '',
    country: 'India',
  });
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  // New Order builder
  const [showOrderForm, setShowOrderForm] = useState(false);
  const [orderItems, setOrderItems] = useState<Array<{ productId: number; quantity: number }>>([]);
  const [shippingAddress, setShippingAddress] = useState('');
  const [orderPhone, setOrderPhone] = useState('');
  const [orderNotes, setOrderNotes] = useState('');

  const loadDashboard = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setErr(null);
    try {
      const res = await authFetch('/api/customer/dashboard');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load dashboard.');
      setEnquiries(data.enquiries || []);
      setOrders(data.orders || []);
      if (data.user?.fullName) setFullName(data.user.fullName);
      if (data.profile) setProfile(data.profile);
      setOrderPhone(data.profile?.phone || '');
      setShippingAddress(data.profile?.address || '');
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Unable to load dashboard.');
    } finally {
      setLoading(false);
    }
  }, [authFetch, user]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  if (!user) {
    return (
      <div className="max-w-[540px] mx-auto px-5 py-20 text-center space-y-4">
        <h1 className="font-serif text-3xl font-semibold text-[#0A1F44]">Customer Dashboard</h1>
        <p className="text-sm text-[#475569]">Sign in to view your profile, enquiry tracking IDs, and order history.</p>
        <div className="flex justify-center gap-3">
          <button
            type="button"
            onClick={() => navigate('login')}
            className="px-6 py-2.5 text-sm font-semibold text-white bg-[#0A1F44] rounded-md cursor-pointer"
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => navigate('register')}
            className="px-6 py-2.5 text-sm font-semibold text-[#0A1F44] border border-[#C8D3E0] rounded-md cursor-pointer"
          >
            Register
          </button>
        </div>
      </div>
    );
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    setErr(null);
    try {
      const res = await authFetch('/api/customer/profile', {
        method: 'PUT',
        body: JSON.stringify({ fullName, ...profile }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unable to save profile.');
      setMsg('Profile updated successfully.');
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Save failed.');
    }
  };

  const handleAddOrderLine = () => {
    const firstProd = products[0];
    if (!firstProd) return;
    setOrderItems((prev) => [...prev, { productId: firstProd.id, quantity: 10 }]);
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setMsg(null);
    try {
      const res = await authFetch('/api/customer/orders', {
        method: 'POST',
        body: JSON.stringify({
          customerPhone: orderPhone,
          shippingAddress,
          notes: orderNotes,
          items: orderItems,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unable to place order request.');
      setMsg(`Order request ${data.order.orderNumber} recorded.`);
      setShowOrderForm(false);
      setOrderItems([]);
      setOrderNotes('');
      void loadDashboard();
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Order failed.');
    }
  };

  return (
    <div className="ever-page-enter max-w-[1200px] mx-auto px-5 md:px-8 py-12 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#DDE5EF]">
        <div>
          <p className="text-xs font-medium text-[#64748B]">Customer Dashboard · Private Account</p>
          <h1 className="font-serif text-3xl font-semibold text-[#0A1F44] mt-0.5">
            {fullName || user.email}
          </h1>
          <p className="text-xs text-[#64748B] font-mono mt-1">{user.email}</p>
        </div>
        <div className="flex items-center gap-3">
          {user.role === 'admin' && (
            <button
              type="button"
              onClick={() => navigate('admin')}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#0A1F44] rounded-md cursor-pointer"
            >
              Admin Console
            </button>
          )}
          <button
            type="button"
            onClick={() => void logout()}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#0A1F44] border border-[#C8D3E0] hover:bg-[#F4F7FB] rounded-md cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Summary metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-5 pb-6 border-b border-[#DDE5EF]">
        <div>
          <p className="font-mono text-2xl font-semibold text-[#0A1F44] tabular-nums">{enquiries.length}</p>
          <p className="text-xs text-[#64748B]">My Enquiries</p>
        </div>
        <div>
          <p className="font-mono text-2xl font-semibold text-[#0A1F44] tabular-nums">
            {enquiries.filter((e) => e.status === 'Pending').length}
          </p>
          <p className="text-xs text-[#64748B]">Pending Review</p>
        </div>
        <div>
          <p className="font-mono text-2xl font-semibold text-[#0A1F44] tabular-nums">{orders.length}</p>
          <p className="text-xs text-[#64748B]">Order Requests</p>
        </div>
        <div>
          <p className="text-sm font-semibold text-[#0A1F44] capitalize mt-1">{profile.customerType}</p>
          <p className="text-xs text-[#64748B]">Account Tier</p>
        </div>
      </div>

      {msg && <div className="p-3 bg-[#F4F7FB] border border-[#0A1F44]/25 rounded-md text-xs text-[#0A1F44]">{msg}</div>}
      {err && <div className="p-3 bg-red-50 border border-red-200 rounded-md text-xs text-red-800">{err}</div>}

      <div className="flex items-center gap-1 p-1 bg-[#F4F7FB] border border-[#DDE5EF] rounded-lg w-fit">
        {(
          [
            { id: 'enquiries', label: 'My Enquiries' },
            { id: 'orders', label: 'Order History' },
            { id: 'profile', label: 'Profile & Settings' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 text-xs font-semibold rounded-md cursor-pointer whitespace-nowrap ${
              tab === t.id ? 'bg-[#0A1F44] text-white' : 'text-[#475569] hover:text-[#0A1F44]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="h-48 bg-[#F4F7FB] rounded-lg animate-pulse" />
      ) : tab === 'enquiries' ? (
        enquiries.length === 0 ? (
          <div className="p-10 text-center border border-[#DDE5EF] rounded-lg bg-[#F4F7FB] space-y-3">
            <p className="font-serif text-lg font-semibold text-[#0A1F44]">No enquiries yet</p>
            <p className="text-sm text-[#475569]">Submit a product, bulk order, or support request to track status here.</p>
            <button
              type="button"
              onClick={() => navigate('contact')}
              className="px-5 py-2 text-xs font-semibold text-white bg-[#0A1F44] rounded-md cursor-pointer"
            >
              Submit Enquiry
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto border border-[#DDE5EF] rounded-lg">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#F4F7FB] border-b border-[#DDE5EF] text-xs font-semibold text-[#0A1F44]">
                  <th className="py-3 px-4">Reference ID</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Product / Service</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Submitted</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF2F6]">
                {enquiries.map((eq) => (
                  <tr key={eq.id}>
                    <td className="py-3 px-4 font-mono text-xs font-semibold text-[#0A1F44] tabular-nums">{eq.enquiryCode}</td>
                    <td className="py-3 px-4 text-[#334155]">{eq.category}</td>
                    <td className="py-3 px-4 text-[#475569]">{eq.itemName || eq.subject || '—'}</td>
                    <td className="py-3 px-4 font-semibold text-[#0A1F44]">{eq.status}</td>
                    <td className="py-3 px-4 text-xs text-[#64748B] font-mono tabular-nums">
                      {new Date(eq.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      ) : tab === 'orders' ? (
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#475569]">Order requests calculate indicative totals securely from database pricing.</p>
            <button
              type="button"
              onClick={() => {
                setShowOrderForm((v) => !v);
                if (!showOrderForm && orderItems.length === 0) handleAddOrderLine();
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0A1F44] rounded-md cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              New Order Request
            </button>
          </div>

          {showOrderForm && (
            <form onSubmit={handlePlaceOrder} className="p-6 border border-[#DDE5EF] rounded-lg bg-[#F4F7FB] space-y-4">
              <h3 className="font-serif text-lg font-semibold text-[#0A1F44]">Create Indicative Order Request</h3>
              <div className="space-y-3">
                {orderItems.map((line, idx) => (
                  <div key={idx} className="flex flex-wrap items-center gap-3">
                    <select
                      value={line.productId}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setOrderItems((prev) => prev.map((it, i) => (i === idx ? { ...it, productId: val } : it)));
                      }}
                      className="flex-1 min-w-[200px] h-10 px-3 text-sm bg-white border border-[#CBD5E1] rounded-md"
                    >
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} — ₹{Number(p.price).toFixed(2)} ({p.availabilityStatus})
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      min={1}
                      value={line.quantity}
                      onChange={(e) => {
                        const val = Math.max(1, Number(e.target.value) || 1);
                        setOrderItems((prev) => prev.map((it, i) => (i === idx ? { ...it, quantity: val } : it)));
                      }}
                      className="w-28 h-10 px-3 text-sm bg-white border border-[#CBD5E1] rounded-md tabular-nums"
                    />
                    <button
                      type="button"
                      onClick={() => setOrderItems((prev) => prev.filter((_, i) => i !== idx))}
                      className="p-2 text-[#64748B] hover:text-red-700 cursor-pointer"
                      aria-label="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={handleAddOrderLine}
                  className="text-xs font-semibold text-[#0A1F44] underline cursor-pointer"
                >
                  + Add another product
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="tel"
                  placeholder="Contact phone"
                  value={orderPhone}
                  onChange={(e) => setOrderPhone(e.target.value)}
                  className="h-10 px-3 text-sm bg-white border border-[#CBD5E1] rounded-md"
                />
                <input
                  type="text"
                  required
                  placeholder="Delivery address *"
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  className="h-10 px-3 text-sm bg-white border border-[#CBD5E1] rounded-md"
                />
              </div>
              <textarea
                rows={2}
                placeholder="Delivery notes (optional)"
                value={orderNotes}
                onChange={(e) => setOrderNotes(e.target.value)}
                className="w-full p-3 text-sm bg-white border border-[#CBD5E1] rounded-md"
              />
              <button
                type="submit"
                disabled={orderItems.length === 0}
                className="px-5 py-2 text-xs font-semibold text-white bg-[#0A1F44] rounded-md cursor-pointer"
              >
                Submit Order Request
              </button>
            </form>
          )}

          {orders.length === 0 ? (
            <div className="p-10 text-center border border-[#DDE5EF] rounded-lg bg-[#F4F7FB] space-y-2">
              <Package className="w-6 h-6 text-[#64748B] mx-auto" />
              <p className="text-sm text-[#475569]">No order requests recorded yet.</p>
            </div>
          ) : (
            <div className="overflow-x-auto border border-[#DDE5EF] rounded-lg">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-[#F4F7FB] border-b border-[#DDE5EF] text-xs font-semibold text-[#0A1F44]">
                    <th className="py-3 px-4">Order #</th>
                    <th className="py-3 px-4">Items</th>
                    <th className="py-3 px-4 text-right">Subtotal</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF2F6]">
                  {orders.map((ord) => (
                    <tr key={ord.id}>
                      <td className="py-3 px-4 font-mono text-xs font-semibold text-[#0A1F44]">{ord.orderNumber}</td>
                      <td className="py-3 px-4 text-xs text-[#334155]">
                        {ord.items.map((it) => `${it.name} × ${it.quantity}`).join(', ')}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums">₹{Number(ord.subtotal).toFixed(2)}</td>
                      <td className="py-3 px-4 font-semibold text-[#0A1F44]">{ord.status}</td>
                      <td className="py-3 px-4 font-mono text-xs text-[#64748B]">
                        {new Date(ord.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <form onSubmit={handleSaveProfile} className="max-w-2xl p-6 border border-[#DDE5EF] rounded-lg bg-white space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#334155] mb-1">Full Name</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full h-11 px-3 text-sm border border-[#CBD5E1] rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#334155] mb-1">Phone</label>
              <input
                type="tel"
                value={profile.phone}
                onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))}
                className="w-full h-11 px-3 text-sm border border-[#CBD5E1] rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#334155] mb-1">Company</label>
              <input
                type="text"
                value={profile.companyName}
                onChange={(e) => setProfile((p) => ({ ...p, companyName: e.target.value }))}
                className="w-full h-11 px-3 text-sm border border-[#CBD5E1] rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#334155] mb-1">Account Type</label>
              <select
                value={profile.customerType}
                onChange={(e) => setProfile((p) => ({ ...p, customerType: e.target.value }))}
                className="w-full h-11 px-3 text-sm bg-white border border-[#CBD5E1] rounded-md"
              >
                <option value="individual">Individual</option>
                <option value="retail">Retail Store</option>
                <option value="wholesale">Wholesaler</option>
                <option value="corporate">Corporate</option>
                <option value="hospitality">Hospitality</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#334155] mb-1">Address</label>
            <input
              type="text"
              value={profile.address}
              onChange={(e) => setProfile((p) => ({ ...p, address: e.target.value }))}
              className="w-full h-11 px-3 text-sm border border-[#CBD5E1] rounded-md"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <input
              type="text"
              placeholder="City"
              value={profile.city}
              onChange={(e) => setProfile((p) => ({ ...p, city: e.target.value }))}
              className="h-11 px-3 text-sm border border-[#CBD5E1] rounded-md"
            />
            <input
              type="text"
              placeholder="State"
              value={profile.state}
              onChange={(e) => setProfile((p) => ({ ...p, state: e.target.value }))}
              className="h-11 px-3 text-sm border border-[#CBD5E1] rounded-md"
            />
            <input
              type="text"
              placeholder="Country"
              value={profile.country}
              onChange={(e) => setProfile((p) => ({ ...p, country: e.target.value }))}
              className="h-11 px-3 text-sm border border-[#CBD5E1] rounded-md"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-2.5 text-sm font-semibold text-white bg-[#0A1F44] rounded-md cursor-pointer"
          >
            Save Profile Changes
          </button>
        </form>
      )}
    </div>
  );
}
