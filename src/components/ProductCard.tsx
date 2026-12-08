import { Link } from 'react-router-dom';
import { Palette, Tag } from 'lucide-react';
import { useCatalog } from '../hooks/useCatalog';
import type { Product } from '../types/catalog';
import { getAvailabilityLabel, getProductPricing } from '../utils/pricing';
import { buildProductQuoteMessage, buildWhatsAppUrl } from '../utils/whatsapp';
import { SmartImage } from './SmartImage';
import { WhatsAppIcon } from './WhatsAppIcon';

interface ProductCardProps {
  product: Product;
  categoryName?: string;
}

export function ProductCard({ product, categoryName }: ProductCardProps) {
  const { data } = useCatalog();
  const pricing = getProductPricing(product, product.minQuantity ?? 1);
  const availability = getAvailabilityLabel(product.availability);
  const whatsUrl = buildWhatsAppUrl(
    data.settings.whatsappNumber,
    buildProductQuoteMessage({
      companyName: data.settings.companyName,
      product,
      quantity: product.minQuantity ?? 1,
    })
  );

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md">
      <Link
        to={`/produto/${product.slug}`}
        className="relative block aspect-[4/3] w-full overflow-hidden bg-slate-50"
      >
        <SmartImage
          src={product.image}
          alt={product.name}
          className="h-full w-full"
          imgClassName="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />

        {/* Badges no topo esquerdo */}
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {pricing.hasPromo && pricing.discountPercent != null && (
            <span className="inline-flex items-center gap-1 rounded-full bg-accent-pink px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
              <Tag className="h-3 w-3" />-{pricing.discountPercent}%
            </span>
          )}
          {product.isNew && (
            <span className="rounded-full bg-brand-600 px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
              Novidade
            </span>
          )}
          {product.isDemo && (
            <span className="rounded-full bg-slate-900/75 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur-xs">
              Demonstração
            </span>
          )}
        </div>

        {/* Disponibilidade no topo direito */}
        <span
          className={`absolute right-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-semibold backdrop-blur-xs ${
            availability.tone === 'emerald'
              ? 'bg-emerald-50/95 text-emerald-700'
              : availability.tone === 'amber'
                ? 'bg-amber-50/95 text-amber-800'
                : 'bg-slate-200/95 text-slate-700'
          }`}
        >
          {availability.label}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-1 flex items-center justify-between gap-2 text-xs text-slate-500">
          <span className="truncate font-medium text-brand-700">
            {categoryName || product.subcategory || 'Personalizado'}
          </span>
          <span className="shrink-0 font-mono text-[11px] text-slate-400">{product.code}</span>
        </div>

        <Link to={`/produto/${product.slug}`} className="group/title">
          <h3 className="line-clamp-2 font-display text-base font-bold text-slate-900 transition-colors group-hover/title:text-brand-600">
            {product.name}
          </h3>
        </Link>

        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600">
          {product.description}
        </p>

        {/* Cores disponíveis */}
        {product.colors.length > 0 && (
          <div className="mt-3 flex items-center gap-1.5" aria-label="Cores disponíveis">
            {product.colors.slice(0, 5).map((color) => (
              <span
                key={color.name}
                title={color.name}
                className="h-4 w-4 rounded-full border border-slate-300 shadow-xs"
                style={{ backgroundColor: color.hex }}
              />
            ))}
            {product.colors.length > 5 && (
              <span className="text-[11px] font-medium text-slate-500">
                +{product.colors.length - 5}
              </span>
            )}
          </div>
        )}

        <div className="mt-auto pt-4">
          {/* Preço */}
          <div className="mb-3 border-t border-slate-100 pt-3">
            {pricing.hasPrice ? (
              <div className="flex flex-wrap items-baseline gap-2">
                {pricing.hasPromo && pricing.formattedOriginal && (
                  <span className="text-xs text-slate-400 line-through">
                    {pricing.formattedOriginal}
                  </span>
                )}
                <span className="font-display text-lg font-extrabold text-brand-700">
                  {pricing.formattedCurrent}
                </span>
                {product.promoText && pricing.hasPromo && (
                  <span className="w-full text-[11px] font-semibold text-accent-pink">
                    {product.promoText}
                  </span>
                )}
              </div>
            ) : (
              <span className="inline-block text-sm font-semibold text-brand-700">
                Consulte pelo WhatsApp
              </span>
            )}
            {product.minQuantity && product.minQuantity > 1 && (
              <p className="mt-0.5 text-[11px] text-slate-500">
                Qtd. mínima: {product.minQuantity} unidades
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Link
              to={`/produto/${product.slug}`}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700"
            >
              {product.acceptsArts && <Palette className="h-3.5 w-3.5" />}
              <span>Detalhes</span>
            </Link>
            <a
              href={whatsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-emerald-500"
            >
              <WhatsAppIcon className="h-3.5 w-3.5" />
              <span>Pedir</span>
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}
