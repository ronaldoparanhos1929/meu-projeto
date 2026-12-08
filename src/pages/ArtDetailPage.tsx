import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  Layers,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import { MugMockupPreview } from '../components/MugMockupPreview';
import { SmartImage } from '../components/SmartImage';
import { WhatsAppIcon } from '../components/WhatsAppIcon';
import { useCatalog } from '../hooks/useCatalog';
import { useQuote } from '../hooks/useQuote';
import { getProductPricing } from '../utils/pricing';
import { getCompatibleProductsForArt } from '../utils/relations';
import {
  buildArtOnlyQuoteMessage,
  buildProductQuoteMessage,
  buildWhatsAppUrl,
} from '../utils/whatsapp';

export function ArtDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data } = useCatalog();
  const { addItem } = useQuote();

  const art = useMemo(
    () => data.arts.find((a) => a.slug === slug || a.id === slug || a.code === slug),
    [data.arts, slug]
  );

  const compatibleProducts = useMemo(
    () => (art ? getCompatibleProductsForArt(art, data.products) : []),
    [art, data.products]
  );

  const [selectedProductId, setSelectedProductId] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState('');
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    if (compatibleProducts.length > 0) {
      const first = compatibleProducts[0];
      setSelectedProductId(first.id);
      setSelectedColor(first.colors[0]?.name || '');
      setQuantity(Math.max(1, first.minQuantity ?? 1));
    } else {
      setSelectedProductId('');
    }
  }, [compatibleProducts]);

  const selectedProduct = useMemo(
    () => compatibleProducts.find((p) => p.id === selectedProductId) ?? null,
    [compatibleProducts, selectedProductId]
  );

  const categoryName = useMemo(
    () => data.categories.find((c) => c.id === art?.categoryId)?.name || 'Artes',
    [art?.categoryId, data.categories]
  );

  if (!art) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-extrabold text-slate-900">
          Arte não encontrada
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          A arte procurada pode ter sido movida ou desativada.
        </p>
        <Link
          to="/artes"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-sm font-bold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Voltar para galeria de artes</span>
        </Link>
      </div>
    );
  }

  const handleSelectProduct = (prodId: string) => {
    setSelectedProductId(prodId);
    const prod = compatibleProducts.find((p) => p.id === prodId);
    if (prod) {
      setSelectedColor(prod.colors[0]?.name || '');
      setQuantity(Math.max(1, prod.minQuantity ?? 1));
    }
  };

  const selectedColorHex = selectedProduct?.colors.find((c) => c.name === selectedColor)?.hex;
  const pricing = selectedProduct ? getProductPricing(selectedProduct, quantity) : null;

  const whatsUrl = selectedProduct
    ? buildWhatsAppUrl(
        data.settings.whatsappNumber,
        buildProductQuoteMessage({
          companyName: data.settings.companyName,
          product: selectedProduct,
          art,
          quantity,
          selectedColor,
          notes,
        })
      )
    : buildWhatsAppUrl(
        data.settings.whatsappNumber,
        buildArtOnlyQuoteMessage(art, data.settings.companyName)
      );

  const handleAddToQuote = () => {
    if (!selectedProduct) return;
    addItem({
      productId: selectedProduct.id,
      artId: art.id,
      selectedColor,
      quantity,
      notes,
    });
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 2500);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6">
      <nav aria-label="Navegação estrutural" className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
        <Link to="/" className="hover:text-brand-700">
          Início
        </Link>
        <span>/</span>
        <Link to="/artes" className="hover:text-brand-700">
          Catálogo de Artes
        </Link>
        <span>/</span>
        <span className="font-semibold text-slate-800">{art.name}</span>
      </nav>

      {/* Opção B & C — Detalhes da Arte + Simulação + Modelos Compatíveis */}
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Coluna Esquerda: Arte e Mockup */}
        <div className="space-y-5 lg:col-span-6">
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
            <SmartImage
              src={art.image}
              alt={art.name}
              eager
              className="aspect-[4/3] w-full bg-slate-50"
              imgClassName="h-full w-full object-contain p-2"
            />
          </div>

          {selectedProduct && (
            <MugMockupPreview
              product={selectedProduct}
              art={art}
              selectedColorHex={selectedColorHex}
            />
          )}
        </div>

        {/* Coluna Direita: Escolha do Produto / Modelo de Caneca */}
        <div className="space-y-6 lg:col-span-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-full bg-pink-50 px-3 py-1 font-bold text-accent-pink">
                {categoryName}
              </span>
              <span className="rounded-full bg-brand-50 px-3 py-1 font-bold text-brand-700">
                {art.subcategory}
              </span>
              <span className="font-mono text-slate-400">Cód.: {art.code}</span>
            </div>
            <h1 className="font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
              {art.name}
            </h1>
            <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
              {art.description}
            </p>
            {art.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {art.tags.map((t) => (
                  <span
                    key={t}
                    className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600"
                  >
                    #{t}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Lista de Modelos de Canecas e Produtos Compatíveis */}
          <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 font-display text-base font-bold text-slate-900">
                <Layers className="h-4 w-4 text-brand-600" />
                <span>Escolha em qual produto aplicar esta arte</span>
              </h2>
              <span className="text-xs font-semibold text-slate-500">
                {compatibleProducts.length} opções
              </span>
            </div>

            {compatibleProducts.length === 0 ? (
              <p className="rounded-xl bg-slate-50 p-4 text-xs text-slate-600">
                Nenhum produto vinculado ainda. Clique abaixo para consultar pelo WhatsApp em quais itens podemos produzir esta arte!
              </p>
            ) : (
              <div className="grid max-h-80 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2">
                {compatibleProducts.map((prod) => {
                  const prodPricing = getProductPricing(prod);
                  const active = selectedProduct?.id === prod.id;
                  return (
                    <button
                      key={prod.id}
                      type="button"
                      onClick={() => handleSelectProduct(prod.id)}
                      className={`flex items-center gap-3 rounded-xl border p-2.5 text-left transition ${
                        active
                          ? 'border-brand-600 bg-brand-50/70 ring-1 ring-brand-500'
                          : 'border-slate-200 bg-white hover:border-brand-300'
                      }`}
                    >
                      <SmartImage
                        src={prod.image}
                        alt={prod.name}
                        className="h-12 w-12 shrink-0 rounded-lg bg-slate-50"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-bold text-slate-900">{prod.name}</p>
                        <p className="truncate text-[11px] text-slate-500">{prod.subcategory}</p>
                        <p className="mt-0.5 text-xs font-extrabold text-brand-700">
                          {prodPricing.formattedCurrent}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Configuração da combinação selecionada */}
          {selectedProduct && (
            <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <p className="text-xs font-semibold text-slate-500">Combinação selecionada</p>
                  <p className="font-display text-base font-bold text-slate-900">
                    {selectedProduct.name} + {art.name}
                  </p>
                </div>
                <div className="text-right">
                  {pricing?.hasPromo && pricing.formattedOriginal && (
                    <span className="block text-xs text-slate-400 line-through">
                      {pricing.formattedOriginal}
                    </span>
                  )}
                  <span className="font-display text-lg font-extrabold text-brand-700">
                    {pricing?.formattedCurrent}
                  </span>
                </div>
              </div>

              {selectedProduct.colors.length > 0 && (
                <div>
                  <p className="mb-1.5 text-xs font-bold text-slate-600">
                    Cor do produto: {selectedColor}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {selectedProduct.colors.map((c) => (
                      <button
                        key={c.name}
                        type="button"
                        onClick={() => setSelectedColor(c.name)}
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
                          selectedColor === c.name
                            ? 'border-brand-600 bg-brand-50 text-brand-800'
                            : 'border-slate-200 bg-white text-slate-700'
                        }`}
                      >
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-slate-300"
                          style={{ backgroundColor: c.hex }}
                        />
                        <span>{c.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-12">
                <div className="sm:col-span-5">
                  <label className="mb-1 block text-xs font-bold text-slate-600">Quantidade</label>
                  <div className="inline-flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-1">
                    <button
                      type="button"
                      onClick={() =>
                        setQuantity((q) => Math.max(selectedProduct.minQuantity ?? 1, q - 1))
                      }
                      aria-label="Diminuir quantidade"
                      className="rounded-lg p-2 text-slate-600 hover:bg-white"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="text-sm font-bold text-slate-900">{quantity}</span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => q + 1)}
                      aria-label="Aumentar quantidade"
                      className="rounded-lg p-2 text-slate-600 hover:bg-white"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <div className="sm:col-span-7">
                  <label
                    htmlFor="art-notes"
                    className="mb-1 block text-xs font-bold text-slate-600"
                  >
                    Nome ou observação (opcional)
                  </label>
                  <input
                    id="art-notes"
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Ex.: Colocar o nome Ana Paula"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm focus:border-brand-500 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Botões finais */}
          <div className="flex flex-col gap-3 sm:flex-row">
            <a
              href={whatsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-6 py-4 text-sm font-bold text-white shadow-md transition hover:bg-emerald-500"
            >
              <WhatsAppIcon className="h-5 w-5" />
              <span>Solicitar Orçamento no WhatsApp</span>
            </a>

            {selectedProduct && (
              <button
                type="button"
                onClick={handleAddToQuote}
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-brand-200 bg-brand-50 px-5 py-4 text-sm font-bold text-brand-800 transition hover:bg-brand-100"
              >
                {addedFeedback ? (
                  <>
                    <Check className="h-5 w-5 text-emerald-600" />
                    <span>Adicionado!</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-5 w-5" />
                    <span>Adicionar à Lista</span>
                  </>
                )}
              </button>
            )}
          </div>

          <div className="rounded-2xl bg-slate-100 p-4 text-xs leading-relaxed text-slate-600">
            <span className="inline-flex items-center gap-1.5 font-bold text-slate-800">
              <Sparkles className="h-3.5 w-3.5 text-accent-pink" />
              Dica Paranhos Personalizados:
            </span>{' '}
            Quer ajustar cores, colocar uma foto ou alterar uma frase desta arte? Envie o código{' '}
            <strong>{art.code}</strong> pelo WhatsApp que personalizamos para você!
          </div>
        </div>
      </div>
    </div>
  );
}
