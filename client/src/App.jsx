import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import Layout from './components/Layout';
import ErrorBoundary from './components/ErrorBoundary';
import Login from './pages/Login';
import BrandedLoader from './components/ui/BrandedLoader';
import ColdStartScreen from './components/ColdStartScreen';

// Admin pages
const Dashboard              = lazy(() => import('./pages/Dashboard'));
const StockReceipt           = lazy(() => import('./pages/daily/StockReceipt'));
const DairyPayments          = lazy(() => import('./pages/payments/DairyPayments'));
const SalespersonCollections = lazy(() => import('./pages/payments/SalespersonCollections'));
const DairyStatement         = lazy(() => import('./pages/reports/DairyStatement'));
const SalespersonStatement   = lazy(() => import('./pages/reports/SalespersonStatement'));
const StockSummary           = lazy(() => import('./pages/reports/StockSummary'));
const DepositReport          = lazy(() => import('./pages/reports/DepositReport'));
const SalespersonOutstanding = lazy(() => import('./pages/SalespersonOutstanding'));
const ProductsSetup          = lazy(() => import('./pages/setup/ProductsSetup'));
const CategorySetup          = lazy(() => import('./pages/setup/CategorySetup'));
const SalesmanUsersSetup     = lazy(() => import('./pages/setup/SalesmanUsersSetup'));
const SalesmanPricesSetup     = lazy(() => import('./pages/setup/SalesmanPricesSetup'));
const DailyDispatchSummary      = lazy(() => import('./pages/reports/DailyDispatchSummary'));
const StockBalanceSummary       = lazy(() => import('./pages/reports/StockBalanceSummary'));
const SalesmanDayBalance        = lazy(() => import('./pages/reports/SalesmanDayBalance'));
const SalesmanProfitLoss        = lazy(() => import('./pages/reports/SalesmanProfitLoss'));
const LayoutSettings         = lazy(() => import('./pages/setup/LayoutSettings'));
const RouteSetup             = lazy(() => import('./pages/setup/RouteSetup'));
const BrandsSetup            = lazy(() => import('./pages/setup/BrandsSetup'));
const DairySettings          = lazy(() => import('./pages/setup/DairySettings'));
const DairyReports           = lazy(() => import('./pages/reports/DairyReports'));
const StockSummaryPrint      = lazy(() => import('./pages/reports/StockSummaryPrint'));
const DepositPrint           = lazy(() => import('./pages/reports/DepositPrint'));
const DairyStatementPrint    = lazy(() => import('./pages/reports/DairyStatementPrint'));
const SalespersonStatementPrint = lazy(() => import('./pages/reports/SalespersonStatementPrint'));
const BillPrint              = lazy(() => import('./pages/reports/BillPrint'));

const AdminUsersSetup        = lazy(() => import('./pages/setup/AdminUsersSetup'));

// Salesman pages
const SalespersonStockEntry  = lazy(() => import('./pages/salesman/StockEntry'));
const SalespersonBalance     = lazy(() => import('./pages/salesman/SalespersonBalance'));
const ChangePassword         = lazy(() => import('./pages/salesman/ChangePassword'));
const MyStatement            = lazy(() => import('./pages/salesman/MyStatement'));
const MyStatementPrint       = lazy(() => import('./pages/salesman/MyStatementPrint'));

function PageLoader() {
  return <BrandedLoader label="Loading…" />;
}

// adminOnly: admin, superadmin, accountant. fullAdminOnly: admin + superadmin (not the accountant) —
// the Dairy module, Profit & Loss, product edit and price edit.
function ProtectedRoute({ children, adminOnly = false, fullAdminOnly = false, superAdminOnly = false }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (superAdminOnly && user.role !== 'superadmin') return <Navigate to="/" replace />;
  if (fullAdminOnly && user.role !== 'admin' && user.role !== 'superadmin') return <Navigate to="/" replace />;
  if (adminOnly && user.role !== 'admin' && user.role !== 'superadmin' && user.role !== 'accountant') return <Navigate to="/" replace />;
  return children;
}

const S = (Page) => <Suspense fallback={<PageLoader />}><Page /></Suspense>;

function AppRoutes() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      {/* Print / PDF routes — full-page, no Layout */}
      {/* Admin print routes: require admin/superadmin — salesman and dispatcher are excluded */}
      <Route path="/print/stock-summary" element={
        <ProtectedRoute fullAdminOnly>{S(StockSummaryPrint)}</ProtectedRoute>
      } />
      <Route path="/print/deposit" element={
        <ProtectedRoute fullAdminOnly>{S(DepositPrint)}</ProtectedRoute>
      } />
      <Route path="/print/dairy-statement" element={
        <ProtectedRoute fullAdminOnly>{S(DairyStatementPrint)}</ProtectedRoute>
      } />
      <Route path="/print/salesperson-statement" element={
        <ProtectedRoute adminOnly>{S(SalespersonStatementPrint)}</ProtectedRoute>
      } />
      <Route path="/print/bill" element={
        <ProtectedRoute adminOnly>{S(BillPrint)}</ProtectedRoute>
      } />
      {/* Salesman print route: API-gated (403 for non-salesman), accessible from any auth'd session */}
      <Route path="/print/salesman-my-statement" element={
        <ProtectedRoute>{S(MyStatementPrint)}</ProtectedRoute>
      } />

      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        {/* ── SALESMAN ROUTES ── */}
        {user?.role === 'salesman' && (
          <>
            <Route index element={S(SalespersonStockEntry)} />
            <Route path="salesman/stock-entry"  element={S(SalespersonStockEntry)} />
            <Route path="salesman/balance"       element={S(SalespersonBalance)} />
            <Route path="salesman/my-statement"  element={S(MyStatement)} />
            <Route path="salesman/change-password" element={S(ChangePassword)} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </>
        )}

        {/* ── DISPATCHER ROUTES ── */}
        {user?.role === 'dispatcher' && (
          <>
            <Route index element={<Navigate to="/salesman/dispatch-sheet" replace />} />
            <Route path="salesman/dispatch-sheet"    element={S(DailyDispatchSummary)} />
            <Route path="reports/stock-balance"      element={S(StockBalanceSummary)} />
            <Route path="dispatcher/change-password" element={S(ChangePassword)} />
            <Route path="*" element={<Navigate to="/salesman/dispatch-sheet" replace />} />
          </>
        )}

        {/* ── ADMIN ROUTES ── */}
        {user?.role !== 'salesman' && user?.role !== 'dispatcher' && (
          <>
            {/* The accountant has no Dairy module (the Dashboard is dairy-only), so they land on Collections */}
            <Route index element={user?.role === 'accountant' ? <Navigate to="/salesman/payments" replace /> : S(Dashboard)} />

            {/* DAIRY MODULE */}
            <Route path="dairy/stock/:brandName" element={<ProtectedRoute fullAdminOnly>{S(StockReceipt)}</ProtectedRoute>} />
            <Route path="dairy/payments"         element={<ProtectedRoute fullAdminOnly>{S(DairyPayments)}</ProtectedRoute>} />
            <Route path="dairy/setup"            element={<ProtectedRoute fullAdminOnly>{S(DairySettings)}</ProtectedRoute>} />
            <Route path="dairy/setup/categories" element={<ProtectedRoute fullAdminOnly>{S(CategorySetup)}</ProtectedRoute>} />
            <Route path="dairy/setup/products"   element={<ProtectedRoute fullAdminOnly>{S(ProductsSetup)}</ProtectedRoute>} />
            <Route path="dairy/setup/layout"     element={<ProtectedRoute fullAdminOnly>{S(LayoutSettings)}</ProtectedRoute>} />
            <Route path="dairy/setup/routes"     element={<ProtectedRoute fullAdminOnly>{S(RouteSetup)}</ProtectedRoute>} />
            <Route path="dairy/setup/brands"     element={<ProtectedRoute fullAdminOnly>{S(BrandsSetup)}</ProtectedRoute>} />

            {/* SALESMAN MANAGEMENT (admin) */}
            <Route path="salesman/payments"        element={S(SalespersonCollections)} />
            <Route path="salesman/setup/users"     element={<ProtectedRoute fullAdminOnly>{S(SalesmanUsersSetup)}</ProtectedRoute>} />
            <Route path="salesman/setup/prices"    element={<ProtectedRoute fullAdminOnly>{S(SalesmanPricesSetup)}</ProtectedRoute>} />
            <Route path="salesman/setup"           element={<Navigate to="/salesman/setup/users" replace />} />

            {/* REPORTS */}
            <Route path="dairy/reports"           element={<ProtectedRoute fullAdminOnly>{S(DairyReports)}</ProtectedRoute>} />
            <Route path="reports/dairy"           element={<ProtectedRoute fullAdminOnly>{S(DairyStatement)}</ProtectedRoute>} />
            <Route path="reports/salespeople"       element={S(SalespersonStatement)} />
            <Route path="salesman/dispatch-sheet"   element={S(DailyDispatchSummary)} />
            <Route path="salesman/day-balance"      element={S(SalesmanDayBalance)} />
            <Route path="salesman/profit-loss"      element={<ProtectedRoute fullAdminOnly>{S(SalesmanProfitLoss)}</ProtectedRoute>} />
            <Route path="reports/stock"           element={<ProtectedRoute fullAdminOnly>{S(StockSummary)}</ProtectedRoute>} />
            <Route path="reports/stock-balance"   element={S(StockBalanceSummary)} />
            <Route path="reports/deposit"         element={<ProtectedRoute fullAdminOnly>{S(DepositReport)}</ProtectedRoute>} />
            <Route path="salesperson-outstanding" element={S(SalespersonOutstanding)} />

            {/* SUPER ADMIN */}
            <Route path="admin/users" element={
              <ProtectedRoute superAdminOnly>{S(AdminUsersSetup)}</ProtectedRoute>
            } />

            {/* Legacy redirects */}
            {/* Bill generation folded into the Statements page as a tab */}
            <Route path="reports/bills"        element={<Navigate to="/reports/salespeople" replace />} />
            <Route path="daily/receipt"        element={<Navigate to="/dairy/stock/nandini" replace />} />
            <Route path="daily/dispatch"       element={<Navigate to="/salesman/setup" replace />} />
            <Route path="payments/dairy"       element={<Navigate to="/dairy/payments" replace />} />
            <Route path="payments/salespeople" element={<Navigate to="/salesman/payments" replace />} />
            <Route path="setup/products"       element={<Navigate to="/dairy/setup/products" replace />} />
            <Route path="setup/salespeople"    element={<Navigate to="/salesman/setup/users" replace />} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </>
        )}
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AuthProvider>
          <NotificationProvider>
            <AppRoutes />
            <ColdStartScreen />
          </NotificationProvider>
        </AuthProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
