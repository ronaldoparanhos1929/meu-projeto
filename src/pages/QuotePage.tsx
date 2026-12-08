import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { SmartImage } from '../components/SmartImage';
import { WhatsAppIcon } from '../components/WhatsAppIcon';
import { useCatalog } from '../hooks/useCatalog';
import { useQuote } from '../hooks/useQuote';
import { formatBRL, getProductPricing } from '../utils/pricing';
import { buildQuoteCartMessage, buildWhatsAppUrl } from '../utils/whatsapp';

export function QuotePage() {
  const { data } = useCatalog();
  const { items, updateQuantity, removeItem, clearItems } = useQuote();
  const [customerNotes, setCustomerNotes] = useState('');

  const productsMap = useMemo(
    () => new Map(data.products.map((p) => [p.id, p])),
    [data.products]
  );
  const artsMap = useMemo(() => new Map(data.arts.map((a) => [a.id, a])), [data.arts]);

  const validItems = useMemo(
    () => items.filter((item) => productsMap.has(item.productId)),
    [items, productsMap]
  );

  const estimatedSubtotal = useMemo(() => {
    let total = 0;
    let hasConsultItem = false;
    for (const item of validItems) {
      const prod = productsMap.get(item.productId);
      if (!prod) continue;
      const pricing = getProductPricing(prod, item.quantity);
      if (pricing.totalEstimated != null) {
        total += pricing.totalEstimated;
      } else {
        hasConsultItem = true;
      }
    }
    return { total, hasConsultItem };
  }, [productsMap, validItems]);

  const whatsUrl = buildWhatsAppUrl(
    data.settings.whatsappNumber,
    buildQuoteCartMessage(
      validItems,
      productsMap,
      artsMap,
      data.settings.companyName,
      customerNotes
    )
  );

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
            Atendimento WhatsApp
          </span>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-slate-900">
            Lista de Orçamento
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Revise os produtos e artes escolhidos e envie tudo em uma única mensagem para nosso WhatsApp.
          </p>
        </div>

        {validItems.length > 0 && (
          <button
            type="button"
            onClick={clearItems}
            className="text-xs font-semibold text-slate-500 underline hover:text-rose-600"
          >
            Limpar lista
          </button>
        )}
      </div>

      {validItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <ShoppingBag className="h-12 w-12 text-slate-300" />
          <h2 className="mt-3 font-display text-lg font-bold text-slate-800">
            Sua lista de orçamento está vazia
          </h2>
          <p className="mt-1 max-w-md text-sm text-slate-500">
            Explore nosso catálogo de canecas, produtos e artes para montar seu pedido personalizado.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/produtos"
              className="rounded-xl bg-brand-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-brand-700"
            >
              Explorar Produtos
            </Link>
            <Link
              to="/combinar"
              className="rounded-xl border border-brand-200 bg-brand-50 px-5 py-2.5 text-xs font-bold text-brand-800 hover:bg-brand-100"
            >
              Combinar Arte + Produto
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            {validItems.map((item) => {
              const product = productsMap.get(item.productId)!;
              const art = item.artId ? artsMap.get(item.artId) : undefined;
              const pricing = getProductPricing(product, item.quantity);

              return (
                <div
                  key={item.id}
                  className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center"
                >
                  <SmartImage
                    src={product.image}
                    alt={product.name}
                    className="h-20 w-20 shrink-0 rounded-xl bg-slate-50"
                  />

                  <div className="min-w-0 flex-1 space-y-1">
                    <Link
                      to={`/produto/${product.slug}`}
                      className="font-display text-sm font-bold text-slate-900 hover:text-brand-700"
                    >
                      {product.name}
                    </Link>
                    <p className="text-xs text-slate-500">
                      Cód. {product.code}
                      {item.selectedColor ? ` • Cor: ${item.selectedColor}` : ''}
                    </p>
                    {art && (
                      <p className="text-xs font-semibold text-accent-pink">
                        Arte: {art.name} ({art.code})
                      </p>
                    )}
                    {item.notes && (
                      <p className="text-xs text-slate-600">Obs.: {item.notes}</p>
                    )}
                    <p className="text-sm font-extrabold text-brand-700">
                      {pricing.formattedCurrent}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
                    <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50 p-0.5">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        aria-label="Diminuir quantidade"
                        className="p-1.5 text-slate-600 hover:text-slate-900"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-8 text-center text-xs font-bold">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        aria-label="Aumentar quantidade"
                        className="p-1.5 text-slate-600 hover:text-slate-900"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      aria-label={`Remover ${product.name}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Remover</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="lg:col-span-5">
            <div className="sticky top-28 space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="font-display text-lg font-bold text-slate-900">
                Resumo do Orçamento
              </h2>

              <div className="space-y-2 border-y border-slate-100 py-4 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Itens na lista:</span>
                  <strong className="text-slate-900">{validItems.length}</strong>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Total estimado:</span>
                  <strong className="text-brand-700">
                    {estimatedSubtotal.total > 0
                      ? `${formatBRL(estimatedSubtotal.total)}${
                          estimatedSubtotal.hasConsultItem ? ' + itens sob consulta' : ''
                        }`
                      : 'Sob consulta no WhatsApp'}
                  </strong>
                </div>
              </div>

              <div>
                <label
                  htmlFor="quote-notes"
                  className="mb-1.5 block text-xs font-bold text-slate-700"
                >
                  Observações gerais (prazo desejado, nomes, fotos)
                </label>
                <textarea
                  id="quote-notes"
                  rows={3}
                  value={customerNotes}
                  onChange={(e) => setCustomerNotes(e.target.value)}
                  placeholder="Ex.: Preciso para dia 20, gostaria de confirmar prazo e frete..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm focus:border-brand-500 focus:bg-white focus:outline-none"
                />
              </div>

              <a
                href={whatsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-4 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-500"
              >
                <WhatsAppIcon className="h-5 w-5" />
                <span>Enviar Orçamento pelo WhatsApp</span>
              </a>

              <Link
                to="/produtos"
                className="inline-flex w-full items-center justify-center gap-1.5 text-xs font-bold text-brand-700 hover:underline"
              >
                <span>Adicionar mais produtos</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
