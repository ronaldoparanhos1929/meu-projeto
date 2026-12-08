import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Package, Palette, Search, X } from 'lucide-react';
import { useCatalog } from '../hooks/useCatalog';
import { resolveAssetUrl } from '../utils/assets';
import { searchCatalog } from '../utils/search';

interface GlobalSearchBarProps {
  className?: string;
  onNavigate?: () => void;
}

export function GlobalSearchBar({ className = '', onNavigate }: GlobalSearchBarProps) {
  const { data } = useCatalog();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const results = searchCatalog(query, data.products, data.arts, data.categories);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    setOpen(false);
    onNavigate?.();
    navigate(`/buscar?q=${encodeURIComponent(trimmed)}`);
  };

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <form onSubmit={handleSubmit} role="search" className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder="Buscar canecas, artes, temas, profissões..."
          aria-label="Pesquisar produtos e artes"
          className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-9 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-brand-500 focus:bg-white focus:outline-none"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Limpar busca"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </form>

      {open && query.trim().length >= 2 && (
        <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
          {results.total === 0 ? (
            <div className="p-4 text-center text-sm text-slate-500">
              Nenhum resultado para &ldquo;{query}&rdquo;. Tente outro termo ou fale conosco no WhatsApp.
            </div>
          ) : (
            <div className="max-h-96 overflow-y-auto divide-y divide-slate-100">
              {results.products.length > 0 && (
                <div className="p-2">
                  <p className="px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Produtos ({results.products.length})
                  </p>
                  {results.products.slice(0, 4).map((prod) => (
                    <Link
                      key={prod.id}
                      to={`/produto/${prod.slug}`}
                      onClick={() => {
                        setOpen(false);
                        onNavigate?.();
                      }}
                      className="flex items-center gap-3 rounded-xl p-2 transition hover:bg-brand-50"
                    >
                      <img
                        src={resolveAssetUrl(prod.image)}
                        alt={prod.name}
                        className="h-10 w-10 shrink-0 rounded-lg border border-slate-200 object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-slate-800">{prod.name}</p>
                        <p className="truncate text-xs text-slate-500">
                          {prod.subcategory} • {prod.code}
                        </p>
                      </div>
                      <Package className="h-4 w-4 shrink-0 text-brand-600" />
                    </Link>
                  ))}
                </div>
              )}

              {results.arts.length > 0 && (
                <div className="p-2">
                  <p className="px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Artes ({results.arts.length})
                  </p>
                  {results.arts.slice(0, 4).map((art) => (
                    <Link
                      key={art.id}
                      to={`/arte/${art.slug}`}
                      onClick={() => {
                        setOpen(false);
                        onNavigate?.();
                      }}
                      className="flex items-center gap-3 rounded-xl p-2 transition hover:bg-pink-50/70"
                    >
                      <img
                        src={resolveAssetUrl(art.image)}
                        alt={art.name}
                        className="h-10 w-10 shrink-0 rounded-lg border border-slate-200 object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-slate-800">{art.name}</p>
                        <p className="truncate text-xs text-slate-500">
                          {art.subcategory} • {art.code}
                        </p>
                      </div>
                      <Palette className="h-4 w-4 shrink-0 text-accent-pink" />
                    </Link>
                  ))}
                </div>
              )}

              <Link
                to={`/buscar?q=${encodeURIComponent(query.trim())}`}
                onClick={() => {
                  setOpen(false);
                  onNavigate?.();
                }}
                className="flex items-center justify-center gap-2 bg-slate-50 px-4 py-2.5 text-xs font-bold text-brand-700 hover:bg-brand-50"
              >
                <span>Ver todos os {results.total} resultados</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
