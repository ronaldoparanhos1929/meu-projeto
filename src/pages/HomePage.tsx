import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Instagram,
  Layers,
  MessageCircle,
  Package,
  Palette,
  Sparkles,
} from 'lucide-react';
import { ArtCard } from '../components/ArtCard';
import { BannerCarousel } from '../components/BannerCarousel';
import { HorizontalCarousel } from '../components/HorizontalCarousel';
import { ProductCard } from '../components/ProductCard';
import { SmartImage } from '../components/SmartImage';
import { WhatsAppIcon } from '../components/WhatsAppIcon';
import { useCatalog } from '../hooks/useCatalog';
import { buildWhatsAppUrl } from '../utils/whatsapp';

export function HomePage() {
  const { data, demoCounts } = useCatalog();
  const activeProducts = data.products.filter((p) => p.active);
  const activeArts = data.arts.filter((a) => a.active);

  const productCategories = data.categories
    .filter((c) => c.kind === 'product' && c.active && c.showOnHome)
    .sort((a, b) => a.order - b.order);

  const artCategories = data.categories
    .filter((c) => c.kind === 'art' && c.active && c.showOnHome)
    .sort((a, b) => a.order - b.order);

  const catNameMap = new Map(data.categories.map((c) => [c.id, c.name]));

  const featuredProducts = activeProducts.filter((p) => p.isFeatured);
  const bestsellerProducts = activeProducts.filter((p) => p.isBestseller);
  const promoProducts = activeProducts.filter(
    (p) => p.isPromoActive && p.price != null && p.promoPrice != null && p.promoPrice < p.price
  );
  const newProducts = activeProducts.filter((p) => p.isNew);
  const popularArts = activeArts.filter((a) => a.isPopular || a.isFeatured);

  const whatsGeneral = buildWhatsAppUrl(
    data.settings.whatsappNumber,
    `Olá! Vi a vitrine da ${data.settings.companyName} e gostaria de solicitar um orçamento personalizado.`
  );

  return (
    <div className="space-y-14 pb-8">
      {/* Aviso discreto de demonstração quando houver itens demo */}
      {demoCounts.total > 0 && data.settings.showDemoNotice && (
        <div className="border-b border-amber-200 bg-amber-50/90">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 text-xs text-amber-900 sm:px-6">
            <p>
              <strong>Modo vitrine demonstrativa:</strong> os itens marcados como{' '}
              <span className="font-semibold">Demonstração</span> exibem ilustrações e não possuem
              preços inventados (&ldquo;Consulte pelo WhatsApp&rdquo;). Você pode gerenciar tudo no{' '}
              <Link to="/admin" className="font-bold underline hover:text-amber-700">
                Painel Administrativo
              </Link>
              .
            </p>
          </div>
        </div>
      )}

      {/* Hero + Carrossel de Banners */}
      <section className="mx-auto max-w-7xl px-4 pt-6 sm:px-6">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-5">
            <span className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-3.5 py-1.5 text-xs font-bold text-brand-700">
              <Sparkles className="h-3.5 w-3.5 text-accent-pink" />
              Canecas &amp; Presentes Personalizados
            </span>
            <h1 className="font-display text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl lg:text-[2.6rem]">
              {data.settings.heroHeadline}
            </h1>
            <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
              {data.settings.heroSubheadline}
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                to="/produtos"
                className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-brand-700"
              >
                <Package className="h-4 w-4" />
                <span>Ver Produtos</span>
              </Link>
              <Link
                to="/artes"
                className="inline-flex items-center gap-2 rounded-xl border border-brand-200 bg-white px-5 py-3 text-sm font-bold text-brand-700 transition hover:bg-brand-50"
              >
                <Palette className="h-4 w-4 text-accent-pink" />
                <span>Explorar Artes</span>
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-xs font-medium text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Fechamento direto no WhatsApp
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Combine arte + modelo de caneca
              </span>
            </div>
          </div>

          <div className="lg:col-span-7">
            <BannerCarousel banners={data.banners} />
          </div>
        </div>
      </section>

      {/* Fluxo Arte + Produto em destaque */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid gap-4 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-7 md:grid-cols-3">
          <Link
            to="/produtos?categoria=canecas"
            className="group flex items-start gap-4 rounded-2xl border border-slate-100 bg-slate-50/70 p-4 transition hover:border-brand-300 hover:bg-brand-50/40"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white">
              <Package className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-brand-600">
                Opção A
              </p>
              <h2 className="font-display text-base font-bold text-slate-900 group-hover:text-brand-700">
                Comece pelo Produto
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Escolha o modelo de caneca (branca, preta, mágica, coração...) e veja as artes compatíveis.
              </p>
            </div>
          </Link>

          <Link
            to="/artes"
            className="group flex items-start gap-4 rounded-2xl border border-slate-100 bg-slate-50/70 p-4 transition hover:border-pink-300 hover:bg-pink-50/30"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent-pink text-white">
              <Palette className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-accent-pink">
                Opção B
              </p>
              <h2 className="font-display text-base font-bold text-slate-900 group-hover:text-accent-pink">
                Comece pela Arte
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Navegue por temas, datas comemorativas e profissões e veja em quais produtos aplicar.
              </p>
            </div>
          </Link>

          <Link
            to="/combinar"
            className="group flex items-start gap-4 rounded-2xl border border-brand-100 bg-brand-50/50 p-4 transition hover:border-brand-400 hover:bg-brand-50"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-white">
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
                Opção C
              </p>
              <h2 className="font-display text-base font-bold text-slate-900 group-hover:text-brand-700">
                Combinador Interativo
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Teste a arte no produto em uma prévia ilustrativa e envie tudo pronto pelo WhatsApp.
              </p>
            </div>
          </Link>
        </div>
      </section>

      {/* Categorias Principais */}
      {productCategories.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
                Categorias Principais
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Canecas de diversos modelos e presentes personalizados para todas as ocasiões.
              </p>
            </div>
            <Link
              to="/produtos"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-700 hover:text-brand-800"
            >
              <span>Ver catálogo completo</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4">
            {productCategories.map((cat) => (
              <Link
                key={cat.id}
                to={`/produtos?categoria=${cat.slug}`}
                className="group flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-xs transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md"
              >
                <SmartImage
                  src={cat.image}
                  alt={cat.name}
                  className="h-14 w-14 shrink-0 rounded-xl bg-slate-50"
                  imgClassName="h-full w-full object-cover"
                />
                <div className="min-w-0">
                  <h3 className="truncate font-display text-sm font-bold text-slate-900 group-hover:text-brand-700 sm:text-base">
                    {cat.name}
                  </h3>
                  <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">
                    {cat.subcategories.length > 0
                      ? `${cat.subcategories.length} opções`
                      : 'Ver produtos'}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Produtos em Destaque */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <HorizontalCarousel
          title="Produtos em Destaque"
          subtitle="Nossos modelos mais procurados para personalização."
          viewAllLink="/produtos"
          viewAllLabel="Ver todos os produtos"
          itemCount={featuredProducts.length}
        >
          {featuredProducts.map((product) => (
            <div key={product.id} className="w-[270px] shrink-0 snap-start sm:w-[290px]">
              <ProductCard product={product} categoryName={catNameMap.get(product.categoryId)} />
            </div>
          ))}
        </HorizontalCarousel>
      </div>

      {/* Promoções (só aparece quando existirem promoções ativas) */}
      {promoProducts.length > 0 && (
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <HorizontalCarousel
            title="Promoções Especiais"
            subtitle="Aproveite condições promocionais ativas no catálogo."
            viewAllLink="/produtos?promocao=1"
            viewAllLabel="Ver promoções"
            itemCount={promoProducts.length}
          >
            {promoProducts.map((product) => (
              <div key={product.id} className="w-[270px] shrink-0 snap-start sm:w-[290px]">
                <ProductCard product={product} categoryName={catNameMap.get(product.categoryId)} />
              </div>
            ))}
          </HorizontalCarousel>
        </div>
      )}

      {/* Mais Vendidos */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <HorizontalCarousel
          title="Mais Vendidos"
          subtitle="Modelos favoritos dos clientes da Paranhos Personalizados."
          viewAllLink="/produtos?categoria=canecas"
          viewAllLabel="Ver canecas"
          itemCount={bestsellerProducts.length}
        >
          {bestsellerProducts.map((product) => (
            <div key={product.id} className="w-[270px] shrink-0 snap-start sm:w-[290px]">
              <ProductCard product={product} categoryName={catNameMap.get(product.categoryId)} />
            </div>
          ))}
        </HorizontalCarousel>
      </div>

      {/* Novidades */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <HorizontalCarousel
          title="Novidades"
          subtitle="Acabamentos especiais e novas opções personalizáveis."
          viewAllLink="/produtos"
          itemCount={newProducts.length}
        >
          {newProducts.map((product) => (
            <div key={product.id} className="w-[270px] shrink-0 snap-start sm:w-[290px]">
              <ProductCard product={product} categoryName={catNameMap.get(product.categoryId)} />
            </div>
          ))}
        </HorizontalCarousel>
      </div>

      {/* Categorias de Artes + Artes Populares */}
      <section className="bg-gradient-to-b from-brand-50/70 to-slate-50 py-12">
        <div className="mx-auto max-w-7xl space-y-10 px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-accent-pink">
                Catálogo de Artes Organizado
              </span>
              <h2 className="mt-1 font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
                Escolha por Tema, Profissão ou Data Especial
              </h2>
              <p className="mt-1 max-w-2xl text-sm text-slate-600">
                Cada arte pode ser aplicada em diversos modelos de canecas e outros produtos personalizados.
              </p>
            </div>
            <Link
              to="/artes"
              className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-brand-700"
            >
              <span>Abrir Galeria de Artes</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {artCategories.length > 0 && (
            <div className="grid gap-4 md:grid-cols-3">
              {artCategories.map((cat) => (
                <div
                  key={cat.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs"
                >
                  <div>
                    <h3 className="font-display text-lg font-bold text-slate-900">{cat.name}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">{cat.description}</p>
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {cat.subcategories.slice(0, 8).map((sub) => (
                        <Link
                          key={sub}
                          to={`/artes?categoria=${cat.slug}&tema=${encodeURIComponent(sub)}`}
                          className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:bg-brand-100 hover:text-brand-800"
                        >
                          {sub}
                        </Link>
                      ))}
                    </div>
                  </div>
                  <Link
                    to={`/artes?categoria=${cat.slug}`}
                    className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-brand-700 hover:text-brand-800"
                  >
                    <span>Explorar {cat.name}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ))}
            </div>
          )}

          <HorizontalCarousel
            title="Artes em Destaque"
            subtitle="Clique em qualquer arte para visualizar os modelos compatíveis."
            viewAllLink="/artes"
            viewAllLabel="Ver todas as artes"
            itemCount={popularArts.length}
          >
            {popularArts.map((art) => (
              <div key={art.id} className="w-[270px] shrink-0 snap-start sm:w-[290px]">
                <ArtCard art={art} categoryName={catNameMap.get(art.categoryId)} />
              </div>
            ))}
          </HorizontalCarousel>
        </div>
      </section>

      {/* Seção Instagram + Chamada de Orçamento */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Chamada Orçamento WhatsApp */}
          <div className="flex flex-col justify-between rounded-3xl bg-gradient-to-br from-brand-700 via-brand-800 to-slate-900 p-7 text-white shadow-md sm:p-9 lg:col-span-7">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-brand-100">
                <MessageCircle className="h-3.5 w-3.5" />
                Atendimento Personalizado
              </span>
              <h2 className="font-display text-2xl font-extrabold sm:text-3xl">
                {data.settings.quoteCalloutTitle}
              </h2>
              <p className="max-w-xl text-sm leading-relaxed text-brand-100/90 sm:text-base">
                {data.settings.quoteCalloutText}
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={whatsGeneral}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-400"
              >
                <WhatsAppIcon className="h-5 w-5" />
                <span>Chamar no WhatsApp ({data.settings.whatsappDisplay})</span>
              </a>
              <Link
                to="/combinar"
                className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-5 py-3 text-sm font-bold text-white backdrop-blur-xs transition hover:bg-white/25"
              >
                <span>Montar Combinação</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Instagram */}
          <div className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-7 shadow-sm sm:p-9 lg:col-span-5">
            <div className="space-y-3">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-amber-500 via-pink-500 to-purple-600 text-white shadow-sm">
                <Instagram className="h-6 w-6" />
              </div>
              <h2 className="font-display text-2xl font-extrabold text-slate-900">
                Acompanhe nosso Instagram
              </h2>
              <p className="text-sm leading-relaxed text-slate-600">
                Veja novidades, bastidores de produção e ideias de presentes personalizados em{' '}
                <strong className="text-slate-900">{data.settings.instagramHandle}</strong>.
              </p>
            </div>

            <div className="mt-6">
              <a
                href={data.settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-slate-800"
              >
                <Instagram className="h-4 w-4 text-pink-400" />
                <span>Seguir {data.settings.instagramHandle}</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
