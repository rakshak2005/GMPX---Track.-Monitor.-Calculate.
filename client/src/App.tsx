import { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AppLayout } from './layouts/AppLayout.js';
import { MarketingLayout } from './landing/components/MarketingLayout';
import { Landing } from './landing/pages/Landing';
import { ProductsPage } from './landing/pages/ProductsPage';
import { IntelligencePage } from './landing/pages/IntelligencePage';
import { PrivacyPage } from './landing/pages/PrivacyPage';
import { AboutPage } from './landing/pages/AboutPage';
import { DeveloperPage } from './landing/pages/DeveloperPage';
import { SignInPage } from './landing/pages/SignInPage';
import { RequireAuth } from './components/RequireAuth.js';
import { Dashboard } from './pages/Dashboard.js';
import { MyIpos } from './pages/MyIpos.js';
import { GmpTracker, ProfitTracker, SubscriptionPage } from './pages/Sections.js';
import { CalendarPage } from './pages/CalendarPage.js';
import { IpoDetail } from './pages/IpoDetail.js';
import { SettingsPage } from './pages/SettingsPage.js';
import { AllotmentDeskPage } from './pages/AllotmentDeskPage.js';
import { RetailAllotmentPage } from './pages/RetailAllotmentPage.js';
import { AdminPage } from './pages/AdminPage.js';
import { AddIpoModal } from './components/IpoModals.js';
import { useIpoMutations, useRealtimeSync } from './hooks/useIpos.js';
import { pushToast } from './hooks/useAlerts.js';

const qc = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: true,
    },
  },
});

function Shell() {
  useRealtimeSync();
  const [addOpen, setAddOpen] = useState(false);
  const { create } = useIpoMutations();
  return (
    <>
      <Routes>
        {/* Marketing site */}
        <Route element={<MarketingLayout />}>
          <Route index element={<Landing />} />
          <Route path="products" element={<ProductsPage />} />
          <Route path="intelligence" element={<IntelligencePage />} />
          <Route path="privacy" element={<PrivacyPage />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="developer" element={<DeveloperPage />} />
        </Route>

        {/* GMPX website sign-in: Google via Firebase (only public sign-in method) */}
        <Route path="signin" element={<SignInPage />} />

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
          <Route path="profit" element={<ProfitTracker />} />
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

import { AuthProvider } from './hooks/useAuth.js';

export default function App() {
  return (
    <QueryClientProvider client={qc}>
      <BrowserRouter>
        <AuthProvider>
          <Shell />
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
