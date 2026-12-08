import { Link } from 'react-router-dom';
import { Home, Package, Palette } from 'lucide-react';

export function NotFoundPage() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center justify-center px-4 py-20 text-center">
      <span className="rounded-full bg-brand-50 px-4 py-1.5 font-mono text-sm font-bold text-brand-700">
        Erro 404
      </span>
      <h1 className="mt-4 font-display text-3xl font-extrabold text-slate-900 sm:text-4xl">
        Página não encontrada
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
        O endereço que você acessou pode ter sido alterado ou não existe mais. Continue navegando pela vitrine da Paranhos Personalizados:
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-sm font-bold text-white hover:bg-brand-700"
        >
          <Home className="h-4 w-4" />
          <span>Ir para o Início</span>
        </Link>
        <Link
          to="/produtos"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50"
        >
          <Package className="h-4 w-4" />
          <span>Produtos</span>
        </Link>
        <Link
          to="/artes"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50"
        >
          <Palette className="h-4 w-4" />
          <span>Artes</span>
        </Link>
      </div>
    </div>
  );
}
