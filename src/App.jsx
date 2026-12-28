import { ORDERS_ENABLED, RESERVATIONS_ENABLED } from './constants/features';
import { ClientPreviewModal } from './components/ClientPreviewModal';
import { LayoutShell } from './layouts/LayoutShell';
import { ManualOrderModal } from './components/ManualOrderModal';
import { StoreProvider, useStore } from './context/StoreContext';
import { DashboardPage } from './pages/DashboardPage';
import { FinancePage } from './pages/FinancePage';
import { InventoryPage } from './pages/InventoryPage';
import { LoginPage } from './pages/LoginPage';
import { MenuPage } from './pages/MenuPage';
import { OrdersPage } from './pages/OrdersPage';
import { ReservationsPage } from './pages/ReservationsPage';
import { SettingsPage } from './pages/SettingsPage';

function AppShell() {
  const { isLoggedIn, currentPage } = useStore();

  if (!isLoggedIn) {
    return <LoginPage />;
  }

  return (
    <LayoutShell>
      {(currentPage === 'dashboard' || (!RESERVATIONS_ENABLED && currentPage === 'reservations') || (!ORDERS_ENABLED && currentPage === 'orders')) && <DashboardPage />}
      {currentPage === 'menu' && <MenuPage />}
      {ORDERS_ENABLED && currentPage === 'orders' && <OrdersPage />}
      {RESERVATIONS_ENABLED && currentPage === 'reservations' && <ReservationsPage />}
      {currentPage === 'inventory' && <InventoryPage />}
      {currentPage === 'finance' && <FinancePage />}
      {currentPage === 'settings' && <SettingsPage />}
      <ClientPreviewModal />
      {ORDERS_ENABLED && <ManualOrderModal />}
    </LayoutShell>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <AppShell />
    </StoreProvider>
  );
}
