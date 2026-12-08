import { useState } from 'react';
import { ArrowDown, ArrowUp, Edit3, Eye, EyeOff, Plus, Trash2, X } from 'lucide-react';
import { useCatalog } from '../hooks/useCatalog';
import type { Category, CategoryKind } from '../types/catalog';
import { slugify } from '../utils/relations';

export function AdminCategoriesPage() {
  const { data, updateCategories } = useCatalog();
  const [kindFilter, setKindFilter] = useState<CategoryKind>('product');
  const [editing, setEditing] = useState<Category | null>(null);
  const [subsText, setSubsText] = useState('');

  const list = data.categories
    .filter((c) => c.kind === kindFilter)
    .sort((a, b) => a.order - b.order);

  const openNew = () => {
    setEditing({
      id: `${kindFilter === 'product' ? 'cat' : 'art-cat'}-${Date.now().toString(36)}`,
      slug: '',
      name: '',
      kind: kindFilter,
      segment: kindFilter === 'product' ? 'sublimacao' : 'artes',
      description: '',
      image: '',
      subcategories: [],
      order: list.length + 1,
      active: true,
      showOnHome: true,
    });
    setSubsText('');
  };

  const openEdit = (cat: Category) => {
    setEditing({ ...cat });
    setSubsText(cat.subcategories.join(', '));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.name.trim()) return;
    const saved: Category = {
      ...editing,
      name: editing.name.trim(),
      slug: editing.slug.trim() || slugify(editing.name),
      subcategories: subsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    };

    updateCategories((prev) => {
      const exists = prev.some((c) => c.id === saved.id);
      return exists ? prev.map((c) => (c.id === saved.id ? saved : c)) : [...prev, saved];
    });
    setEditing(null);
  };

  const move = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= list.length) return;
    const reordered = [...list];
    const [item] = reordered.splice(index, 1);
    reordered.splice(target, 0, item);
    const orderMap = new Map(reordered.map((c, i) => [c.id, i + 1]));

    updateCategories((prev) =>
      prev.map((c) => (orderMap.has(c.id) ? { ...c, order: orderMap.get(c.id)! } : c))
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div>
          <h2 className="font-display text-xl font-extrabold text-slate-900">
            Gerenciar Categorias e Segmentos
          </h2>
          <p className="text-xs text-slate-500">
            Crie categorias, subcategorias, reordene e prepare a loja para novos segmentos futuros além da sublimação.
          </p>
        </div>

        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-brand-700"
        >
          <Plus className="h-4 w-4" />
          <span>Nova Categoria</span>
        </button>
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setKindFilter('product')}
          className={`rounded-xl px-4 py-2 text-xs font-bold ${
            kindFilter === 'product'
              ? 'bg-brand-600 text-white'
              : 'border border-slate-200 bg-white text-slate-700'
          }`}
        >
          Categorias de Produtos
        </button>
        <button
          type="button"
          onClick={() => setKindFilter('art')}
          className={`rounded-xl px-4 py-2 text-xs font-bold ${
            kindFilter === 'art'
              ? 'bg-brand-600 text-white'
              : 'border border-slate-200 bg-white text-slate-700'
          }`}
        >
          Categorias de Artes
        </button>
      </div>

      <div className="space-y-3">
        {list.map((cat, idx) => (
          <div
            key={cat.id}
            className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center"
          >
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-600">
                  #{cat.order}
                </span>
                <span className="rounded bg-brand-50 px-2 py-0.5 text-[11px] font-bold text-brand-700">
                  Segmento: {cat.segment}
                </span>
              </div>
              <h3 className="mt-1 font-display text-base font-bold text-slate-900">{cat.name}</h3>
              <p className="text-xs text-slate-500">{cat.description}</p>
              {cat.subcategories.length > 0 && (
                <p className="mt-1 text-[11px] text-slate-400">
                  Subcategorias: {cat.subcategories.join(', ')}
                </p>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => move(idx, -1)}
                disabled={idx === 0}
                className="rounded-lg border border-slate-200 p-1.5 text-slate-600 disabled:opacity-30"
              >
                <ArrowUp className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => move(idx, 1)}
                disabled={idx === list.length - 1}
                className="rounded-lg border border-slate-200 p-1.5 text-slate-600 disabled:opacity-30"
              >
                <ArrowDown className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() =>
                  updateCategories((prev) =>
                    prev.map((c) => (c.id === cat.id ? { ...c, active: !c.active } : c))
                  )
                }
                className={`rounded-lg px-2.5 py-1.5 text-xs font-bold ${
                  cat.active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                }`}
              >
                {cat.active ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={() => openEdit(cat)}
                className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:text-brand-700"
              >
                <Edit3 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  if (window.confirm(`Excluir categoria "${cat.name}"?`)) {
                    updateCategories((prev) => prev.filter((c) => c.id !== cat.id));
                  }
                }}
                className="rounded-lg border border-slate-200 p-1.5 text-rose-600 hover:bg-rose-50"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs">
          <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-display text-lg font-extrabold text-slate-900">
                Configurar Categoria
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-full p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">Nome *</label>
                  <input
                    type="text"
                    required
                    value={editing.name}
                    onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Segmento (expansão futura)
                  </label>
                  <input
                    type="text"
                    value={editing.segment}
                    onChange={(e) => setEditing({ ...editing, segment: e.target.value })}
                    placeholder="sublimacao, papelaria, brindes..."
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

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Subcategorias / Temas (separados por vírgula)
                </label>
                <textarea
                  rows={2}
                  value={subsText}
                  onChange={(e) => setSubsText(e.target.value)}
                  placeholder="Branca tradicional, Preta, Mágica..."
                  className="w-full rounded-xl border border-slate-200 p-3 text-sm"
                />
              </div>

              <div className="flex gap-4 text-xs font-bold text-slate-700">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={editing.active}
                    onChange={(e) => setEditing({ ...editing, active: e.target.checked })}
                  />
                  <span>Ativa</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={editing.showOnHome}
                    onChange={(e) => setEditing({ ...editing, showOnHome: e.target.checked })}
                  />
                  <span>Exibir na Página Inicial</span>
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
                  className="rounded-xl bg-brand-600 px-5 py-2.5 text-xs font-bold text-white"
                >
                  Salvar Categoria
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
