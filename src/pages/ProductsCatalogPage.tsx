import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, PackageSearch, RotateCcw, Tag } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { useCatalog } from '../hooks/useCatalog';
import { getProductPricing } from '../utils/pricing';
import { normalizeText } from '../utils/search';

export function ProductsCatalogPage() {
  const { data } = useCatalog();
  const [searchParams, setSearchParams] = useSearchParams();

  const selectedCategorySlug = searchParams.get('categoria') || '';
  const selectedSubcategory = searchParams.get('subcategoria') || '';
  const onlyPromoParam = searchParams.get('promocao') === '1';

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [availabilityFilter, setAvailabilityFilter] = useState<string>('all');
  const [priceSort, setPriceSort] = useState<'relevance' | 'price_asc' | 'price_desc'>('relevance');
  const [onlyPromo, setOnlyPromo] = useState(onlyPromoParam);
  const [maxPrice, setMaxPrice] = useState<string>('');

  const productCategories = useMemo(
    () =>
      data.categories
        .filter((c) => c.kind === 'product' && c.active)
        .sort((a, b) => a.order - b.order),
    [data.categories]
  );

  const selectedCategory = useMemo(
    () => productCategories.find((c) => c.slug === selectedCategorySlug) ?? null,
    [productCategories, selectedCategorySlug]
  );

  const availableSubcategories = useMemo(() => {
    if (selectedCategory) return selectedCategory.subcategories;
    const set = new Set<string>();
    data.products
      .filter((p) => p.active && p.subcategory)
      .forEach((p) => set.add(p.subcategory));
    return Array.from(set);
  }, [data.products, selectedCategory]);

  const categoryNameMap = useMemo(
    () => new Map(data.categories.map((c) => [c.id, c.name])),
    [data.categories]
  );

  const filteredProducts = useMemo(() => {
    const normQ = normalizeText(query);
    const maxPriceNum = maxPrice.trim() ? Number(maxPrice.replace(',', '.')) : null;

    const list = data.products.filter((product) => {
      if (!product.active) return false;

      if (selectedCategory && product.categoryId !== selectedCategory.id) return false;

      if (
        selectedSubcategory &&
        normalizeText(product.subcategory) !== normalizeText(selectedSubcategory)
      ) {
        return false;
      }

      if (availabilityFilter !== 'all' && product.availability !== availabilityFilter) {
        return false;
      }

      const pricing = getProductPricing(product);
      if (onlyPromo && !pricing.hasPromo) return false;

      if (maxPriceNum !== null && Number.isFinite(maxPriceNum)) {
        if (pricing.currentUnitPrice === null || pricing.currentUnitPrice > maxPriceNum) {
          return false;
        }
      }

      if (normQ) {
        const haystack = normalizeText(
          [
            product.name,
            product.code,
            product.subcategory,
            product.description,
            ...product.tags,
            ...product.colors.map((c) => c.name),
          ].join(' ')
        );
        if (!haystack.includes(normQ)) return false;
      }

      return true;
    });

    if (priceSort === 'price_asc') {
      return [...list].sort((a, b) => {
        const pa = getProductPricing(a).currentUnitPrice ?? Number.MAX_SAFE_INTEGER;
        const pb = getProductPricing(b).currentUnitPrice ?? Number.MAX_SAFE_INTEGER;
        return pa - pb;
      });
    }

    if (priceSort === 'price_desc') {
      return [...list].sort((a, b) => {
        const pa = getProductPricing(a).currentUnitPrice ?? -1;
        const pb = getProductPricing(b).currentUnitPrice ?? -1;
        return pb - pa;
      });
    }

    return list;
  }, [
    availabilityFilter,
    data.products,
    maxPrice,
    onlyPromo,
    priceSort,
    query,
    selectedCategory,
    selectedSubcategory,
  ]);

  const setCategoryParam = (slug: string) => {
    const next = new URLSearchParams(searchParams);
    if (slug) next.set('categoria', slug);
    else next.delete('categoria');
    next.delete('subcategoria');
    setSearchParams(next);
  };

  const setSubcategoryParam = (sub: string) => {
    const next = new URLSearchParams(searchParams);
    if (sub) next.set('subcategoria', sub);
    else next.delete('subcategoria');
    setSearchParams(next);
  };

  const resetFilters = () => {
    setQuery('');
    setAvailabilityFilter('all');
    setPriceSort('relevance');
    setOnlyPromo(false);
    setMaxPrice('');
    setSearchParams({});
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
      {/* Cabeçalho da página */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-end">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
            Vitrine de Produtos
          </span>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-slate-900">
            {selectedCategory ? selectedCategory.name : 'Todos os Produtos'}
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-600">
            {selectedCategory
              ? selectedCategory.description
              : 'Explore modelos de canecas e outros produtos personalizáveis. Clique em qualquer item para ver detalhes e combinar com nossas artes.'}
          </p>
        </div>

        <p className="text-sm font-semibold text-slate-600">
          {filteredProducts.length}{' '}
          {filteredProducts.length === 1 ? 'produto encontrado' : 'produtos encontrados'}
        </p>
      </div>

      {/* Filtros rápidos de Categoria */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setCategoryParam('')}
          className={`rounded-full px-4 py-2 text-xs font-bold transition ${
            !selectedCategorySlug
              ? 'bg-brand-600 text-white shadow-xs'
              : 'border border-slate-200 bg-white text-slate-700 hover:border-brand-300 hover:text-brand-700'
          }`}
        >
          Todas as categorias
        </button>
        {productCategories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setCategoryParam(cat.slug)}
            className={`rounded-full px-4 py-2 text-xs font-bold transition ${
              selectedCategorySlug === cat.slug
                ? 'bg-brand-600 text-white shadow-xs'
                : 'border border-slate-200 bg-white text-slate-700 hover:border-brand-300 hover:text-brand-700'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Subcategorias / Modelos */}
      {availableSubcategories.length > 0 && (
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4">
          <p className="mb-2.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
            <Filter className="h-3.5 w-3.5 text-brand-600" />
            <span>Modelos / Subcategorias</span>
          </p>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setSubcategoryParam('')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                !selectedSubcategory
                  ? 'bg-brand-50 text-brand-800 ring-1 ring-brand-300'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Todos
            </button>
            {availableSubcategories.map((sub) => (
              <button
                key={sub}
                type="button"
                onClick={() => setSubcategoryParam(sub)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  normalizeText(selectedSubcategory) === normalizeText(sub)
                    ? 'bg-brand-50 text-brand-800 ring-1 ring-brand-300'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {sub}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Barra de filtros detalhados */}
      <div className="grid gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 sm:grid-cols-2 lg:grid-cols-5">
        <div>
          <label htmlFor="prod-filter-q" className="mb-1 block text-xs font-semibold text-slate-600">
            Filtrar por nome ou código
          </label>
          <input
            id="prod-filter-q"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ex.: mágica, coração, CN-003..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-brand-500 focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="prod-filter-avail"
            className="mb-1 block text-xs font-semibold text-slate-600"
          >
            Disponibilidade
          </label>
          <select
            id="prod-filter-avail"
            value={availabilityFilter}
            onChange={(e) => setAvailabilityFilter(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-brand-500 focus:bg-white focus:outline-none"
          >
            <option value="all">Todas</option>
            <option value="disponivel">Disponível</option>
            <option value="sob_encomenda">Sob encomenda</option>
            <option value="indisponivel">Indisponível</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="prod-filter-maxprice"
            className="mb-1 block text-xs font-semibold text-slate-600"
          >
            Preço máximo (R$)
          </label>
          <input
            id="prod-filter-maxprice"
            type="number"
            min="0"
            step="0.01"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="Opcional"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-brand-500 focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="prod-filter-sort" className="mb-1 block text-xs font-semibold text-slate-600">
            Ordenação
          </label>
          <select
            id="prod-filter-sort"
            value={priceSort}
            onChange={(e) =>
              setPriceSort(e.target.value as 'relevance' | 'price_asc' | 'price_desc')
            }
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-brand-500 focus:bg-white focus:outline-none"
          >
            <option value="relevance">Relevância</option>
            <option value="price_asc">Menor preço</option>
            <option value="price_desc">Maior preço</option>
          </select>
        </div>

        <div className="flex items-end gap-2">
          <button
            type="button"
            onClick={() => setOnlyPromo((v) => !v)}
            className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition ${
              onlyPromo
                ? 'bg-accent-pink text-white'
                : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Tag className="h-3.5 w-3.5" />
            <span>Promoções</span>
          </button>
          <button
            type="button"
            onClick={resetFilters}
            title="Limpar filtros"
            className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-100"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Grade de produtos */}
      {filteredProducts.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <PackageSearch className="h-12 w-12 text-slate-300" />
          <h2 className="mt-3 font-display text-lg font-bold text-slate-800">
            Nenhum produto corresponde aos filtros
          </h2>
          <p className="mt-1 max-w-md text-sm text-slate-500">
            Tente limpar os filtros atuais ou envie uma mensagem pelo WhatsApp para consultar disponibilidade sob medida.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 rounded-xl bg-brand-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-brand-700"
          >
            Limpar filtros
          </button>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              categoryName={categoryNameMap.get(product.categoryId)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
