import { useState } from 'react';
import { ImageOff } from 'lucide-react';
import { resolveAssetUrl } from '../utils/assets';

interface SmartImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  imgClassName?: string;
  eager?: boolean;
}

export function SmartImage({
  src,
  alt,
  className = '',
  imgClassName = 'h-full w-full object-cover',
  eager = false,
}: SmartImageProps) {
  const [hasError, setHasError] = useState(false);
  const resolved = resolveAssetUrl(src);

  if (!src || hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-2 bg-slate-100 text-slate-400 ${className}`}
        role="img"
        aria-label={alt}
      >
        <ImageOff className="h-7 w-7 opacity-60" />
        <span className="px-3 text-center text-xs font-medium text-slate-500">
          Imagem indisponível
        </span>
      </div>
    );
  }

  return (
    <div className={`overflow-hidden ${className}`}>
      <img
        src={resolved}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        onError={() => setHasError(true)}
        className={imgClassName}
      />
    </div>
  );
}
