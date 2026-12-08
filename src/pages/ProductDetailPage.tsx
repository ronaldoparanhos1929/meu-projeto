import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Minus,
  Palette,
  Plus,
  ShoppingBag,
  Sparkles,
  Tag,
} from 'lucide-react';
import { MugMockupPreview } from '../components/MugMockupPreview';
import { ProductCard } from '../components/ProductCard';
import { SmartImage } from '../components/SmartImage';
import { WhatsAppIcon } from '../components/WhatsAppIcon';
import { useCatalog } from '../hooks/useCatalog';
import { useQuote } from '../hooks/useQuote';
import { formatBRL, getAvailabilityLabel, getProductPricing } from '../utils/pricing';
import { resolveAssetUrl } from '../utils/assets';
import { getCompatibleArtsForProduct, getRelatedProducts } from '../utils/relations';
import { normalizeText } from '../utils/search';
import { buildProductQuoteMessage, buildWhatsAppUrl } from '../utils/whatsapp';

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data } = useCatalog();
  const { addItem } = useQuote();

  const product = useMemo(
    () => data.products.find((p) => p.slug === slug || p.id === slug || p.code === slug),
    [data.products, slug]
  );

  const [activeImage, setActiveImage] = useState('');
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [quantity, setQuantity] = useState(1);
  const [selectedArtId, setSelectedArtId] = useState<string>('');
  const [artQuery, setArtQuery] = useState('');
  const [notes, setNotes] = useState('');
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    if (!product) return;
    setActiveImage(product.image);
    setSelectedColor(product.colors[0]?.name || '');
    setQuantity(Math.max(1, product.minQuantity ?? 1));
    setSelectedArtId('');
    setNotes('');
  }, [product]);

  const compatibleArts = useMemo(
    () => (product ? getCompatibleArtsForProduct(product, data.arts) : []),
    [data.arts, product]
  );

  const filteredArts = useMemo(() => {
    const normQ = normalizeText(artQuery);
    if (!normQ) return compatibleArts;
    return compatibleArts.filter((art) =>
      normalizeText([art.name, art.code, art.subcategory, ...art.tags].join(' ')).includes(normQ)
    );
  }, [artQuery, compatibleArts]);

  const selectedArt = useMemo(
    () => compatibleArts.find((a) => a.id === selectedArtId) ?? null,
    [compatibleArts, selectedArtId]
  );

  const relatedProducts = useMemo(
    () => (product ? getRelatedProducts(product, data.products, 4) : []),
    [data.products, product]
  );

  const catNameMap = useMemo(
    () => new Map(data.categories.map((c) => [c.id, c.name])),
    [data.categories]
  );

  if (!product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-extrabold text-slate-900">
          Produto não encontrado
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          O produto procurado pode ter sido removido ou alterado.
        </p>
        <Link
          to="/produtos"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-sm font-bold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Voltar ao catálogo</span>
        </Link>
      </div>
    );
  }

  const gallery = Array.from(new Set([product.image, ...(product.gallery || [])].filter(Boolean)));
  const pricing = getProductPricing(product, quantity);
  const availability = getAvailabilityLabel(product.availability);
  const selectedColorHex = product.colors.find((c) => c.name === selectedColor)?.hex;

  const whatsUrl = buildWhatsAppUrl(
    data.settings.whatsappNumber,
    buildProductQuoteMessage({
      companyName: data.settings.companyName,
      product,
      art: selectedArt,
      quantity,
      selectedColor,
      notes,
    })
  );

  const handleAddToQuote = () => {
    addItem({
      productId: product.id,
      artId: selectedArt?.id,
      selectedColor,
      quantity,
      notes,
    });
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 2500);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-14 px-4 py-8 sm:px-6">
      {/* Breadcrumb */}
      <nav aria-label="Navegação estrutural" className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
        <Link to="/" className="hover:text-brand-700">
          Início
        </Link>
        <span>/</span>
        <Link to="/produtos" className="hover:text-brand-700">
          Produtos
        </Link>
        <span>/</span>
        <span className="font-semibold text-slate-800">{product.name}</span>
      </nav>

      {/* Bloco Principal: Galeria + Informações */}
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Galeria de Imagens */}
        <div className="space-y-4 lg:col-span-6">
          <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
            <SmartImage
              src={activeImage || product.image}
              alt={product.name}
              eager
              className="aspect-[4/3] w-full bg-slate-50"
              imgClassName="h-full w-full object-contain p-2"
            />
            <div className="absolute left-4 top-4 flex flex-wrap gap-2">
              {pricing.hasPromo && pricing.discountPercent != null && (
                <span className="inline-flex items-center gap-1 rounded-full bg-accent-pink px-3 py-1 text-xs font-bold text-white">
                  <Tag className="h-3.5 w-3.5" />-{pricing.discountPercent}% OFF
                </span>
              )}
              {product.isDemo && (
                <span className="rounded-full bg-slate-900/75 px-3 py-1 text-xs font-semibold text-white">
                  Modelo de Demonstração
                </span>
              )}
            </div>
          </div>

          {gallery.length > 1 && (
            <div className="flex flex-wrap gap-3">
              {gallery.map((imgUrl, i) => (
                <button
                  key={`${imgUrl}-${i}`}
                  type="button"
                  onClick={() => setActiveImage(imgUrl)}
                  aria-label={`Ver imagem ${i + 1} de ${product.name}`}
                  className={`h-20 w-20 overflow-hidden rounded-xl border-2 bg-white transition ${
                    (activeImage || product.image) === imgUrl
                      ? 'border-brand-600 shadow-sm'
                      : 'border-slate-200 opacity-75 hover:opacity-100'
                  }`}
                >
                  <SmartImage src={imgUrl} alt={`${product.name} miniatura ${i + 1}`} className="h-full w-full" />
                </button>
              ))}
            </div>
          )}

          {/* Prévia ilustrativa caso o cliente selecione uma arte aqui */}
          {selectedArt && (
            <MugMockupPreview
              product={product}
              art={selectedArt}
              selectedColorHex={selectedColorHex}
            />
          )}
        </div>

        {/* Detalhes e Ações */}
        <div className="space-y-6 lg:col-span-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-full bg-brand-50 px-3 py-1 font-bold text-brand-700">
                {catNameMap.get(product.categoryId) || 'Personalizados'}
              </span>
              {product.subcategory && (
                <span className="rounded-full bg-slate-100 px-3 py-1 font-semibold text-slate-700">
                  {product.subcategory}
                </span>
              )}
              <span className="font-mono text-slate-400">Cód.: {product.code}</span>
            </div>

            <h1 className="font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
              {product.name}
            </h1>

            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                availability.tone === 'emerald'
                  ? 'bg-emerald-50 text-emerald-700'
                  : availability.tone === 'amber'
                    ? 'bg-amber-50 text-amber-800'
                    : 'bg-slate-200 text-slate-700'
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {availability.label}
            </span>
          </div>

          <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
            {product.description}
          </p>

          {/* Bloco de Preço */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            {pricing.hasPrice ? (
              <div className="space-y-1">
                {pricing.hasPromo && pricing.formattedOriginal && (
                  <p className="text-sm text-slate-400 line-through">
                    De {pricing.formattedOriginal}
                  </p>
                )}
                <div className="flex flex-wrap items-baseline gap-3">
                  <span className="font-display text-3xl font-extrabold text-brand-700">
                    {pricing.formattedCurrent}
                  </span>
                  {pricing.discountPercent != null && (
                    <span className="rounded-full bg-pink-50 px-2.5 py-0.5 text-xs font-bold text-accent-pink">
                      Economia de {pricing.discountPercent}%
                    </span>
                  )}
                </div>
                {product.promoText && pricing.hasPromo && (
                  <p className="text-xs font-semibold text-accent-pink">{product.promoText}</p>
                )}
                {pricing.formattedTotal && quantity > 1 && (
                  <p className="pt-1 text-xs font-semibold text-slate-600">
                    Total estimado para {quantity} un.:{' '}
                    <strong className="text-slate-900">{pricing.formattedTotal}</strong>
                  </p>
                )}
              </div>
            ) : (
              <div>
                <p className="font-display text-xl font-extrabold text-brand-700">
                  Consulte pelo WhatsApp
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Valores personalizados conforme quantidade, acabamento e arte desejada.
                </p>
              </div>
            )}

            {/* Tabela de preços por quantidade se houver */}
            {product.priceTiers.length > 0 && (
              <div className="mt-4 border-t border-slate-100 pt-3">
                <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Preços por quantidade
                </p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {product.priceTiers.map((tier) => (
                    <div
                      key={tier.minQty}
                      className={`rounded-xl border px-3 py-2 text-xs ${
                        pricing.appliedTier?.minQty === tier.minQty
                          ? 'border-brand-500 bg-brand-50 font-bold text-brand-800'
                          : 'border-slate-200 bg-slate-50 text-slate-700'
                      }`}
                    >
                      <span className="block">A partir de {tier.minQty} un.</span>
                      <span className="text-sm font-extrabold">{formatBRL(tier.unitPrice)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Variações de Cor */}
          {product.colors.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Cor / Variação: <span className="text-slate-900">{selectedColor}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((color) => {
                  const active = selectedColor === color.name;
                  return (
                    <button
                      key={color.name}
                      type="button"
                      onClick={() => setSelectedColor(color.name)}
                      className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                        active
                          ? 'border-brand-600 bg-brand-50 text-brand-800 ring-1 ring-brand-500'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      <span
                        className="h-4 w-4 rounded-full border border-slate-300"
                        style={{ backgroundColor: color.hex }}
                      />
                      <span>{color.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantidade + Observações */}
          <div className="grid gap-4 sm:grid-cols-12">
            <div className="sm:col-span-5">
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                Quantidade
              </label>
              <div className="inline-flex w-full items-center justify-between rounded-xl border border-slate-200 bg-white p-1">
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) => Math.max(product.minQuantity ?? 1, q - 1))
                  }
                  aria-label="Diminuir quantidade"
                  className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <input
                  type="number"
                  min={product.minQuantity ?? 1}
                  value={quantity}
                  onChange={(e) =>
                    setQuantity(
                      Math.max(product.minQuantity ?? 1, Number(e.target.value) || 1)
                    )
                  }
                  aria-label="Quantidade desejada"
                  className="w-16 text-center text-sm font-bold text-slate-900 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Aumentar quantidade"
                  className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              {product.minQuantity && product.minQuantity > 1 && (
                <p className="mt-1 text-[11px] text-slate-500">
                  Mínimo: {product.minQuantity} un.
                </p>
              )}
            </div>

            <div className="sm:col-span-7">
              <label
                htmlFor="prod-notes"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600"
              >
                Personalização (opcional)
              </label>
              <input
                id="prod-notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ex.: Nome para estampar, foto, data..."
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-brand-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Resumo da arte escolhida */}
          {selectedArt && (
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-pink-200 bg-pink-50/60 p-3.5">
              <div className="flex items-center gap-3">
                <img
                  src={resolveAssetUrl(selectedArt.image)}
                  alt={selectedArt.name}
                  className="h-12 w-12 rounded-xl border border-pink-200 object-cover"
                />
                <div>
                  <p className="text-[11px] font-bold uppercase text-accent-pink">
                    Arte combinada ao pedido
                  </p>
                  <p className="text-sm font-bold text-slate-900">
                    {selectedArt.name} ({selectedArt.code})
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedArtId('')}
                className="text-xs font-semibold text-slate-500 underline hover:text-slate-800"
              >
                Remover
              </button>
            </div>
          )}

          {/* CTAs WhatsApp e Orçamento */}
          <div className="flex flex-col gap-3 sm:flex-row">
            <a
              href={whatsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-6 py-4 text-sm font-bold text-white shadow-md shadow-emerald-950/15 transition hover:bg-emerald-500"
            >
              <WhatsAppIcon className="h-5 w-5" />
              <span>
                {selectedArt
                  ? 'Pedir Produto + Arte no WhatsApp'
                  : 'Solicitar pelo WhatsApp'}
              </span>
            </a>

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
                  <span>Adicionar ao Orçamento</span>
                </>
              )}
            </button>
          </div>

          {/* Características e Especificações */}
          <div className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-2">
            {product.features.length > 0 && (
              <div>
                <h2 className="font-display text-sm font-bold text-slate-900">
                  Destaques do produto
                </h2>
                <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-slate-600">
                  {product.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div>
              <h2 className="font-display text-sm font-bold text-slate-900">
                Especificações
              </h2>
              <dl className="mt-2.5 space-y-1.5 text-xs">
                {product.specifications.capacity && (
                  <div className="flex justify-between gap-2 border-b border-slate-100 pb-1">
                    <dt className="text-slate-500">Capacidade:</dt>
                    <dd className="font-semibold text-slate-800">{product.specifications.capacity}</dd>
                  </div>
                )}
                {product.specifications.dimensions && (
                  <div className="flex justify-between gap-2 border-b border-slate-100 pb-1">
                    <dt className="text-slate-500">Dimensões:</dt>
                    <dd className="font-semibold text-slate-800">
                      {product.specifications.dimensions}
                    </dd>
                  </div>
                )}
                {product.specifications.material && (
                  <div className="flex justify-between gap-2 border-b border-slate-100 pb-1">
                    <dt className="text-slate-500">Material:</dt>
                    <dd className="font-semibold text-slate-800">
                      {product.specifications.material}
                    </dd>
                  </div>
                )}
                {product.specifications.finish && (
                  <div className="flex justify-between gap-2 border-b border-slate-100 pb-1">
                    <dt className="text-slate-500">Acabamento:</dt>
                    <dd className="font-semibold text-slate-800">
                      {product.specifications.finish}
                    </dd>
                  </div>
                )}
              </dl>
            </div>
          </div>
        </div>
      </div>

      {/* Opção A — Artes compatíveis com este produto */}
      {product.acceptsArts && compatibleArts.length > 0 && (
        <section className="space-y-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-accent-pink">
                <Sparkles className="h-3.5 w-3.5" />
                Combine com uma Arte
              </span>
              <h2 className="mt-1 font-display text-2xl font-extrabold text-slate-900">
                Artes compatíveis com {product.name}
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Clique em uma arte abaixo para visualizar a prévia ilustrativa e incluí-la diretamente no seu pedido pelo WhatsApp.
              </p>
            </div>

            <input
              type="search"
              value={artQuery}
              onChange={(e) => setArtQuery(e.target.value)}
              placeholder="Filtrar artes por tema ou nome..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm focus:border-brand-500 focus:bg-white focus:outline-none md:w-72"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {filteredArts.map((art) => {
              const isSelected = selectedArtId === art.id;
              return (
                <div
                  key={art.id}
                  className={`flex flex-col overflow-hidden rounded-2xl border transition ${
                    isSelected
                      ? 'border-accent-pink bg-pink-50/40 ring-2 ring-accent-pink/30'
                      : 'border-slate-200 bg-white hover:border-brand-300'
                  }`}
                >
                  <SmartImage src={art.image} alt={art.name} className="aspect-[4/3] w-full" />
                  <div className="flex flex-1 flex-col p-3.5">
                    <span className="text-[11px] font-bold text-brand-700">
                      {art.subcategory} • {art.code}
                    </span>
                    <h3 className="mt-0.5 line-clamp-1 font-display text-sm font-bold text-slate-900">
                      {art.name}
                    </h3>
                    <div className="mt-3 flex gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedArtId((prev) => (prev === art.id ? '' : art.id))
                        }
                        className={`flex-1 rounded-xl px-3 py-2 text-xs font-bold transition ${
                          isSelected
                            ? 'bg-accent-pink text-white'
                            : 'bg-brand-600 text-white hover:bg-brand-700'
                        }`}
                      >
                        {isSelected ? 'Selecionada' : 'Aplicar neste modelo'}
                      </button>
                      <Link
                        to={`/arte/${art.slug}`}
                        title="Ver detalhes da arte"
                        className="rounded-xl border border-slate-200 px-2.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                      >
                        <Palette className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Produtos Semelhantes */}
      {relatedProducts.length > 0 && (
        <section className="space-y-5">
          <h2 className="font-display text-2xl font-extrabold text-slate-900">
            Produtos Semelhantes
          </h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {relatedProducts.map((rel) => (
              <ProductCard
                key={rel.id}
                product={rel}
                categoryName={catNameMap.get(rel.categoryId)}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
