import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import { auth, logOutFirebase, signInWithGoogle } from '../lib/firebase.ts';
import type {
  AuthUserProfile,
  EmailConfigSummary,
  PageId,
  ProductCategory,
  ProductItem,
  ServiceItem,
  SiteContentItem,
} from '../shared/types.ts';

interface AppContextValue {
  page: PageId;
  activeSlug: string | null;
  enquiryPrefill: { category?: string; itemName?: string } | null;
  navigate: (nextPage: PageId, opts?: { slug?: string | null; prefill?: { category?: string; itemName?: string } | null }) => void;

  categories: ProductCategory[];
  products: ProductItem[];
  services: ServiceItem[];
  content: Record<string, string>;
  contentItems: SiteContentItem[];
  emailStatus: EmailConfigSummary;
  catalogLoading: boolean;
  catalogError: string | null;
  refreshCatalog: () => Promise<void>;

  user: AuthUserProfile | null;
  authLoading: boolean;
  authFetch: (input: string, init?: RequestInit) => Promise<Response>;
  setCustomSession: (token: string, profile: AuthUserProfile) => void;
  loginWithGoogle: () => Promise<AuthUserProfile>;
  logout: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

const VALID_PAGES = new Set<PageId>([
  'home',
  'about',
  'products',
  'product-detail',
  'services',
  'service-detail',
  'partnerships',
  'distributor',
  'bulk-orders',
  'corporate',
  'research',
  'contact',
  'support',
  'login',
  'register',
  'dashboard',
  'admin',
  'privacy',
  'terms',
]);

function parseHash(): { page: PageId; slug: string | null } {
  const raw = window.location.hash.replace(/^#\/?/, '').trim();
  if (!raw) return { page: 'home', slug: null };
  const [first, second] = raw.split('/');
  if (first && VALID_PAGES.has(first as PageId)) {
    return { page: first as PageId, slug: second || null };
  }
  return { page: 'home', slug: null };
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const initialRoute = parseHash();
  const [page, setPage] = useState<PageId>(initialRoute.page);
  const [activeSlug, setActiveSlug] = useState<string | null>(initialRoute.slug);
  const [enquiryPrefill, setEnquiryPrefill] = useState<{ category?: string; itemName?: string } | null>(null);

  const [categories, setCategories] = useState<ProductCategory[]>([]);
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [content, setContent] = useState<Record<string, string>>({});
  const [contentItems, setContentItems] = useState<SiteContentItem[]>([]);
  const [emailStatus, setEmailStatus] = useState<EmailConfigSummary>({
    configured: false,
    provider: 'none',
    hasRecipient: false,
    hasSender: false,
  });
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState<string | null>(null);

  // Auth tokens live ONLY in React memory (never localStorage/sessionStorage)
  const [sessionToken, setSessionToken] = useState<string | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [user, setUser] = useState<AuthUserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  const refreshCatalog = useCallback(async () => {
    try {
      setCatalogLoading(true);
      setCatalogError(null);
      const res = await fetch('/api/bootstrap');
      if (!res.ok) throw new Error('Failed to load EverDrink catalog.');
      const data = await res.json();
      setCategories(data.categories || []);
      setProducts(data.products || []);
      setServices(data.services || []);
      setContent(data.content || {});
      setContentItems(data.contentItems || []);
      if (data.emailStatus) setEmailStatus(data.emailStatus);
    } catch (err) {
      setCatalogError(err instanceof Error ? err.message : 'Unable to reach server.');
    } finally {
      setCatalogLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshCatalog();
  }, [refreshCatalog]);

  useEffect(() => {
    const onHash = () => {
      const next = parseHash();
      setPage(next.page);
      setActiveSlug(next.slug);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const navigate = useCallback(
    (nextPage: PageId, opts?: { slug?: string | null; prefill?: { category?: string; itemName?: string } | null }) => {
      const slug = opts?.slug ?? null;
      setPage(nextPage);
      setActiveSlug(slug);
      if (opts?.prefill !== undefined) setEnquiryPrefill(opts.prefill);
      const hashPath = slug ? `#/${nextPage}/${slug}` : nextPage === 'home' ? '#/' : `#/${nextPage}`;
      if (window.location.hash !== hashPath) {
        window.location.hash = hashPath;
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [],
  );

  // Listen to Firebase Google Auth state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      if (!fbUser) {
        if (!sessionToken) {
          setUser(null);
        }
        setAuthLoading(false);
        return;
      }
      try {
        const idToken = await fbUser.getIdToken();
        const res = await fetch('/api/auth/me', {
          headers: { Authorization: `Bearer ${idToken}` },
        });
        if (res.ok) {
          const data = await res.json();
          setUser(data.user);
        }
      } catch (err) {
        console.error('Failed to sync Google session:', err);
      } finally {
        setAuthLoading(false);
      }
    });
    return () => unsub();
  }, [sessionToken]);

  const setCustomSession = useCallback((token: string, profile: AuthUserProfile) => {
    setSessionToken(token);
    setUser(profile);
  }, []);

  const loginWithGoogle = useCallback(async (): Promise<AuthUserProfile> => {
    const result = await signInWithGoogle();
    const idToken = await result.user.getIdToken();
    const res = await fetch('/api/auth/me', {
      headers: { Authorization: `Bearer ${idToken}` },
    });
    if (!res.ok) {
      throw new Error('Unable to verify Google account with the EverDrink server.');
    }
    const data = await res.json();
    setFirebaseUser(result.user);
    setSessionToken(null);
    setUser(data.user);
    return data.user as AuthUserProfile;
  }, []);

  const logout = useCallback(async () => {
    setSessionToken(null);
    setUser(null);
    if (firebaseUser) {
      try {
        await logOutFirebase();
      } catch (err) {
        console.error('Sign out error:', err);
      }
    }
    navigate('home');
  }, [firebaseUser, navigate]);

  const authFetch = useCallback(
    async (input: string, init: RequestInit = {}): Promise<Response> => {
      let token = sessionToken;
      if (!token && auth.currentUser) {
        token = await auth.currentUser.getIdToken();
      }
      const headers = new Headers(init.headers);
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      if (typeof init.body === 'string' && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
      }
      return fetch(input, { ...init, headers });
    },
    [sessionToken],
  );

  return (
    <AppContext.Provider
      value={{
        page,
        activeSlug,
        enquiryPrefill,
        navigate,
        categories,
        products,
        services,
        content,
        contentItems,
        emailStatus,
        catalogLoading,
        catalogError,
        refreshCatalog,
        user,
        authLoading,
        authFetch,
        setCustomSession,
        loginWithGoogle,
        logout,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
