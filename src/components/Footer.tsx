import { Link } from 'react-router-dom';
import { Instagram, LockKeyhole, MapPin, Clock, Sparkles } from 'lucide-react';
import { useCatalog } from '../hooks/useCatalog';
import { resolveAssetUrl } from '../utils/assets';
import { buildWhatsAppUrl } from '../utils/whatsapp';
import { WhatsAppIcon } from './WhatsAppIcon';

export function Footer() {
  const { data } = useCatalog();
  const productCategories = data.categories
    .filter((c) => c.kind === 'product' && c.active)
    .sort((a, b) => a.order - b.order)
    .slice(0, 6);

  const whatsUrl = buildWhatsAppUrl(
    data.settings.whatsappNumber,
    `Olá! Gostaria de solicitar um orçamento na ${data.settings.companyName}.`
  );

  return (
    <footer className="mt-16 border-t border-slate-200 bg-slate-900 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Marca */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-3">
              <img
                src={resolveAssetUrl(data.settings.logoUrl)}
                alt={data.settings.companyName}
                className="h-12 w-12 rounded-xl bg-white object-contain p-1"
              />
              <div>
                <p className="font-display text-lg font-extrabold text-white">
                  {data.settings.companyName}
                </p>
                <p className="text-xs text-brand-300">Sublimação &amp; Personalizados</p>
              </div>
            </Link>
            <p className="text-sm leading-relaxed text-slate-400">
              {data.settings.footerText}
            </p>
            <div className="flex flex-wrap gap-2.5 pt-1">
              <a
                href={whatsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-500"
              >
                <WhatsAppIcon className="h-4 w-4" />
                <span>WhatsApp</span>
              </a>
              <a
                href={data.settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-slate-800 px-4 py-2 text-xs font-bold text-white transition hover:bg-slate-700"
              >
                <Instagram className="h-4 w-4 text-pink-400" />
                <span>{data.settings.instagramHandle}</span>
              </a>
            </div>
          </div>

          {/* Navegação */}
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Navegação
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/" className="transition hover:text-white">
                  Página Inicial
                </Link>
              </li>
              <li>
                <Link to="/produtos" className="transition hover:text-white">
                  Catálogo de Produtos
                </Link>
              </li>
              <li>
                <Link to="/artes" className="transition hover:text-white">
                  Catálogo de Artes
                </Link>
              </li>
              <li>
                <Link to="/combinar" className="inline-flex items-center gap-1.5 text-brand-300 transition hover:text-white">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Combinar Arte + Produto</span>
                </Link>
              </li>
              <li>
                <Link to="/orcamento" className="transition hover:text-white">
                  Minha Lista de Orçamento
                </Link>
              </li>
            </ul>
          </div>

          {/* Categorias */}
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Categorias
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {productCategories.map((cat) => (
                <li key={cat.id}>
                  <Link
                    to={`/produtos?categoria=${cat.slug}`}
                    className="transition hover:text-white"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Atendimento */}
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Atendimento
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <WhatsAppIcon className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <div>
                  <p className="font-semibold text-white">WhatsApp Comercial</p>
                  <a
                    href={whatsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-emerald-300"
                  >
                    {data.settings.whatsappDisplay}
                  </a>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <Instagram className="mt-0.5 h-4 w-4 shrink-0 text-pink-400" />
                <div>
                  <p className="font-semibold text-white">Instagram</p>
                  <a
                    href={data.settings.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-pink-300"
                  >
                    {data.settings.instagramHandle}
                  </a>
                </div>
              </li>
              {data.settings.cityState && (
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" />
                  <span>{data.settings.cityState}</span>
                </li>
              )}
              {data.settings.businessHours && (
                <li className="flex items-start gap-2.5">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" />
                  <span>{data.settings.businessHours}</span>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-800 pt-8 text-xs text-slate-500 sm:flex-row">
          <p>
            © {new Date().getFullYear()} {data.settings.companyName}. Todos os direitos reservados.
          </p>
          <div className="flex items-center gap-4">
            <span>Vitrine Digital • Fechamento de pedidos pelo WhatsApp</span>
            <Link
              to="/admin"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-2.5 py-1 text-slate-300 transition hover:border-slate-500 hover:text-white"
            >
              <LockKeyhole className="h-3 w-3" />
              <span>Administração</span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
