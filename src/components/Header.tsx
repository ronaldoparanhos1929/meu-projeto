import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  Instagram,
  Menu,
  Settings,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react';
import { useCatalog } from '../hooks/useCatalog';
import { useQuote } from '../hooks/useQuote';
import { resolveAssetUrl } from '../utils/assets';
import { buildWhatsAppUrl } from '../utils/whatsapp';
import { GlobalSearchBar } from './GlobalSearchBar';
import { WhatsAppIcon } from './WhatsAppIcon';

export function Header() {
  const { data } = useCatalog();
  const { totalCount } = useQuote();
  const [mobileOpen, setMobileOpen] = useState(false);

  const whatsUrl = buildWhatsAppUrl(
    data.settings.whatsappNumber,
    `Olá! Vim pelo site da ${data.settings.companyName} e gostaria de fazer um orçamento.`
  );

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
      isActive
        ? 'bg-brand-50 text-brand-700'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      {/* Barra superior informativa */}
      <div className="bg-brand-700 text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-1.5 text-xs sm:px-6">
          <p className="truncate font-medium">
            {data.settings.tagline}
          </p>
          <div className="flex items-center gap-4">
            <a
              href={data.settings.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-brand-100 hover:text-white"
            >
              <Instagram className="h-3.5 w-3.5" />
              <span>{data.settings.instagramHandle}</span>
            </a>
            <a
              href={whatsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-1 font-semibold text-emerald-200 hover:text-white sm:inline-flex"
            >
              <WhatsAppIcon className="h-3.5 w-3.5" />
              <span>{data.settings.whatsappDisplay}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Cabeçalho principal */}
      <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6">
        <div className="flex items-center justify-between gap-3">
          <Link to="/" className="flex shrink-0 items-center gap-3">
            <img
              src={resolveAssetUrl(data.settings.logoUrl)}
              alt={`Logotipo ${data.settings.companyName}`}
              className="h-11 w-11 rounded-xl border border-slate-100 bg-white object-contain p-0.5 shadow-xs sm:h-12 sm:w-12"
            />
            <div className="leading-tight">
              <span className="block font-display text-base font-extrabold tracking-tight text-brand-800 sm:text-lg">
                {data.settings.companyName}
              </span>
              <span className="hidden text-[11px] font-medium text-slate-500 sm:block">
                Vitrine Digital • Personalizados
              </span>
            </div>
          </Link>

          <GlobalSearchBar className="hidden max-w-md flex-1 lg:block" />

          <div className="flex items-center gap-2">
            <Link
              to="/combinar"
              className="hidden items-center gap-1.5 rounded-xl bg-brand-50 px-3 py-2 text-xs font-bold text-brand-700 transition hover:bg-brand-100 sm:inline-flex"
            >
              <Sparkles className="h-4 w-4 text-accent-pink" />
              <span>Combinar Arte + Caneca</span>
            </Link>

            <Link
              to="/orcamento"
              aria-label="Minha lista de orçamento"
              className="relative inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-brand-300 hover:text-brand-700"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden sm:inline">Orçamento</span>
              {totalCount > 0 && (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-accent-pink px-1.5 text-[11px] font-bold text-white">
                  {totalCount}
                </span>
              )}
            </Link>

            <a
              href={whatsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-emerald-500 md:inline-flex"
            >
              <WhatsAppIcon className="h-4 w-4" />
              <span>WhatsApp</span>
            </a>

            <Link
              to="/admin"
              title="Painel Administrativo"
              aria-label="Painel Administrativo"
              className="hidden rounded-xl border border-slate-200 p-2 text-slate-500 transition hover:border-brand-300 hover:bg-slate-50 hover:text-brand-700 md:inline-flex"
            >
              <Settings className="h-4 w-4" />
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'}
              aria-expanded={mobileOpen}
              className="inline-flex rounded-xl border border-slate-200 p-2 text-slate-700 lg:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Busca mobile/tablet */}
        <div className="mt-3 lg:hidden">
          <GlobalSearchBar />
        </div>

        {/* Menu desktop */}
        <nav aria-label="Navegação principal" className="mt-3 hidden items-center gap-1 border-t border-slate-100 pt-2.5 lg:flex">
          <NavLink to="/" end className={navLinkClass}>
            Início
          </NavLink>
          <NavLink to="/produtos" className={navLinkClass}>
            Catálogo de Produtos
          </NavLink>
          <NavLink to="/produtos?categoria=canecas" className={() => 'rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900'}>
            Canecas
          </NavLink>
          <NavLink to="/artes" className={navLinkClass}>
            Catálogo de Artes
          </NavLink>
          <NavLink to="/combinar" className={navLinkClass}>
            Arte + Produto
          </NavLink>
          <NavLink to="/orcamento" className={navLinkClass}>
            Solicitar Orçamento
          </NavLink>
        </nav>
      </div>

      {/* Menu mobile */}
      {mobileOpen && (
        <nav
          aria-label="Menu mobile"
          className="border-t border-slate-200 bg-white px-4 py-4 lg:hidden"
        >
          <div className="flex flex-col gap-1">
            <NavLink to="/" end onClick={() => setMobileOpen(false)} className={navLinkClass}>
              Início
            </NavLink>
            <NavLink to="/produtos" onClick={() => setMobileOpen(false)} className={navLinkClass}>
              Catálogo de Produtos
            </NavLink>
            <NavLink to="/artes" onClick={() => setMobileOpen(false)} className={navLinkClass}>
              Catálogo de Artes
            </NavLink>
            <NavLink to="/combinar" onClick={() => setMobileOpen(false)} className={navLinkClass}>
              Combinar Arte + Produto
            </NavLink>
            <NavLink to="/orcamento" onClick={() => setMobileOpen(false)} className={navLinkClass}>
              Lista de Orçamento ({totalCount})
            </NavLink>
            <NavLink to="/admin" onClick={() => setMobileOpen(false)} className={navLinkClass}>
              Painel Administrativo
            </NavLink>
            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3">
              <a
                href={whatsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2.5 text-xs font-bold text-white"
              >
                <WhatsAppIcon className="h-4 w-4" />
                <span>WhatsApp</span>
              </a>
              <a
                href={data.settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-bold text-slate-700"
              >
                <Instagram className="h-4 w-4 text-accent-pink" />
                <span>Instagram</span>
              </a>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
