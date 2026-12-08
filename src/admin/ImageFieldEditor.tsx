import { useState } from 'react';
import { Download, ExternalLink, ImagePlus, CheckCircle2, AlertCircle } from 'lucide-react';
import {
  isValidImageUrl,
  optimizeLocalImage,
  resolveAssetUrl,
  validateImageFile,
  type OptimizedImageResult,
} from '../utils/assets';
import { triggerBrowserDownload } from '../utils/spreadsheet';

interface ImageFieldEditorProps {
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
  suggestedFolder?: 'images' | 'banners';
}

/**
 * Gerenciador de imagem estática com 2 modos:
 * 1) Link externo (Cloudinary, ImageKit, Imgur, URL pública)
 * 2) Seleção local com validação, prévia e conversão otimizada para WebP + caminho sugerido no GitHub
 */
export function ImageFieldEditor({
  label,
  value,
  onChange,
  suggestedFolder = 'images',
}: ImageFieldEditorProps) {
  const [error, setError] = useState('');
  const [optimized, setOptimized] = useState<OptimizedImageResult | null>(null);
  const [processing, setProcessing] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setOptimized(null);

    const check = validateImageFile(file);
    if (!check.valid) {
      setError(check.error || 'Arquivo inválido.');
      return;
    }

    try {
      setProcessing(true);
      const result = await optimizeLocalImage(file, 1200, 0.84);
      setOptimized(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao processar imagem.');
    } finally {
      setProcessing(false);
    }
  };

  const applyOptimizedPath = () => {
    if (!optimized) return;
    onChange(`${suggestedFolder}/${optimized.suggestedFilename}`);
  };

  const downloadOptimized = () => {
    if (!optimized?.optimizedBlob) return;
    triggerBrowserDownload(optimized.optimizedBlob, optimized.suggestedFilename);
  };

  return (
    <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/60 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
          {label}
        </label>
        {value && (
          <span
            className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
              isValidImageUrl(value) ? 'text-emerald-700' : 'text-amber-700'
            }`}
          >
            {isValidImageUrl(value) ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>URL / caminho válido</span>
              </>
            ) : (
              <>
                <AlertCircle className="h-3.5 w-3.5" />
                <span>Verifique o caminho ou URL</span>
              </>
            )}
          </span>
        )}
      </div>

      {/* Opção 1: Link externo ou caminho relativo */}
      <div>
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://res.cloudinary.com/... ou images/minha-foto.webp"
          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
        />
        <p className="mt-1 text-[11px] text-slate-500">
          Recomendado para GitHub Pages leve: use links do Cloudinary, ImageKit ou Imgur, ou otimize abaixo para salvar em{' '}
          <code className="rounded bg-slate-200/70 px-1">public/{suggestedFolder}/</code>.
        </p>
      </div>

      {/* Prévia atual */}
      <div className="flex flex-wrap items-center gap-4">
        <div className="h-24 w-28 overflow-hidden rounded-xl border border-slate-200 bg-white">
          {value || optimized?.previewDataUrl ? (
            <img
              src={optimized?.previewDataUrl || resolveAssetUrl(value)}
              alt="Pré-visualização"
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-[11px] text-slate-400">
              Sem imagem
            </div>
          )}
        </div>

        {/* Opção 2: Preparação local */}
        <div className="flex-1 space-y-2">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-brand-200 bg-white px-3.5 py-2 text-xs font-bold text-brand-700 transition hover:bg-brand-50">
            <ImagePlus className="h-4 w-4" />
            <span>{processing ? 'Otimizando...' : 'Selecionar imagem do computador'}</span>
            <input
              type="file"
              accept="image/webp,image/avif,image/png,image/jpeg,image/svg+xml"
              onChange={handleFileChange}
              className="sr-only"
            />
          </label>
          <p className="text-[11px] text-slate-500">
            Aceita WebP, AVIF, PNG, JPG ou SVG. Converte automaticamente para WebP leve para prévia e download.
          </p>
        </div>
      </div>

      {error && (
        <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
          {error}
        </p>
      )}

      {optimized && (
        <div className="space-y-2 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs text-emerald-950">
          <p className="font-bold">
            Imagem otimizada ({optimized.format}): {(optimized.optimizedBytes / 1024).toFixed(1)} KB
            {optimized.originalBytes > optimized.optimizedBytes &&
              ` (antes ${(optimized.originalBytes / 1024).toFixed(1)} KB)`}
          </p>
          <p className="text-[11px] text-emerald-900">
            Como o GitHub Pages é estático, baixe o arquivo otimizado e envie para sua hospedagem externa (Cloudinary/Imgur) ou coloque na pasta{' '}
            <code>public/{suggestedFolder}/</code> do repositório.
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={downloadOptimized}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-600"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Baixar {optimized.suggestedFilename}</span>
            </button>
            <button
              type="button"
              onClick={applyOptimizedPath}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-white px-3 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>Usar caminho {suggestedFolder}/{optimized.suggestedFilename}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
