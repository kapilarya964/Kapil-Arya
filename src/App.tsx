import { AppProvider, useApp } from './context/AppContext.tsx';
import { Layout } from './components/Layout.tsx';
import {
  AboutPage,
  HomePage,
  ProductDetailPage,
  ProductsPage,
  ServiceDetailPage,
  ServicesPage,
} from './pages/PublicPages.tsx';
import {
  BulkOrdersPage,
  ContactPage,
  CorporateSupplyPage,
  DistributorPage,
  LegalPage,
  PartnershipsPage,
  SupportPage,
} from './pages/PartnerAndLegalPages.tsx';
import { ResearchAndPrdPage } from './pages/ResearchAndPrdPage.tsx';
import { AuthPage, CustomerDashboardPage } from './pages/AuthAndCustomerPages.tsx';
import { AdminDashboardPage } from './pages/AdminDashboardPage.tsx';

function PageRouter() {
  const { page } = useApp();

  switch (page) {
    case 'about':
      return <AboutPage />;
    case 'products':
      return <ProductsPage />;
    case 'product-detail':
      return <ProductDetailPage />;
    case 'services':
      return <ServicesPage />;
    case 'service-detail':
      return <ServiceDetailPage />;
    case 'partnerships':
      return <PartnershipsPage />;
    case 'distributor':
      return <DistributorPage />;
    case 'bulk-orders':
      return <BulkOrdersPage />;
    case 'corporate':
      return <CorporateSupplyPage />;
    case 'research':
      return <ResearchAndPrdPage />;
    case 'contact':
      return <ContactPage />;
    case 'support':
      return <SupportPage />;
    case 'login':
      return <AuthPage mode="login" />;
    case 'register':
      return <AuthPage mode="register" />;
    case 'dashboard':
      return <CustomerDashboardPage />;
    case 'admin':
      return <AdminDashboardPage />;
    case 'privacy':
      return <LegalPage type="privacy" />;
    case 'terms':
      return <LegalPage type="terms" />;
    case 'home':
    default:
      return <HomePage />;
  }
}

export default function App() {
  return (
    <AppProvider>
      <Layout>
        <PageRouter />
      </Layout>
    </AppProvider>
  );
}
