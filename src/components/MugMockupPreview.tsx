import { Sparkles } from 'lucide-react';
import type { Art, Product } from '../types/catalog';
import { resolveAssetUrl } from '../utils/assets';

interface MugMockupPreviewProps {
  product: Product;
  art: Art;
  selectedColorHex?: string;
}

/**
 * Prévia ilustrativa de referência combinando a arte selecionada com a silhueta do produto.
 * Não substitui fotografia real do produto pronto.
 */
export function MugMockupPreview({ product, art, selectedColorHex }: MugMockupPreviewProps) {
  const tmpl = product.mockupTemplate ?? { shape: 'mug', baseColor: '#FFFFFF' };
  const artSrc = resolveAssetUrl(art.image);
  const bodyColor = tmpl.baseColor || '#FFFFFF';
  const insideColor = selectedColorHex || tmpl.insideColor || '#F1F5F9';
  const handleColor = selectedColorHex || tmpl.handleColor || bodyColor;
  const isDarkMug = bodyColor.toLowerCase() === '#1e293b' || bodyColor.toLowerCase() === '#334155';
  const isHeart = tmpl.handleStyle === 'heart';
  const isMagic = tmpl.effect === 'magic';

  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 via-white to-brand-50/50 p-5 shadow-sm">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
          <Sparkles className="h-3.5 w-3.5 text-accent-pink" />
          Prévia ilustrativa da combinação
        </span>
        <span className="text-xs font-medium text-slate-500">
          {product.code} + {art.code}
        </span>
      </div>

      <div className="flex flex-col items-center justify-center py-3">
        {tmpl.shape === 'mug' ? (
          <div className="relative flex h-64 w-full max-w-xs items-center justify-center">
            {/* Alça da caneca */}
            <div
              className="absolute right-7 top-1/2 -translate-y-1/2 transition-colors"
              aria-hidden="true"
            >
              {isHeart ? (
                <div
                  className="h-24 w-16 rounded-r-full border-[10px]"
                  style={{
                    borderColor: handleColor === '#FFFFFF' ? '#CBD5E1' : handleColor,
                    borderLeftColor: 'transparent',
                    clipPath: 'polygon(0 0, 100% 10%, 82% 52%, 100% 90%, 0 100%)',
                  }}
                />
              ) : (
                <div
                  className="h-24 w-14 rounded-r-3xl border-[10px]"
                  style={{
                    borderColor: handleColor === '#FFFFFF' ? '#CBD5E1' : handleColor,
                    borderLeftColor: 'transparent',
                  }}
                />
              )}
            </div>

            {/* Corpo da caneca */}
            <div
              className="relative z-10 flex h-52 w-44 flex-col items-center justify-center overflow-hidden rounded-b-3xl rounded-t-xl border-2 shadow-xl transition-all"
              style={{
                backgroundColor: bodyColor,
                borderColor: isDarkMug ? '#0F172A' : '#CBD5E1',
                backgroundImage:
                  tmpl.effect === 'chrome'
                    ? 'linear-gradient(90deg, #94A3B8 0%, #F8FAFC 35%, #CBD5E1 65%, #64748B 100%)'
                    : tmpl.effect === 'pearl'
                      ? 'linear-gradient(135deg, #FFFFFF 0%, #FDF2F8 100%)'
                      : undefined,
              }}
            >
              {/* Borda/Interior superior */}
              <div
                className="absolute inset-x-0 top-0 h-5 border-b"
                style={{
                  backgroundColor: insideColor,
                  borderColor: isDarkMug ? '#334155' : '#E2E8F0',
                }}
              />

              {/* Efeito brilho/glitter */}
              {tmpl.effect === 'glitter' && (
                <div
                  className="pointer-events-none absolute inset-0 opacity-30"
                  style={{
                    backgroundImage:
                      'radial-gradient(circle, #F59E0B 1px, transparent 1px), radial-gradient(circle, #EC4899 1px, transparent 1px)',
                    backgroundSize: '18px 18px',
                    backgroundPosition: '0 0, 9px 9px',
                  }}
                />
              )}

              {/* Área aplicada da arte */}
              <div className="relative mt-3 h-32 w-32 overflow-hidden rounded-xl border border-slate-200/80 bg-white p-1 shadow-inner">
                <img
                  src={artSrc}
                  alt={`Prévia da arte ${art.name} aplicada em ${product.name}`}
                  className={`h-full w-full rounded-lg object-cover ${isMagic ? 'opacity-90' : ''}`}
                />
              </div>

              {isMagic && (
                <span className="mt-1.5 rounded-full bg-amber-400/20 px-2 py-0.5 text-[10px] font-semibold text-amber-200">
                  Revela ao aquecer
                </span>
              )}
            </div>
          </div>
        ) : (
          <div className="relative flex h-64 w-full max-w-xs flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-4">
            <div className="grid w-full grid-cols-2 items-center gap-3">
              <div className="flex flex-col items-center">
                <img
                  src={resolveAssetUrl(product.image)}
                  alt={product.name}
                  className="h-32 w-32 rounded-xl object-contain"
                />
                <span className="mt-1 text-[11px] font-medium text-slate-500">Produto base</span>
              </div>
              <div className="flex flex-col items-center">
                <img
                  src={artSrc}
                  alt={art.name}
                  className="h-32 w-32 rounded-xl border border-slate-200 object-cover shadow-sm"
                />
                <span className="mt-1 text-[11px] font-medium text-slate-500">Arte escolhida</span>
              </div>
            </div>
          </div>
        )}

        <p className="mt-3 text-center text-xs leading-relaxed text-slate-500">
          Visualização ilustrativa de referência. Antes da produção, enviamos a arte final ajustada pelo WhatsApp para sua aprovação.
        </p>
      </div>
    </div>
  );
}
