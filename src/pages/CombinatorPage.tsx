import { useMemo, useState } from 'react';
import { Check, Minus, Plus, ShoppingBag, Sparkles } from 'lucide-react';
import { MugMockupPreview } from '../components/MugMockupPreview';
import { SmartImage } from '../components/SmartImage';
import { WhatsAppIcon } from '../components/WhatsAppIcon';
import { useCatalog } from '../hooks/useCatalog';
import { useQuote } from '../hooks/useQuote';
import { getProductPricing } from '../utils/pricing';
import { getCompatibleArtsForProduct } from '../utils/relations';
import { normalizeText } from '../utils/search';
import { buildProductQuoteMessage, buildWhatsAppUrl } from '../utils/whatsapp';

export function CombinatorPage() {
  const { data } = useCatalog();
  const { addItem } = useQuote();

  const activeProducts = useMemo(
    () => data.products.filter((p) => p.active && p.acceptsArts),
    [data.products]
  );
  const activeArts = useMemo(() => data.arts.filter((a) => a.active), [data.arts]);

  const [selectedProductId, setSelectedProductId] = useState(activeProducts[0]?.id || '');
  const [selectedArtId, setSelectedArtId] = useState(activeArts[0]?.id || '');
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState('');
  const [artSearch, setArtSearch] = useState('');
  const [onlyCompatible, setOnlyCompatible] = useState(true);
  const [added, setAdded] = useState(false);

  const selectedProduct = useMemo(
    () => activeProducts.find((p) => p.id === selectedProductId) ?? activeProducts[0] ?? null,
    [activeProducts, selectedProductId]
  );

  const compatibleSet = useMemo(() => {
    if (!selectedProduct) return new Set<string>();
    return new Set(getCompatibleArtsForProduct(selectedProduct, activeArts).map((a) => a.id));
  }, [activeArts, selectedProduct]);

  const displayedArts = useMemo(() => {
    const normQ = normalizeText(artSearch);
    return activeArts.filter((art) => {
      if (onlyCompatible && compatibleSet.size > 0 && !compatibleSet.has(art.id)) return false;
      if (normQ) {
        const hay = normalizeText([art.name, art.code, art.subcategory, ...art.tags].join(' '));
        if (!hay.includes(normQ)) return false;
      }
      return true;
    });
  }, [activeArts, artSearch, compatibleSet, onlyCompatible]);

  const selectedArt = useMemo(
    () => activeArts.find((a) => a.id === selectedArtId) ?? displayedArts[0] ?? null,
    [activeArts, displayedArts, selectedArtId]
  );

  if (!selectedProduct || !selectedArt) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-extrabold text-slate-900">
          Combinador Arte + Produto
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Cadastre ao menos um produto e uma arte ativos no painel administrativo para usar o combinador.
        </p>
      </div>
    );
  }

  const pricing = getProductPricing(selectedProduct, quantity);
  const whatsUrl = buildWhatsAppUrl(
    data.settings.whatsappNumber,
    buildProductQuoteMessage({
      companyName: data.settings.companyName,
      product: selectedProduct,
      art: selectedArt,
      quantity,
      notes,
    })
  );

  const handleAdd = () => {
    addItem({
      productId: selectedProduct.id,
      artId: selectedArt.id,
      quantity,
      notes,
    });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2200);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
      <div className="border-b border-slate-200 pb-6">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-accent-pink">
          <Sparkles className="h-3.5 w-3.5" />
          Experiência Interativa
        </span>
        <h1 className="mt-1 font-display text-3xl font-extrabold text-slate-900">
          Combinar Arte + Produto
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-slate-600">
          Experimente diferentes modelos de canecas e produtos com as artes do catálogo, visualize a prévia ilustrativa e envie seu pedido pronto no WhatsApp.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Coluna 1: Seleção de Produto */}
        <div className="space-y-4 lg:col-span-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <h2 className="font-display text-base font-bold text-slate-900">
              1. Escolha o Produto / Modelo
            </h2>
            <div className="mt-3 max-h-[420px] space-y-2 overflow-y-auto pr-1">
              {activeProducts.map((prod) => {
                const isSelected = prod.id === selectedProduct.id;
                const pPrice = getProductPricing(prod);
                return (
                  <button
                    key={prod.id}
                    type="button"
                    onClick={() => {
                      setSelectedProductId(prod.id);
                      setQuantity(Math.max(1, prod.minQuantity ?? 1));
                    }}
                    className={`flex w-full items-center gap-3 rounded-xl border p-2.5 text-left transition ${
                      isSelected
                        ? 'border-brand-600 bg-brand-50 ring-1 ring-brand-500'
                        : 'border-slate-200 hover:border-brand-300'
                    }`}
                  >
                    <SmartImage
                      src={prod.image}
                      alt={prod.name}
                      className="h-12 w-12 shrink-0 rounded-lg bg-slate-50"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold text-slate-900">{prod.name}</p>
                      <p className="truncate text-[11px] text-slate-500">
                        {prod.subcategory} • {prod.code}
                      </p>
                      <p className="text-xs font-extrabold text-brand-700">
                        {pPrice.formattedCurrent}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Coluna 2: Seleção de Arte */}
        <div className="space-y-4 lg:col-span-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-bold text-slate-900">
                2. Escolha a Arte
              </h2>
              <label className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] font-semibold text-slate-600">
                <input
                  type="checkbox"
                  checked={onlyCompatible}
                  onChange={(e) => setOnlyCompatible(e.target.checked)}
                  className="rounded border-slate-300 text-brand-600"
                />
                <span>Só recomendadas</span>
              </label>
            </div>

            <input
              type="search"
              value={artSearch}
              onChange={(e) => setArtSearch(e.target.value)}
              placeholder="Buscar arte ou tema..."
              className="mt-2.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs focus:border-brand-500 focus:bg-white focus:outline-none"
            />

            <div className="mt-3 grid max-h-[370px] grid-cols-2 gap-2.5 overflow-y-auto pr-1">
              {displayedArts.map((art) => {
                const isSelected = art.id === selectedArt.id;
                return (
                  <button
                    key={art.id}
                    type="button"
                    onClick={() => setSelectedArtId(art.id)}
                    className={`flex flex-col overflow-hidden rounded-xl border text-left transition ${
                      isSelected
                        ? 'border-accent-pink bg-pink-50/50 ring-2 ring-accent-pink/30'
                        : 'border-slate-200 hover:border-brand-300'
                    }`}
                  >
                    <SmartImage src={art.image} alt={art.name} className="aspect-[4/3] w-full" />
                    <div className="p-2">
                      <p className="truncate text-[10px] font-bold text-brand-700">{art.code}</p>
                      <p className="line-clamp-1 text-xs font-bold text-slate-900">{art.name}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Coluna 3: Prévia e Envio */}
        <div className="space-y-4 lg:col-span-4">
          <MugMockupPreview product={selectedProduct} art={selectedArt} />

          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-baseline justify-between gap-2">
              <div>
                <p className="text-xs text-slate-500">Valor unitário</p>
                <p className="font-display text-xl font-extrabold text-brand-700">
                  {pricing.formattedCurrent}
                </p>
              </div>
              <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50 p-1">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Diminuir"
                  className="p-1.5 text-slate-600"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-8 text-center text-sm font-bold">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Aumentar"
                  className="p-1.5 text-slate-600"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Nome ou detalhe para personalizar (opcional)"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm focus:border-brand-500 focus:bg-white focus:outline-none"
            />

            <a
              href={whatsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-emerald-500"
            >
              <WhatsAppIcon className="h-5 w-5" />
              <span>Enviar Combinação no WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={handleAdd}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-brand-200 bg-brand-50 px-5 py-3 text-xs font-bold text-brand-800 hover:bg-brand-100"
            >
              {added ? (
                <>
                  <Check className="h-4 w-4 text-emerald-600" />
                  <span>Adicionado à Lista de Orçamento!</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="h-4 w-4" />
                  <span>Adicionar à Lista de Orçamento</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
