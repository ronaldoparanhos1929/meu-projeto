import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';

interface HorizontalCarouselProps {
  title: string;
  subtitle?: string;
  viewAllLink?: string;
  viewAllLabel?: string;
  itemCount: number;
  children: React.ReactNode;
}

export function HorizontalCarousel({
  title,
  subtitle,
  viewAllLink,
  viewAllLabel = 'Ver todos',
  itemCount,
  children,
}: HorizontalCarouselProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  // Nunca exibir carrosséis vazios
  if (itemCount === 0) return null;

  const scroll = (direction: 'left' | 'right') => {
    const el = scrollRef.current;
    if (!el) return;
    const distance = Math.max(280, el.clientWidth * 0.75);
    el.scrollBy({
      left: direction === 'left' ? -distance : distance,
      behavior: 'smooth',
    });
  };

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
            {title}
          </h2>
          {subtitle && <p className="mt-1 text-sm text-slate-600">{subtitle}</p>}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => scroll('left')}
            aria-label={`Rolar ${title} para a esquerda`}
            className="hidden rounded-xl border border-slate-200 bg-white p-2 text-slate-600 transition hover:border-brand-300 hover:text-brand-700 sm:inline-flex"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => scroll('right')}
            aria-label={`Rolar ${title} para a direita`}
            className="hidden rounded-xl border border-slate-200 bg-white p-2 text-slate-600 transition hover:border-brand-300 hover:text-brand-700 sm:inline-flex"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          {viewAllLink && (
            <Link
              to={viewAllLink}
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-50 px-3.5 py-2 text-xs font-bold text-brand-700 transition hover:bg-brand-100"
            >
              <span>{viewAllLabel}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </div>

      <div
        ref={scrollRef}
        className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2"
      >
        {children}
      </div>
    </section>
  );
}
