import { useMemo, useState } from 'react';
import { Edit3, Eye, EyeOff, Plus, Search, Sparkles, Trash2, X } from 'lucide-react';
import { SmartImage } from '../components/SmartImage';
import { useCatalog } from '../hooks/useCatalog';
import type { Art } from '../types/catalog';
import { slugify } from '../utils/relations';
import { normalizeText } from '../utils/search';
import { ImageFieldEditor } from './ImageFieldEditor';

function emptyArt(defaultCategoryId: string): Art {
  return {
    id: `art-${Date.now().toString(36)}`,
    code: '',
    slug: '',
    name: '',
    categoryId: defaultCategoryId,
    subcategory: '',
    description: '',
    image: '',
    tags: [],
    compatibleProductIds: [],
    isFeatured: false,
    isPopular: false,
    active: true,
    isDemo: false,
  };
}

export function AdminArtsPage() {
  const { data, updateArts } = useCatalog();
  const artCategories = useMemo(
    () => data.categories.filter((c) => c.kind === 'art').sort((a, b) => a.order - b.order),
    [data.categories]
  );

  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Art | null>(null);
  const [tagsText, setTagsText] = useState('');
  const [formError, setFormError] = useState('');

  const catNameMap = useMemo(
    () => new Map(artCategories.map((c) => [c.id, c.name])),
    [artCategories]
  );

  const filtered = useMemo(() => {
    const q = normalizeText(search);
    if (!q) return data.arts;
    return data.arts.filter((a) =>
      normalizeText([a.name, a.code, a.subcategory, ...a.tags].join(' ')).includes(q)
    );
  }, [data.arts, search]);

  const openNew = () => {
    setEditing(emptyArt(artCategories[0]?.id || 'art-cat-temas'));
    setTagsText('');
    setFormError('');
  };

  const openEdit = (art: Art) => {
    setEditing({ ...art, compatibleProductIds: [...art.compatibleProductIds] });
    setTagsText(art.tags.join(', '));
    setFormError('');
  };

  const toggleProductCompatibility = (productId: string) => {
    if (!editing) return;
    const exists = editing.compatibleProductIds.includes(productId);
    setEditing({
      ...editing,
      compatibleProductIds: exists
        ? editing.compatibleProductIds.filter((id) => id !== productId)
        : [...editing.compatibleProductIds, productId],
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (!editing.code.trim() || !editing.name.trim()) {
      setFormError('Código da arte e Nome são obrigatórios.');
      return;
    }

    const codeUpper = editing.code.trim().toUpperCase();
    const dup = data.arts.find(
      (a) => a.code.trim().toUpperCase() === codeUpper && a.id !== editing.id
    );
    if (dup) {
      setFormError(`Já existe outra arte com o código ${codeUpper}.`);
      return;
    }

    const saved: Art = {
      ...editing,
      code: codeUpper,
      name: editing.name.trim(),
      slug: editing.slug.trim() || slugify(`${editing.name}-${codeUpper}`),
      subcategory: editing.subcategory.trim() || 'Geral',
      image: editing.image.trim() || 'images/demo/art-motivacional.svg',
      tags: tagsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      isDemo: false,
      updatedAt: new Date().toISOString(),
    };

    updateArts((prev) => {
      const exists = prev.some((a) => a.id === saved.id);
      return exists ? prev.map((a) => (a.id === saved.id ? saved : a)) : [saved, ...prev];
    });
    setEditing(null);
  };

  const handleDelete = (art: Art) => {
    if (!window.confirm(`Excluir a arte "${art.name}" (${art.code})?`)) return;
    updateArts((prev) => prev.filter((a) => a.id !== art.id));
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div>
          <h2 className="font-display text-xl font-extrabold text-slate-900">Gerenciar Artes</h2>
          <p className="text-xs text-slate-500">
            Cadastre estampas, defina temas/subcategorias e vincule aos modelos de canecas e produtos compatíveis.
          </p>
        </div>

        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-brand-700"
        >
          <Plus className="h-4 w-4" />
          <span>Nova Arte</span>
        </button>
      </div>

      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar arte por nome, código, tema ou tag..."
          className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm focus:border-brand-500 focus:outline-none"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {filtered.map((art) => (
          <div
            key={art.id}
            className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
          >
            <SmartImage src={art.image} alt={art.name} className="aspect-[4/3] w-full" />
            <div className="flex flex-1 flex-col p-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono font-bold text-slate-500">{art.code}</span>
                <span className="rounded bg-brand-50 px-2 py-0.5 font-semibold text-brand-700">
                  {art.subcategory}
                </span>
              </div>
              <h3 className="mt-1 font-display text-sm font-bold text-slate-900">{art.name}</h3>
              <p className="mt-0.5 text-[11px] text-slate-500">
                {catNameMap.get(art.categoryId) || art.categoryId} •{' '}
                {art.compatibleProductIds.length} produto(s) vinculado(s)
              </p>

              <div className="mt-auto flex items-center justify-between gap-2 pt-4">
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      updateArts((prev) =>
                        prev.map((a) => (a.id === art.id ? { ...a, active: !a.active } : a))
                      )
                    }
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                      art.active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {art.active ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                    <span>{art.active ? 'Ativa' : 'Oculta'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateArts((prev) =>
                        prev.map((a) =>
                          a.id === art.id ? { ...a, isFeatured: !a.isFeatured } : a
                        )
                      )
                    }
                    className={`rounded-lg px-2 py-1 text-[11px] font-bold ${
                      art.isFeatured
                        ? 'bg-pink-100 text-accent-pink'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                    title="Destaque"
                  >
                    <Sparkles className="h-3 w-3" />
                  </button>
                </div>

                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEdit(art)}
                    className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:text-brand-700"
                    title="Editar"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(art)}
                    className="rounded-lg border border-slate-200 p-1.5 text-rose-600 hover:bg-rose-50"
                    title="Excluir"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal de Edição de Arte */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs">
          <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between border-b border-slate-100 pb-4">
              <h3 className="font-display text-lg font-extrabold text-slate-900">
                {editing.code ? `Editar Arte (${editing.code})` : 'Nova Arte'}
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
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Código da arte *
                  </label>
                  <input
                    type="text"
                    required
                    value={editing.code}
                    onChange={(e) => setEditing({ ...editing, code: e.target.value })}
                    placeholder="Ex.: ART-015"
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
                    placeholder="Ex.: Dia das Mães — Flores"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">Categoria</label>
                  <select
                    value={editing.categoryId}
                    onChange={(e) => setEditing({ ...editing, categoryId: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  >
                    {artCategories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Subcategoria / Tema
                  </label>
                  <input
                    type="text"
                    value={editing.subcategory}
                    onChange={(e) => setEditing({ ...editing, subcategory: e.target.value })}
                    placeholder="Ex.: Dia das Mães, Professores, Fé..."
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">Descrição</label>
                <textarea
                  rows={2}
                  value={editing.description}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 p-3 text-sm"
                />
              </div>

              <ImageFieldEditor
                label="Imagem da arte"
                value={editing.image}
                onChange={(url) => setEditing({ ...editing, image: url })}
              />

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Tags (separadas por vírgula)
                </label>
                <input
                  type="text"
                  value={tagsText}
                  onChange={(e) => setTagsText(e.target.value)}
                  placeholder="mae, floral, nome, presente"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>

              {/* Relacionar produtos compatíveis */}
              <div className="space-y-2 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    Produtos compatíveis com esta arte
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      setEditing({
                        ...editing,
                        compatibleProductIds: data.products
                          .filter((p) => p.acceptsArts)
                          .map((p) => p.id),
                      })
                    }
                    className="text-xs font-bold text-brand-700 hover:underline"
                  >
                    Selecionar todos
                  </button>
                </div>
                <div className="grid max-h-48 gap-2 overflow-y-auto sm:grid-cols-2">
                  {data.products
                    .filter((p) => p.acceptsArts)
                    .map((prod) => (
                      <label
                        key={prod.id}
                        className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                      >
                        <input
                          type="checkbox"
                          checked={editing.compatibleProductIds.includes(prod.id)}
                          onChange={() => toggleProductCompatibility(prod.id)}
                        />
                        <span className="truncate font-semibold text-slate-800">{prod.name}</span>
                        <span className="ml-auto font-mono text-[10px] text-slate-400">
                          {prod.code}
                        </span>
                      </label>
                    ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-4 rounded-xl bg-slate-50 p-3 text-xs font-semibold text-slate-700">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={editing.active}
                    onChange={(e) => setEditing({ ...editing, active: e.target.checked })}
                  />
                  <span>Arte ativa</span>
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
                    checked={editing.isPopular}
                    onChange={(e) => setEditing({ ...editing, isPopular: e.target.checked })}
                  />
                  <span>Popular</span>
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
                  Salvar Arte
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
