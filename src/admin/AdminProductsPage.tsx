import { useMemo, useState } from 'react';
import { Edit3, Eye, EyeOff, Plus, Search, Star, Tag, Trash2, X } from 'lucide-react';
import { SmartImage } from '../components/SmartImage';
import { useCatalog } from '../hooks/useCatalog';
import type { AvailabilityStatus, PriceTier, Product } from '../types/catalog';
import { calculateDiscountPercent, getProductPricing } from '../utils/pricing';
import { slugify } from '../utils/relations';
import { normalizeText } from '../utils/search';
import { ImageFieldEditor } from './ImageFieldEditor';

function emptyProduct(defaultCategoryId: string): Product {
  return {
    id: `prod-${Date.now().toString(36)}`,
    code: '',
    slug: '',
    name: '',
    categoryId: defaultCategoryId,
    subcategory: '',
    segment: 'sublimacao',
    description: '',
    features: [],
    specifications: {},
    colors: [],
    price: null,
    promoPrice: null,
    isPromoActive: false,
    promoText: '',
    minQuantity: 1,
    priceTiers: [],
    availability: 'disponivel',
    image: '',
    gallery: [],
    acceptsArts: true,
    compatibleArtIds: [],
    relatedProductIds: [],
    tags: [],
    isFeatured: false,
    isBestseller: false,
    isNew: true,
    active: true,
    mockupTemplate: { shape: 'mug', baseColor: '#FFFFFF' },
    isDemo: false,
  };
}

export function AdminProductsPage() {
  const { data, updateProducts } = useCatalog();
  const productCategories = useMemo(
    () => data.categories.filter((c) => c.kind === 'product').sort((a, b) => a.order - b.order),
    [data.categories]
  );

  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Product | null>(null);
  const [extraImagesText, setExtraImagesText] = useState('');
  const [featuresText, setFeaturesText] = useState('');
  const [tagsText, setTagsText] = useState('');
  const [colorsText, setColorsText] = useState('');
  const [formError, setFormError] = useState('');

  const catNameMap = useMemo(
    () => new Map(productCategories.map((c) => [c.id, c.name])),
    [productCategories]
  );

  const filtered = useMemo(() => {
    const q = normalizeText(search);
    if (!q) return data.products;
    return data.products.filter((p) =>
      normalizeText([p.name, p.code, p.subcategory, ...p.tags].join(' ')).includes(q)
    );
  }, [data.products, search]);

  const openNew = () => {
    const p = emptyProduct(productCategories[0]?.id || 'cat-canecas');
    setEditing(p);
    setExtraImagesText('');
    setFeaturesText('');
    setTagsText('');
    setColorsText('');
    setFormError('');
  };

  const openEdit = (p: Product) => {
    setEditing({ ...p, specifications: { ...p.specifications }, priceTiers: [...(p.priceTiers || [])] });
    setExtraImagesText(p.gallery.filter((g) => g !== p.image).join('\n'));
    setFeaturesText((p.features || []).join('\n'));
    setTagsText((p.tags || []).join(', '));
    setColorsText((p.colors || []).map((c) => `${c.name}:${c.hex}`).join(', '));
    setFormError('');
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (!editing.code.trim() || !editing.name.trim()) {
      setFormError('Código e Nome do produto são obrigatórios.');
      return;
    }

    const codeUpper = editing.code.trim().toUpperCase();
    const duplicate = data.products.find(
      (p) => p.code.trim().toUpperCase() === codeUpper && p.id !== editing.id
    );
    if (duplicate) {
      setFormError(`Já existe outro produto cadastrado com o código ${codeUpper}.`);
      return;
    }

    const extraImgs = extraImagesText
      .split(/[\n,]/)
      .map((s) => s.trim())
      .filter(Boolean);
    const gallery = Array.from(new Set([editing.image.trim(), ...extraImgs].filter(Boolean)));

    const parsedColors = colorsText
      .split(',')
      .map((entry) => entry.trim())
      .filter(Boolean)
      .map((entry) => {
        const [cName, cHex] = entry.split(':').map((s) => s.trim());
        return { name: cName, hex: cHex || '#0E5A6F' };
      });

    const cat = productCategories.find((c) => c.id === editing.categoryId);

    const saved: Product = {
      ...editing,
      code: codeUpper,
      name: editing.name.trim(),
      slug: editing.slug.trim() || slugify(`${editing.name}-${codeUpper}`),
      segment: cat?.segment || editing.segment || 'sublimacao',
      image: editing.image.trim() || 'images/demo/prod-caneca-branca.svg',
      gallery: gallery.length > 0 ? gallery : ['images/demo/prod-caneca-branca.svg'],
      features: featuresText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      tags: tagsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      colors: parsedColors,
      isDemo: false,
      updatedAt: new Date().toISOString(),
    };

    updateProducts((prev) => {
      const exists = prev.some((p) => p.id === saved.id);
      return exists ? prev.map((p) => (p.id === saved.id ? saved : p)) : [saved, ...prev];
    });
    setEditing(null);
  };

  const handleDelete = (product: Product) => {
    if (!window.confirm(`Excluir o produto "${product.name}" (${product.code})?`)) return;
    updateProducts((prev) => prev.filter((p) => p.id !== product.id));
  };

  const toggleFlag = (id: string, key: 'active' | 'isFeatured' | 'isPromoActive') => {
    updateProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, [key]: !p[key] } : p))
    );
  };

  const addTierRow = () => {
    if (!editing) return;
    const nextTier: PriceTier = { minQty: 10, unitPrice: editing.price || 0 };
    setEditing({ ...editing, priceTiers: [...editing.priceTiers, nextTier] });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div>
          <h2 className="font-display text-xl font-extrabold text-slate-900">
            Gerenciar Produtos
          </h2>
          <p className="text-xs text-slate-500">
            Cadastre, edite preços/promoções, organize categorias e adicione fotos.
          </p>
        </div>

        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-brand-700"
        >
          <Plus className="h-4 w-4" />
          <span>Novo Produto</span>
        </button>
      </div>

      {/* Busca */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar produto por nome, código ou subcategoria..."
          className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm focus:border-brand-500 focus:outline-none"
        />
      </div>

      {/* Lista de produtos */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Produto</th>
                <th className="px-4 py-3">Categoria</th>
                <th className="px-4 py-3">Preço / Promo</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((p) => {
                const pricing = getProductPricing(p);
                return (
                  <tr key={p.id} className="hover:bg-slate-50/80">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <SmartImage
                          src={p.image}
                          alt={p.name}
                          className="h-11 w-11 shrink-0 rounded-lg border border-slate-200 bg-slate-50"
                        />
                        <div>
                          <p className="font-bold text-slate-900">{p.name}</p>
                          <p className="font-mono text-[11px] text-slate-500">
                            {p.code} {p.isDemo ? '• DEMO' : ''}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      <span className="block font-semibold">
                        {catNameMap.get(p.categoryId) || p.categoryId}
                      </span>
                      <span className="text-[11px] text-slate-400">{p.subcategory}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-bold text-slate-800">{pricing.formattedCurrent}</span>
                      {pricing.hasPromo && pricing.discountPercent != null && (
                        <span className="ml-1.5 rounded bg-pink-50 px-1.5 py-0.5 text-[10px] font-bold text-accent-pink">
                          -{pricing.discountPercent}%
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => toggleFlag(p.id, 'active')}
                          title="Ativar/Desativar"
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                            p.active
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-slate-200 text-slate-600'
                          }`}
                        >
                          {p.active ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                          <span>{p.active ? 'Ativo' : 'Oculto'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleFlag(p.id, 'isFeatured')}
                          title="Marcar como destaque"
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-bold ${
                            p.isFeatured
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          <Star className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleFlag(p.id, 'isPromoActive')}
                          title="Ativar/Desativar promoção"
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-bold ${
                            p.isPromoActive
                              ? 'bg-pink-100 text-accent-pink'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          <Tag className="h-3 w-3" />
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(p)}
                          className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:border-brand-300 hover:text-brand-700"
                          title="Editar"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(p)}
                          className="rounded-lg border border-slate-200 p-1.5 text-rose-600 hover:bg-rose-50"
                          title="Excluir"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal de Edição */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs">
          <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between border-b border-slate-100 pb-4">
              <h3 className="font-display text-lg font-extrabold text-slate-900">
                {editing.code ? `Editar Produto (${editing.code})` : 'Novo Produto'}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-full p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {formError && (
              <p className="mb-4 rounded-xl bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-700">
                {formError}
              </p>
            )}

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">Código *</label>
                  <input
                    type="text"
                    required
                    value={editing.code}
                    onChange={(e) => setEditing({ ...editing, code: e.target.value })}
                    placeholder="Ex.: CN-015"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-bold text-slate-700">Nome *</label>
                  <input
                    type="text"
                    required
                    value={editing.name}
                    onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                    placeholder="Ex.: Caneca Branca Tradicional"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">Categoria</label>
                  <select
                    value={editing.categoryId}
                    onChange={(e) => setEditing({ ...editing, categoryId: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  >
                    {productCategories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Subcategoria / Modelo
                  </label>
                  <input
                    type="text"
                    value={editing.subcategory}
                    onChange={(e) => setEditing({ ...editing, subcategory: e.target.value })}
                    placeholder="Ex.: Mágica, Alça coração..."
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Disponibilidade
                  </label>
                  <select
                    value={editing.availability}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        availability: e.target.value as AvailabilityStatus,
                      })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  >
                    <option value="disponivel">Disponível</option>
                    <option value="sob_encomenda">Sob encomenda</option>
                    <option value="indisponivel">Indisponível</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">Descrição</label>
                <textarea
                  rows={3}
                  value={editing.description}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 p-3 text-sm"
                />
              </div>

              {/* Preços e Promoção */}
              <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    Preços e Promoção (deixe vazio para &ldquo;Consulte pelo WhatsApp&rdquo;)
                  </p>
                  {calculateDiscountPercent(editing.price, editing.promoPrice) != null && (
                    <span className="rounded-full bg-accent-pink px-2.5 py-0.5 text-[11px] font-bold text-white">
                      Desconto automático: -
                      {calculateDiscountPercent(editing.price, editing.promoPrice)}%
                    </span>
                  )}
                </div>

                <div className="grid gap-3 sm:grid-cols-4">
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                      Preço Normal (R$)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={editing.price ?? ''}
                      onChange={(e) =>
                        setEditing({
                          ...editing,
                          price: e.target.value === '' ? null : Number(e.target.value),
                        })
                      }
                      placeholder="Vazio = Consultar"
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                      Preço Promocional (R$)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={editing.promoPrice ?? ''}
                      onChange={(e) =>
                        setEditing({
                          ...editing,
                          promoPrice: e.target.value === '' ? null : Number(e.target.value),
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                      Qtd. mínima
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={editing.minQuantity ?? 1}
                      onChange={(e) =>
                        setEditing({
                          ...editing,
                          minQuantity: Math.max(1, Number(e.target.value) || 1),
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="flex items-end">
                    <label className="flex w-full cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700">
                      <input
                        type="checkbox"
                        checked={editing.isPromoActive}
                        onChange={(e) =>
                          setEditing({ ...editing, isPromoActive: e.target.checked })
                        }
                      />
                      <span>Promoção ativa</span>
                    </label>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                    Texto de oferta (opcional)
                  </label>
                  <input
                    type="text"
                    value={editing.promoText || ''}
                    onChange={(e) => setEditing({ ...editing, promoText: e.target.value })}
                    placeholder="Ex.: Oferta especial da semana!"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                  />
                </div>

                {/* Preço por quantidade */}
                <div className="pt-2">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-600">
                      Preços por quantidade (atacado / kits)
                    </span>
                    <button
                      type="button"
                      onClick={addTierRow}
                      className="text-xs font-bold text-brand-700 hover:underline"
                    >
                      + Adicionar faixa
                    </button>
                  </div>
                  {editing.priceTiers.map((tier, idx) => (
                    <div key={idx} className="mb-2 flex items-center gap-2">
                      <input
                        type="number"
                        min="2"
                        value={tier.minQty}
                        onChange={(e) => {
                          const next = [...editing.priceTiers];
                          next[idx] = { ...tier, minQty: Number(e.target.value) || 2 };
                          setEditing({ ...editing, priceTiers: next });
                        }}
                        className="w-28 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                        placeholder="Qtd mín."
                      />
                      <span className="text-xs text-slate-500">un. → R$</span>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={tier.unitPrice}
                        onChange={(e) => {
                          const next = [...editing.priceTiers];
                          next[idx] = { ...tier, unitPrice: Number(e.target.value) || 0 };
                          setEditing({ ...editing, priceTiers: next });
                        }}
                        className="w-28 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setEditing({
                            ...editing,
                            priceTiers: editing.priceTiers.filter((_, i) => i !== idx),
                          })
                        }
                        className="text-xs font-bold text-rose-600"
                      >
                        Remover
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Imagem principal */}
              <ImageFieldEditor
                label="Imagem principal"
                value={editing.image}
                onChange={(url) => setEditing({ ...editing, image: url })}
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Imagens adicionais (uma URL por linha)
                  </label>
                  <textarea
                    rows={3}
                    value={extraImagesText}
                    onChange={(e) => setExtraImagesText(e.target.value)}
                    placeholder="https://..."
                    className="w-full rounded-xl border border-slate-200 p-2.5 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Destaques / Características (1 por linha)
                  </label>
                  <textarea
                    rows={3}
                    value={featuresText}
                    onChange={(e) => setFeaturesText(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 p-2.5 text-xs"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">Capacidade</label>
                  <input
                    type="text"
                    value={editing.specifications.capacity || ''}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        specifications: { ...editing.specifications, capacity: e.target.value },
                      })
                    }
                    placeholder="Ex.: 325 ml"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">Dimensões</label>
                  <input
                    type="text"
                    value={editing.specifications.dimensions || ''}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        specifications: { ...editing.specifications, dimensions: e.target.value },
                      })
                    }
                    placeholder="Ex.: 9,5 x 8,2 cm"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">Material</label>
                  <input
                    type="text"
                    value={editing.specifications.material || ''}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        specifications: { ...editing.specifications, material: e.target.value },
                      })
                    }
                    placeholder="Ex.: Cerâmica resinada"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Cores (formato Nome:#HEX, separadas por vírgula)
                  </label>
                  <input
                    type="text"
                    value={colorsText}
                    onChange={(e) => setColorsText(e.target.value)}
                    placeholder="Rosa:#EC4899, Azul:#2563EB"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Tags (separadas por vírgula)
                  </label>
                  <input
                    type="text"
                    value={tagsText}
                    onChange={(e) => setTagsText(e.target.value)}
                    placeholder="caneca, presente, ceramica"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-4 rounded-xl bg-slate-50 p-3 text-xs font-semibold text-slate-700">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={editing.active}
                    onChange={(e) => setEditing({ ...editing, active: e.target.checked })}
                  />
                  <span>Produto ativo</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={editing.acceptsArts}
                    onChange={(e) => setEditing({ ...editing, acceptsArts: e.target.checked })}
                  />
                  <span>Aceita artes do catálogo</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={editing.isFeatured}
                    onChange={(e) => setEditing({ ...editing, isFeatured: e.target.checked })}
                  />
                  <span>Destaque</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={editing.isBestseller}
                    onChange={(e) => setEditing({ ...editing, isBestseller: e.target.checked })}
                  />
                  <span>Mais vendido</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={editing.isNew}
                    onChange={(e) => setEditing({ ...editing, isNew: e.target.checked })}
                  />
                  <span>Novidade</span>
                </label>
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-700"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-brand-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-brand-700"
                >
                  Salvar Produto
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
