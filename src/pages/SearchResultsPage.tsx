import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { ArtCard } from '../components/ArtCard';
import { ProductCard } from '../components/ProductCard';
import { WhatsAppIcon } from '../components/WhatsAppIcon';
import { useCatalog } from '../hooks/useCatalog';
import { searchCatalog } from '../utils/search';
import { buildWhatsAppUrl } from '../utils/whatsapp';

export function SearchResultsPage() {
  const { data } = useCatalog();
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';

  const results = useMemo(
    () => searchCatalog(query, data.products, data.arts, data.categories),
    [data.arts, data.categories, data.products, query]
  );

  const catMap = useMemo(
    () => new Map(data.categories.map((c) => [c.id, c.name])),
    [data.categories]
  );

  const whatsCustomUrl = buildWhatsAppUrl(
    data.settings.whatsappNumber,
    `Olá! Pesquisei por "${query}" no catálogo da ${data.settings.companyName} e gostaria de saber se vocês fazem esse personalizado.`
  );

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6">
      <div className="border-b border-slate-200 pb-6">
        <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
          Busca Inteligente
        </span>
        <h1 className="mt-1 font-display text-3xl font-extrabold text-slate-900">
          Resultados para &ldquo;{query}&rdquo;
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Encontramos {results.products.length} produtos e {results.arts.length} artes relacionadas.
        </p>
      </div>

      {results.total === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <Search className="h-12 w-12 text-slate-300" />
          <h2 className="mt-3 font-display text-lg font-bold text-slate-800">
            Não encontrou exatamente o que procurava?
          </h2>
          <p className="mt-1 max-w-md text-sm text-slate-500">
            Personalizamos sob encomenda! Fale conosco pelo WhatsApp e envie sua ideia, tema ou foto.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <a
              href={whatsCustomUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-xs font-bold text-white hover:bg-emerald-500"
            >
              <WhatsAppIcon className="h-4 w-4" />
              <span>Solicitar pelo WhatsApp</span>
            </a>
            <Link
              to="/produtos"
              className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              Ver todos os produtos
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-12">
          {results.products.length > 0 && (
            <section className="space-y-4">
              <h2 className="font-display text-2xl font-extrabold text-slate-900">
                Produtos ({results.products.length})
              </h2>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {results.products.map((p) => (
                  <ProductCard key={p.id} product={p} categoryName={catMap.get(p.categoryId)} />
                ))}
              </div>
            </section>
          )}

          {results.arts.length > 0 && (
            <section className="space-y-4">
              <h2 className="font-display text-2xl font-extrabold text-slate-900">
                Artes ({results.arts.length})
              </h2>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {results.arts.map((a) => (
                  <ArtCard key={a.id} art={a} categoryName={catMap.get(a.categoryId)} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
