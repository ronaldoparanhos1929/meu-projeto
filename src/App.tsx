import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { CatalogProvider } from './hooks/useCatalog';
import { QuoteProvider } from './hooks/useQuote';
import { MainLayout } from './layouts/MainLayout';
import { ArtDetailPage } from './pages/ArtDetailPage';
import { ArtsCatalogPage } from './pages/ArtsCatalogPage';
import { CombinatorPage } from './pages/CombinatorPage';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { ProductsCatalogPage } from './pages/ProductsCatalogPage';
import { QuotePage } from './pages/QuotePage';
import { SearchResultsPage } from './pages/SearchResultsPage';
import { AdminGate } from './admin/AdminGate';

const AdminLayout = lazy(() =>
  import('./admin/AdminLayout').then((m) => ({ default: m.AdminLayout }))
);
const AdminDashboardPage = lazy(() =>
  import('./admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);
const AdminProductsPage = lazy(() =>
  import('./admin/AdminProductsPage').then((m) => ({ default: m.AdminProductsPage }))
);
const AdminArtsPage = lazy(() =>
  import('./admin/AdminArtsPage').then((m) => ({ default: m.AdminArtsPage }))
);
const AdminBannersPage = lazy(() =>
  import('./admin/AdminBannersPage').then((m) => ({ default: m.AdminBannersPage }))
);
const AdminCategoriesPage = lazy(() =>
  import('./admin/AdminCategoriesPage').then((m) => ({ default: m.AdminCategoriesPage }))
);
const AdminImportExportPage = lazy(() =>
  import('./admin/AdminImportExportPage').then((m) => ({ default: m.AdminImportExportPage }))
);
const AdminSettingsPage = lazy(() =>
  import('./admin/AdminSettingsPage').then((m) => ({ default: m.AdminSettingsPage }))
);

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function AdminLoadingFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 text-sm font-semibold text-slate-600">
      Carregando painel administrativo...
    </div>
  );
}

export function App() {
  return (
    <CatalogProvider>
      <QuoteProvider>
        <BrowserRouter basename={import.meta.env.BASE_URL}>
          <ScrollToTop />
          <Suspense fallback={<AdminLoadingFallback />}>
            <Routes>
              {/* Vitrine Pública */}
              <Route element={<MainLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/produtos" element={<ProductsCatalogPage />} />
                <Route path="/produto/:slug" element={<ProductDetailPage />} />
                <Route path="/artes" element={<ArtsCatalogPage />} />
                <Route path="/arte/:slug" element={<ArtDetailPage />} />
                <Route path="/combinar" element={<CombinatorPage />} />
                <Route path="/orcamento" element={<QuotePage />} />
                <Route path="/buscar" element={<SearchResultsPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Route>

              {/* Painel Administrativo (carregamento sob demanda) */}
              <Route path="/admin" element={<AdminGate><AdminLayout /></AdminGate>}>
                <Route index element={<AdminDashboardPage />} />
                <Route path="produtos" element={<AdminProductsPage />} />
                <Route path="artes" element={<AdminArtsPage />} />
                <Route path="banners" element={<AdminBannersPage />} />
                <Route path="categorias" element={<AdminCategoriesPage />} />
                <Route path="importar-exportar" element={<AdminImportExportPage />} />
                <Route path="configuracoes" element={<AdminSettingsPage />} />
              </Route>
            </Routes>
          </Suspense>
        </BrowserRouter>
      </QuoteProvider>
    </CatalogProvider>
  );
}

export default App;
