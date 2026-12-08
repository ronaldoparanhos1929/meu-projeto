import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Download,
  FileJson,
  FileSpreadsheet,
  FolderTree,
  Image as ImageIcon,
  Package,
  Palette,
  UploadCloud,
} from 'lucide-react';
import { useCatalog } from '../hooks/useCatalog';
import {
  downloadCatalogPublishBundle,
  downloadSingleJsonFile,
} from '../services/catalogService';

export function AdminDashboardPage() {
  const { data, hasLocalDraft, demoCounts } = useCatalog();

  const stats = [
    {
      label: 'Produtos cadastrados',
      value: data.products.length,
      sub: `${data.products.filter((p) => p.active).length} ativos`,
      icon: Package,
      to: '/admin/produtos',
    },
    {
      label: 'Artes no catálogo',
      value: data.arts.length,
      sub: `${data.arts.filter((a) => a.active).length} ativas`,
      icon: Palette,
      to: '/admin/artes',
    },
    {
      label: 'Categorias',
      value: data.categories.length,
      sub: 'Produtos e artes',
      icon: FolderTree,
      to: '/admin/categorias',
    },
    {
      label: 'Banners',
      value: data.banners.length,
      sub: `${data.banners.filter((b) => b.active).length} ativos`,
      icon: ImageIcon,
      to: '/admin/banners',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Explicação transparente sobre o funcionamento estático */}
      <div className="rounded-2xl border border-brand-200 bg-brand-50/70 p-5 text-sm text-brand-950">
        <div className="flex items-start gap-3">
          <UploadCloud className="mt-0.5 h-5 w-5 shrink-0 text-brand-700" />
          <div className="space-y-2">
            <h2 className="font-display text-base font-extrabold text-brand-900">
              Como funciona a publicação no GitHub Pages (Fase 1)
            </h2>
            <p className="text-xs leading-relaxed text-brand-900/90">
              Como o GitHub Pages hospeda apenas arquivos estáticos (sem servidor ou banco de dados), todas as edições feitas neste painel ficam salvas no <strong>rascunho local deste navegador</strong> para você testar imediatamente na vitrine.
              Para atualizar o site público para todos os clientes:
            </p>
            <ol className="list-inside list-decimal space-y-1 text-xs text-brand-900/90">
              <li>Edite seus produtos, artes, banners, categorias ou importe sua planilha Excel/CSV.</li>
              <li>Clique em <strong>&ldquo;Baixar Pacote ZIP para Publicar&rdquo;</strong> (ou baixe os JSONs individuais abaixo).</li>
              <li>Substitua os arquivos dentro da pasta <code>src/data/</code> do seu repositório no GitHub e faça commit/push.</li>
            </ol>
          </div>
        </div>
      </div>

      {hasLocalDraft && (
        <div className="flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
          <span>
            Você possui alterações em <strong>rascunho local</strong> neste navegador. Lembre-se de exportar o pacote ZIP e atualizar <code>src/data/</code> no GitHub para publicar para os clientes.
          </span>
        </div>
      )}

      {demoCounts.total > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 text-xs text-slate-600">
          Existem atualmente <strong>{demoCounts.total} itens de demonstração</strong> ({demoCounts.products} produtos, {demoCounts.arts} artes e {demoCounts.banners} banners). Você pode substituí-los aos poucos ou clicar em <strong>&ldquo;Limpar Demo&rdquo;</strong> no topo para iniciar com o catálogo limpo.
        </div>
      )}

      {/* Cards de resumo */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <Link
            key={s.label}
            to={s.to}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-brand-300 hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500">{s.label}</span>
              <s.icon className="h-5 w-5 text-brand-600" />
            </div>
            <p className="mt-2 font-display text-3xl font-extrabold text-slate-900">{s.value}</p>
            <p className="mt-1 text-xs text-slate-500">{s.sub}</p>
          </Link>
        ))}
      </div>

      {/* Exportação rápida JSON e Planilha */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h3 className="flex items-center gap-2 font-display text-base font-bold text-slate-900">
            <FileJson className="h-4 w-4 text-brand-600" />
            <span>Exportar arquivos JSON atualizados</span>
          </h3>
          <p className="text-xs text-slate-600">
            Baixe o pacote completo ou apenas o arquivo específico que você alterou para substituir em <code>src/data/</code>.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={() => void downloadCatalogPublishBundle(data)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-brand-700"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Pacote ZIP Completo</span>
            </button>
            <button
              type="button"
              onClick={() => downloadSingleJsonFile('products.json', data.products)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              products.json
            </button>
            <button
              type="button"
              onClick={() => downloadSingleJsonFile('arts.json', data.arts)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              arts.json
            </button>
            <button
              type="button"
              onClick={() => downloadSingleJsonFile('categories.json', data.categories)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              categories.json
            </button>
            <button
              type="button"
              onClick={() => downloadSingleJsonFile('banners.json', data.banners)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              banners.json
            </button>
            <button
              type="button"
              onClick={() => downloadSingleJsonFile('settings.json', data.settings)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              settings.json
            </button>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div>
            <h3 className="flex items-center gap-2 font-display text-base font-bold text-slate-900">
              <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
              <span>Cadastro em massa via Planilha</span>
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              Cadastre e atualize dezenas de canecas, produtos ou artes de uma só vez usando planilhas Excel (<code>.xlsx</code>) ou <code>.csv</code>, com prévia, validação e confirmação antes de aplicar.
            </p>
          </div>
          <Link
            to="/admin/importar-exportar"
            className="mt-4 inline-flex w-fit items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-500"
          >
            <FileSpreadsheet className="h-4 w-4" />
            <span>Abrir Importador / Exportador</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
