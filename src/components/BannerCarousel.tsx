import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import type { Banner } from '../types/catalog';
import { resolveAssetUrl } from '../utils/assets';

interface BannerCarouselProps {
  banners: Banner[];
}

export function BannerCarousel({ banners }: BannerCarouselProps) {
  const activeBanners = [...banners]
    .filter((b) => b.active)
    .sort((a, b) => a.order - b.order);

  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (activeBanners.length <= 1) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % activeBanners.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [activeBanners.length]);

  if (activeBanners.length === 0) return null;

  const safeIndex = index % activeBanners.length;
  const current = activeBanners[safeIndex];

  const prevSlide = () =>
    setIndex((prev) => (prev - 1 + activeBanners.length) % activeBanners.length);
  const nextSlide = () => setIndex((prev) => (prev + 1) % activeBanners.length);

  return (
    <section aria-label="Banners promocionais" className="relative overflow-hidden rounded-3xl shadow-md">
      <div className="relative min-h-[260px] w-full overflow-hidden bg-brand-900 sm:min-h-[340px]">
        <img
          src={resolveAssetUrl(current.image)}
          alt={current.title}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-slate-950/85 via-slate-900/65 to-slate-900/20"
          aria-hidden="true"
        />

        <div className="relative z-10 flex min-h-[260px] flex-col justify-center px-6 py-10 sm:min-h-[340px] sm:max-w-2xl sm:px-12">
          {current.badge && (
            <span className="mb-3 inline-flex w-fit items-center rounded-full bg-white/15 px-3.5 py-1 text-xs font-bold tracking-wide text-white backdrop-blur-sm">
              {current.badge}
            </span>
          )}
          <h2 className="font-display text-2xl font-extrabold leading-tight text-white sm:text-4xl">
            {current.title}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-100 sm:text-base">
            {current.subtitle}
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              to={current.ctaLink || '/produtos'}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-brand-800 shadow-sm transition-all hover:bg-brand-50"
            >
              <span>{current.ctaText || 'Ver catálogo'}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {activeBanners.length > 1 && (
          <>
            <button
              type="button"
              onClick={prevSlide}
              aria-label="Banner anterior"
              className="absolute left-3 top-1/2 z-20 -translate-y-1/2 rounded-full bg-black/35 p-2 text-white backdrop-blur-xs transition hover:bg-black/55"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={nextSlide}
              aria-label="Próximo banner"
              className="absolute right-3 top-1/2 z-20 -translate-y-1/2 rounded-full bg-black/35 p-2 text-white backdrop-blur-xs transition hover:bg-black/55"
            >
              <ChevronRight className="h-5 w-5" />
            </button>

            <div className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2">
              {activeBanners.map((b, i) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`Ir para banner ${i + 1}`}
                  className={`h-2.5 rounded-full transition-all ${
                    i === safeIndex ? 'w-7 bg-white' : 'w-2.5 bg-white/45 hover:bg-white/75'
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
