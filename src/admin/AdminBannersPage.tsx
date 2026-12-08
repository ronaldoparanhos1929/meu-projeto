import { useState } from 'react';
import { ArrowDown, ArrowUp, Edit3, Eye, EyeOff, Plus, Trash2, X } from 'lucide-react';
import { SmartImage } from '../components/SmartImage';
import { useCatalog } from '../hooks/useCatalog';
import type { Banner } from '../types/catalog';
import { ImageFieldEditor } from './ImageFieldEditor';

export function AdminBannersPage() {
  const { data, updateBanners } = useCatalog();
  const [editing, setEditing] = useState<Banner | null>(null);

  const sorted = [...data.banners].sort((a, b) => a.order - b.order);

  const openNew = () => {
    setEditing({
      id: `banner-${Date.now().toString(36)}`,
      title: '',
      subtitle: '',
      badge: '',
      image: 'images/demo/banner-canecas.svg',
      ctaText: 'Ver produtos',
      ctaLink: '/produtos',
      order: sorted.length + 1,
      active: true,
      isDemo: false,
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.title.trim()) return;
    const saved: Banner = { ...editing, isDemo: false };
    updateBanners((prev) => {
      const exists = prev.some((b) => b.id === saved.id);
      return exists ? prev.map((b) => (b.id === saved.id ? saved : b)) : [...prev, saved];
    });
    setEditing(null);
  };

  const move = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= sorted.length) return;
    const reordered = [...sorted];
    const [item] = reordered.splice(index, 1);
    reordered.splice(target, 0, item);
    updateBanners(() => reordered.map((b, i) => ({ ...b, order: i + 1 })));
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div>
          <h2 className="font-display text-xl font-extrabold text-slate-900">
            Gerenciar Banners
          </h2>
          <p className="text-xs text-slate-500">
            Configure os banners do carrossel principal, textos, botões e ordem de exibição.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-brand-700"
        >
          <Plus className="h-4 w-4" />
          <span>Novo Banner</span>
        </button>
      </div>

      <div className="space-y-3">
        {sorted.map((banner, idx) => (
          <div
            key={banner.id}
            className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center"
          >
            <SmartImage
              src={banner.image}
              alt={banner.title}
              className="h-24 w-full shrink-0 rounded-xl sm:w-44"
            />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-600">
                  Ordem {banner.order}
                </span>
                {banner.badge && (
                  <span className="rounded bg-brand-50 px-2 py-0.5 text-[11px] font-bold text-brand-700">
                    {banner.badge}
                  </span>
                )}
              </div>
              <h3 className="mt-1 font-display text-base font-bold text-slate-900">
                {banner.title}
              </h3>
              <p className="line-clamp-1 text-xs text-slate-600">{banner.subtitle}</p>
              <p className="mt-1 text-[11px] text-slate-400">
                Botão: &ldquo;{banner.ctaText}&rdquo; → {banner.ctaLink}
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => move(idx, -1)}
                disabled={idx === 0}
                className="rounded-lg border border-slate-200 p-1.5 text-slate-600 disabled:opacity-30"
                title="Subir"
              >
                <ArrowUp className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => move(idx, 1)}
                disabled={idx === sorted.length - 1}
                className="rounded-lg border border-slate-200 p-1.5 text-slate-600 disabled:opacity-30"
                title="Descer"
              >
                <ArrowDown className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() =>
                  updateBanners((prev) =>
                    prev.map((b) => (b.id === banner.id ? { ...b, active: !b.active } : b))
                  )
                }
                className={`rounded-lg px-2.5 py-1.5 text-xs font-bold ${
                  banner.active
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-slate-100 text-slate-500'
                }`}
              >
                {banner.active ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={() => setEditing({ ...banner })}
                className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:text-brand-700"
              >
                <Edit3 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  if (window.confirm(`Excluir banner "${banner.title}"?`)) {
                    updateBanners((prev) => prev.filter((b) => b.id !== banner.id));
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
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-display text-lg font-extrabold text-slate-900">
                Configurar Banner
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
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">Título *</label>
                <input
                  type="text"
                  required
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">Texto / Subtítulo</label>
                <textarea
                  rows={2}
                  value={editing.subtitle}
                  onChange={(e) => setEditing({ ...editing, subtitle: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 p-3 text-sm"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">Selo (opcional)</label>
                  <input
                    type="text"
                    value={editing.badge || ''}
                    onChange={(e) => setEditing({ ...editing, badge: e.target.value })}
                    placeholder="Ex.: Promoção"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">Texto do botão</label>
                  <input
                    type="text"
                    value={editing.ctaText}
                    onChange={(e) => setEditing({ ...editing, ctaText: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">Link de destino</label>
                  <input
                    type="text"
                    value={editing.ctaLink}
                    onChange={(e) => setEditing({ ...editing, ctaLink: e.target.value })}
                    placeholder="/produtos"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <ImageFieldEditor
                label="Imagem do Banner"
                value={editing.image}
                onChange={(url) => setEditing({ ...editing, image: url })}
                suggestedFolder="banners"
              />

              <label className="flex items-center gap-2 text-xs font-bold text-slate-700">
                <input
                  type="checkbox"
                  checked={editing.active}
                  onChange={(e) => setEditing({ ...editing, active: e.target.checked })}
                />
                <span>Banner ativo na página inicial</span>
              </label>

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
                  Salvar Banner
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
