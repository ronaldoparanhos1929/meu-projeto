/**
 * Resolve asset URLs safely across local dev, custom domains, and GitHub Pages subpaths.
 */
export function resolveAssetUrl(pathOrUrl: string | undefined | null): string {
  if (!pathOrUrl) {
    return `${import.meta.env.BASE_URL}images/logo.png`;
  }
  const trimmed = pathOrUrl.trim();
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('blob:')
  ) {
    return trimmed;
  }
  const cleanPath = trimmed.replace(/^\/+/, '');
  return `${import.meta.env.BASE_URL}${cleanPath}`;
}

export interface ImageValidationResult {
  valid: boolean;
  error?: string;
}

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/svg+xml'];
const MAX_INPUT_BYTES = 12 * 1024 * 1024; // 12 MB antes da otimização

export function validateImageFile(file: File): ImageValidationResult {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return {
      valid: false,
      error: 'Formato não suportado. Use WebP, AVIF, PNG, JPG ou SVG.',
    };
  }
  if (file.size > MAX_INPUT_BYTES) {
    return {
      valid: false,
      error: 'Arquivo muito grande (máximo 12 MB antes da otimização).',
    };
  }
  return { valid: true };
}

export function isValidImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('images/') || trimmed.startsWith('/images/') || trimmed.startsWith('banners/')) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export interface OptimizedImageResult {
  previewDataUrl: string;
  optimizedBlob: Blob | null;
  suggestedFilename: string;
  originalBytes: number;
  optimizedBytes: number;
  format: string;
  width: number;
  height: number;
}

/**
 * Converte e redimensiona uma imagem local no navegador para WebP (ou mantém SVG)
 * para pré-visualização e download otimizado antes de hospedar ou subir no GitHub.
 */
export async function optimizeLocalImage(
  file: File,
  maxDimension = 1200,
  quality = 0.84
): Promise<OptimizedImageResult> {
  const baseName = file.name.replace(/\.[^.]+$/, '').toLowerCase().replace(/[^a-z0-9-_]+/g, '-');

  if (file.type === 'image/svg+xml') {
    const dataUrl = await readFileAsDataUrl(file);
    return {
      previewDataUrl: dataUrl,
      optimizedBlob: file,
      suggestedFilename: `${baseName}.svg`,
      originalBytes: file.size,
      optimizedBytes: file.size,
      format: 'SVG',
      width: 0,
      height: 0,
    };
  }

  const dataUrl = await readFileAsDataUrl(file);
  const img = await loadHtmlImage(dataUrl);
  const ratio = Math.min(1, maxDimension / Math.max(img.width, img.height));
  const targetW = Math.max(1, Math.round(img.width * ratio));
  const targetH = Math.max(1, Math.round(img.height * ratio));

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return {
      previewDataUrl: dataUrl,
      optimizedBlob: file,
      suggestedFilename: file.name,
      originalBytes: file.size,
      optimizedBytes: file.size,
      format: file.type,
      width: img.width,
      height: img.height,
    };
  }

  ctx.drawImage(img, 0, 0, targetW, targetH);

  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob((b) => resolve(b), 'image/webp', quality);
  });

  if (!blob) {
    return {
      previewDataUrl: dataUrl,
      optimizedBlob: file,
      suggestedFilename: file.name,
      originalBytes: file.size,
      optimizedBytes: file.size,
      format: file.type,
      width: img.width,
      height: img.height,
    };
  }

  const optimizedUrl = await readBlobAsDataUrl(blob);
  return {
    previewDataUrl: optimizedUrl,
    optimizedBlob: blob,
    suggestedFilename: `${baseName}.webp`,
    originalBytes: file.size,
    optimizedBytes: blob.size,
    format: 'WebP',
    width: targetW,
    height: targetH,
  };
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Falha ao ler arquivo de imagem.'));
    reader.readAsDataURL(file);
  });
}

function readBlobAsDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Falha ao processar imagem otimizada.'));
    reader.readAsDataURL(blob);
  });
}

function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Não foi possível decodificar a imagem.'));
    img.src = src;
  });
}
