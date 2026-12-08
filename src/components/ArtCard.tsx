import { Link } from 'react-router-dom';
import { Layers, Sparkles } from 'lucide-react';
import { useCatalog } from '../hooks/useCatalog';
import type { Art } from '../types/catalog';
import { getCompatibleProductsForArt } from '../utils/relations';
import { SmartImage } from './SmartImage';

interface ArtCardProps {
  art: Art;
  categoryName?: string;
}

export function ArtCard({ art, categoryName }: ArtCardProps) {
  const { data } = useCatalog();
  const compatibleProducts = getCompatibleProductsForArt(art, data.products);

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md">
      <Link
        to={`/arte/${art.slug}`}
        className="relative block aspect-[4/3] w-full overflow-hidden bg-slate-50"
      >
        <SmartImage
          src={art.image}
          alt={art.name}
          className="h-full w-full"
          imgClassName="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <span className="rounded-full bg-white/95 px-2.5 py-1 font-mono text-[11px] font-bold text-slate-800 shadow-xs backdrop-blur-xs">
            {art.code}
          </span>
          {art.isFeatured && (
            <span className="inline-flex items-center gap-1 rounded-full bg-accent-pink px-2.5 py-1 text-[11px] font-bold text-white shadow-xs">
              <Sparkles className="h-3 w-3" />
              Destaque
            </span>
          )}
        </div>
        {art.isDemo && (
          <span className="absolute right-3 top-3 rounded-full bg-slate-900/75 px-2.5 py-1 text-[10px] font-semibold text-white">
            Demo
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-1 flex items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-brand-700">{art.subcategory}</span>
          {categoryName && <span className="text-slate-400">{categoryName}</span>}
        </div>

        <Link to={`/arte/${art.slug}`}>
          <h3 className="line-clamp-2 font-display text-base font-bold text-slate-900 transition-colors hover:text-brand-600">
            {art.name}
          </h3>
        </Link>

        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600">
          {art.description}
        </p>

        {art.tags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1">
            {art.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        <div className="mt-auto pt-4">
          <div className="mb-3 flex items-center gap-1.5 border-t border-slate-100 pt-3 text-xs text-slate-600">
            <Layers className="h-3.5 w-3.5 text-brand-600" />
            <span>
              Aplicável em <strong>{compatibleProducts.length}</strong>{' '}
              {compatibleProducts.length === 1 ? 'produto' : 'modelos/produtos'}
            </span>
          </div>

          <Link
            to={`/arte/${art.slug}`}
            className="inline-flex w-full items-center justify-center rounded-xl bg-brand-600 px-3 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-brand-700"
          >
            Ver modelos e combinar
          </Link>
        </div>
      </div>
    </article>
  );
}
