import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Palette, RotateCcw, Search } from 'lucide-react';
import { ArtCard } from '../components/ArtCard';
import { useCatalog } from '../hooks/useCatalog';
import { normalizeText } from '../utils/search';

export function ArtsCatalogPage() {
  const { data } = useCatalog();
  const [searchParams, setSearchParams] = useSearchParams();

  const selectedCategorySlug = searchParams.get('categoria') || '';
  const selectedTheme = searchParams.get('tema') || '';
  const [query, setQuery] = useState(searchParams.get('q') || '');

  const artCategories = useMemo(
    () =>
      data.categories
        .filter((c) => c.kind === 'art' && c.active)
        .sort((a, b) => a.order - b.order),
    [data.categories]
  );

  const selectedCategory = useMemo(
    () => artCategories.find((c) => c.slug === selectedCategorySlug) ?? null,
    [artCategories, selectedCategorySlug]
  );

  const availableThemes = useMemo(() => {
    if (selectedCategory) return selectedCategory.subcategories;
    const set = new Set<string>();
    artCategories.forEach((c) => c.subcategories.forEach((s) => set.add(s)));
    data.arts.filter((a) => a.active && a.subcategory).forEach((a) => set.add(a.subcategory));
    return Array.from(set);
  }, [artCategories, data.arts, selectedCategory]);

  const catNameMap = useMemo(
    () => new Map(data.categories.map((c) => [c.id, c.name])),
    [data.categories]
  );

  const filteredArts = useMemo(() => {
    const normQ = normalizeText(query);
    return data.arts.filter((art) => {
      if (!art.active) return false;
      if (selectedCategory && art.categoryId !== selectedCategory.id) return false;
      if (selectedTheme && normalizeText(art.subcategory) !== normalizeText(selectedTheme)) {
        return false;
      }
      if (normQ) {
        const haystack = normalizeText(
          [
            art.name,
            art.code,
            art.subcategory,
            art.description,
            catNameMap.get(art.categoryId) || '',
            ...art.tags,
          ].join(' ')
        );
        if (!haystack.includes(normQ)) return false;
      }
      return true;
    });
  }, [catNameMap, data.arts, query, selectedCategory, selectedTheme]);

  const setCategoryParam = (slug: string) => {
    const next = new URLSearchParams(searchParams);
    if (slug) next.set('categoria', slug);
    else next.delete('categoria');
    next.delete('tema');
    setSearchParams(next);
  };

  const setThemeParam = (theme: string) => {
    const next = new URLSearchParams(searchParams);
    if (theme) next.set('tema', theme);
    else next.delete('tema');
    setSearchParams(next);
  };

  const resetFilters = () => {
    setQuery('');
    setSearchParams({});
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-end">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-accent-pink">
            Galeria de Artes Exclusivas
          </span>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-slate-900">
            {selectedTheme
              ? `Artes: ${selectedTheme}`
              : selectedCategory
                ? selectedCategory.name
                : 'Catálogo de Artes'}
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-600">
            Encontre a estampa ideal por tema, profissão ou data comemorativa e visualize em quais modelos de canecas e produtos ela pode ser aplicada.
          </p>
        </div>

        <p className="text-sm font-semibold text-slate-600">
          {filteredArts.length} {filteredArts.length === 1 ? 'arte encontrada' : 'artes encontradas'}
        </p>
      </div>

      {/* Pesquisa dedicada de artes */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Pesquisar por nome, código (ex.: ART-001), tema, profissão ou palavra-chave..."
            aria-label="Pesquisar no catálogo de artes"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm focus:border-brand-500 focus:bg-white focus:outline-none"
          />
        </div>
        <button
          type="button"
          onClick={resetFilters}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Limpar filtros</span>
        </button>
      </div>

      {/* Categorias de artes */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setCategoryParam('')}
          className={`rounded-full px-4 py-2 text-xs font-bold transition ${
            !selectedCategorySlug
              ? 'bg-brand-600 text-white shadow-xs'
              : 'border border-slate-200 bg-white text-slate-700 hover:border-brand-300'
          }`}
        >
          Todas as categorias
        </button>
        {artCategories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setCategoryParam(cat.slug)}
            className={`rounded-full px-4 py-2 text-xs font-bold transition ${
              selectedCategorySlug === cat.slug
                ? 'bg-brand-600 text-white shadow-xs'
                : 'border border-slate-200 bg-white text-slate-700 hover:border-brand-300'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Subcategorias / Temas */}
      {availableThemes.length > 0 && (
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4">
          <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-500">
            Temas, Profissões e Datas Comemorativas
          </p>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setThemeParam('')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                !selectedTheme
                  ? 'bg-pink-50 text-accent-pink ring-1 ring-pink-200'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Todos os temas
            </button>
            {availableThemes.map((theme) => (
              <button
                key={theme}
                type="button"
                onClick={() => setThemeParam(theme)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  normalizeText(selectedTheme) === normalizeText(theme)
                    ? 'bg-pink-50 text-accent-pink ring-1 ring-pink-200'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {theme}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Galeria */}
      {filteredArts.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <Palette className="h-12 w-12 text-slate-300" />
          <h2 className="mt-3 font-display text-lg font-bold text-slate-800">
            Nenhuma arte encontrada para essa busca
          </h2>
          <p className="mt-1 max-w-md text-sm text-slate-500">
            Criamos artes personalizadas sob medida! Se você tem uma ideia ou tema específico, fale com a gente no WhatsApp.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 rounded-xl bg-brand-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-brand-700"
          >
            Mostrar todas as artes
          </button>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredArts.map((art) => (
            <ArtCard key={art.id} art={art} categoryName={catNameMap.get(art.categoryId)} />
          ))}
        </div>
      )}
    </div>
  );
}
