import { useEffect, useState } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useSearchParams,
} from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AppLayout } from './layouts/AppLayout.js';
import { MarketingLayout } from './landing/components/MarketingLayout';
import { Landing } from './landing/pages/Landing';
import { ProductsPage } from './landing/pages/ProductsPage';
import { IntelligencePage } from './landing/pages/IntelligencePage';
import { PrivacyPage } from './landing/pages/PrivacyPage';
import { AboutPage } from './landing/pages/AboutPage';
import { DeveloperPage } from './landing/pages/DeveloperPage';
import { RequireAuth, AuthLoadingScreen } from './components/RequireAuth.js';
import { AuthProvider, useAuth } from './hooks/useAuth.js';
import { SignInModalProvider, useSignInModal } from './hooks/useSignInModal.js';
import { Dashboard } from './pages/Dashboard.js';
import { MyIpos } from './pages/MyIpos.js';
import { GmpTracker, SubscriptionPage } from './pages/Sections.js';
import { CalendarPage } from './pages/CalendarPage.js';
import { IpoDetail } from './pages/IpoDetail.js';
import { SettingsPage } from './pages/SettingsPage.js';
import { AllotmentDeskPage } from './pages/AllotmentDeskPage.js';
import { RetailAllotmentPage } from './pages/RetailAllotmentPage.js';
import { AdminPage } from './pages/AdminPage.js';
import { AddIpoModal } from './components/IpoModals.js';
import { useIpoMutations, useRealtimeSync } from './hooks/useIpos.js';
import { pushToast } from './hooks/useAlerts.js';
import { getAuthToken } from './services/api.js';
import { SeoPage } from './pages/SeoPage.js';

const qc = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: true,
    },
  },
});

function SignInRedirect() {
  const [params] = useSearchParams();
  const next = params.get('next');
  return <Navigate to={`/?auth=1${next ? `&next=${encodeURIComponent(next)}` : ''}`} replace />;
}

/**
 * Home route: signed-in visitors skip the marketing page and land on their
 * dashboard. Guests see the landing page; an `?auth=1` request still opens the
 * sign-in popup (handled by Shell) and signed-in visitors honour `next`.
 */
function HomeRoute() {
  const { user, loading } = useAuth();
  const [params] = useSearchParams();
  const rawNext = params.get('next') || '/dashboard';
  const next =
    rawNext.startsWith('/') && !rawNext.startsWith('//') && rawNext !== '/' ? rawNext : '/dashboard';

  /* Only hold the page for guests when a stored session still has to be
     verified; otherwise show the landing page immediately (no loader flash). */
  if (loading && getAuthToken()) return <AuthLoadingScreen />;
  if (user) return <Navigate to={params.get('auth') === '1' ? next : '/dashboard'} replace />;
  return <Landing />;
}

function Shell() {
  useRealtimeSync();
  const [addOpen, setAddOpen] = useState(false);
  const { create } = useIpoMutations();
  const { user, loading } = useAuth();
  const { openSignIn } = useSignInModal();
  const location = useLocation();
  const navigate = useNavigate();

  // Any link to /dashboard (or the legacy /signin URL) can request the popup
  // with ?auth=1. Open it once auth state is known, then tidy the URL. If a
  // Google redirect sign-in just completed, land the visitor on their target.
  useEffect(() => {
    if (loading) return;
    const params = new URLSearchParams(location.search);
    if (params.get('auth') !== '1') return;
    const rawNext = params.get('next') || '/dashboard';
    const next = rawNext.startsWith('/') && !rawNext.startsWith('//') ? rawNext : '/dashboard';
    if (!user) openSignIn({ next });
    params.delete('auth');
    params.delete('next');
    const search = params.toString();
    const cleanUrl = `${location.pathname}${search ? `?${search}` : ''}`;
    if (user) navigate(next, { replace: true });
    else navigate(cleanUrl, { replace: true });
  }, [loading, user, location.pathname, location.search, navigate, openSignIn]);

  return (
    <>
      <Routes>
        <Route path="ipo" element={<SeoPage title="IPO Tracker India" description="Track upcoming, live, closed and listed Indian IPOs, including GMP, issue prices, allotment dates and listing performance." />} />
        <Route path="ipo/upcoming" element={<SeoPage title="Upcoming IPOs in India" description="Browse upcoming Indian mainboard and SME IPOs with issue dates, price bands and expected listing information." />} />
        <Route path="ipo/live" element={<SeoPage title="Live IPO GMP Today" description="Track live Indian IPO grey market premiums, expected listing prices and estimated listing gains." />} />
        <Route path="ipo/calendar" element={<SeoPage title="IPO Calendar India" description="See Indian IPO opening, closing, allotment and listing dates in one useful calendar." />} />
        <Route path="methodology" element={<SeoPage title="IPOX Methodology" description="Learn how IPOX presents grey market premium data and calculates indicative listing prices. GMP is unofficial and not a guaranteed return." />} />
        <Route path="disclaimer" element={<SeoPage title="Financial Disclaimer" description="IPOX provides independent market information, not investment advice. Grey market premium is unofficial and indicative." />} />
        <Route path="terms" element={<SeoPage title="Terms of Use" description="Terms governing use of the IPOX IPO intelligence platform." />} />
        <Route path="privacy-policy" element={<SeoPage title="Privacy Policy" description="Read how IPOX handles information and optional analytics." />} />
        <Route path="glossary" element={<SeoPage title="IPO Glossary" description="Understand IPO GMP, issue price, listing gain, allotment date and other IPO terms." />} />
        <Route path="ipo/:id" element={<IpoDetail />} />
        {/* Marketing site */}
        <Route element={<MarketingLayout />}>
          <Route index element={<HomeRoute />} />
          <Route path="products" element={<ProductsPage />} />
          <Route path="intelligence" element={<IntelligencePage />} />
          <Route path="privacy" element={<PrivacyPage />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="developer" element={<DeveloperPage />} />
        </Route>

        {/* Old sign-in links now open the popup instead of a separate page. */}
        <Route path="signin" element={<SignInRedirect />} />

        {/* Existing IPO terminal, now served from /dashboard — members only */}
        <Route
          element={
            <RequireAuth>
              <AppLayout onAdd={() => setAddOpen(true)} />
            </RequireAuth>
          }
        >
          <Route path="dashboard" element={<Dashboard onAdd={() => setAddOpen(true)} />} />
          <Route path="ipos" element={<MyIpos />} />
          <Route path="gmp" element={<GmpTracker />} />
          <Route path="subscription" element={<SubscriptionPage />} />
          <Route path="retail-allotment" element={<RetailAllotmentPage />} />
          {/* Retired Profit Tracker page: keep old links working by opening My IPO Book. */}
          <Route path="profit" element={<Navigate to="/ipos" replace />} />
          <Route path="allotment" element={<AllotmentDeskPage />} />
          <Route path="calendar" element={<CalendarPage />} />
          <Route path="ipo/:id" element={<IpoDetail />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>

        {/* Admin mail & login console (standalone, password protected via API) */}
        <Route path="admin" element={<AdminPage />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <AddIpoModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        saving={create.isPending}
        onSave={(p) =>
          create.mutate(p, {
            onSuccess: () => setAddOpen(false),
            onError: (e) => pushToast('Could not save IPO', e.message),
          })
        }
      />
    </>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={qc}>
      <BrowserRouter>
        <AuthProvider>
          <SignInModalProvider>
            <Shell />
          </SignInModalProvider>
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
