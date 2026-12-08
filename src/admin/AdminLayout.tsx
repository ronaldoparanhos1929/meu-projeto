import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  ArrowLeft,
  Download,
  FileSpreadsheet,
  FolderTree,
  Image as ImageIcon,
  LayoutDashboard,
  Package,
  Palette,
  RotateCcw,
  Settings,
  Trash2,
} from 'lucide-react';
import { useCatalog } from '../hooks/useCatalog';
import { downloadCatalogPublishBundle } from '../services/catalogService';

export function AdminLayout() {
  const { data, hasLocalDraft, demoCounts, clearDemoItems, resetToPublished } = useCatalog();

  const navClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-bold transition ${
      isActive
        ? 'bg-brand-600 text-white shadow-xs'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  const handleClearDemo = () => {
    if (
      window.confirm(
        `Deseja remover todos os ${demoCounts.total} itens marcados como demonstração? Essa ação afeta apenas seu rascunho local até você exportar os arquivos JSON.`
      )
    ) {
      clearDemoItems();
    }
  };

  const handleReset = () => {
    if (
      window.confirm(
        'Deseja descartar alterações locais não exportadas e voltar aos dados originais publicados no repositório?'
      )
    ) {
      resetToPublished();
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      {/* Barra superior administrativa */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Ver Vitrine</span>
            </Link>
            <div>
              <h1 className="font-display text-base font-extrabold text-slate-900">
                Administração — {data.settings.companyName}
              </h1>
              <p className="text-[11px] text-slate-500">
                Modo estático (Fase 1 • GitHub Pages): edite aqui, teste na vitrine e exporte o pacote JSON para publicar.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {demoCounts.total > 0 && (
              <button
                type="button"
                onClick={handleClearDemo}
                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-900 hover:bg-amber-100"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Limpar Demo ({demoCounts.total})</span>
              </button>
            )}
            {hasLocalDraft && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Restaurar Publicado</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => void downloadCatalogPublishBundle(data)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-emerald-500"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Baixar Pacote ZIP para Publicar</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-12">
        {/* Menu lateral */}
        <aside className="lg:col-span-3">
          <nav
            aria-label="Menu administrativo"
            className="sticky top-24 space-y-1 rounded-2xl border border-slate-200 bg-white p-3 shadow-xs"
          >
            <NavLink to="/admin" end className={navClass}>
              <LayoutDashboard className="h-4 w-4" />
              <span>Visão Geral &amp; Publicação</span>
            </NavLink>
            <NavLink to="/admin/produtos" className={navClass}>
              <Package className="h-4 w-4" />
              <span>Produtos ({data.products.length})</span>
            </NavLink>
            <NavLink to="/admin/artes" className={navClass}>
              <Palette className="h-4 w-4" />
              <span>Artes ({data.arts.length})</span>
            </NavLink>
            <NavLink to="/admin/banners" className={navClass}>
              <ImageIcon className="h-4 w-4" />
              <span>Banners ({data.banners.length})</span>
            </NavLink>
            <NavLink to="/admin/categorias" className={navClass}>
              <FolderTree className="h-4 w-4" />
              <span>Categorias ({data.categories.length})</span>
            </NavLink>
            <NavLink to="/admin/importar-exportar" className={navClass}>
              <FileSpreadsheet className="h-4 w-4" />
              <span>Importar / Exportar Planilha</span>
            </NavLink>
            <NavLink to="/admin/configuracoes" className={navClass}>
              <Settings className="h-4 w-4" />
              <span>Configurações da Loja</span>
            </NavLink>
          </nav>
        </aside>

        {/* Área de conteúdo */}
        <main className="lg:col-span-9">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
