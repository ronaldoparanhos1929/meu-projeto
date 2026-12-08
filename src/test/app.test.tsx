import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from '../App';

describe('Storefront & Routing Integration', () => {
  it('renders the home page with Paranhos Personalizados brand, categories, and WhatsApp links', () => {
    window.history.pushState({}, '', '/');
    render(<App />);

    expect(screen.getAllByText(/Paranhos Personalizados/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/Categorias Principais/i)).toBeInTheDocument();
    expect(screen.getByText(/Produtos em Destaque/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Consulte pelo WhatsApp/i).length).toBeGreaterThan(0);
  });

  it('renders products catalog page', () => {
    window.history.pushState({}, '', '/produtos');
    render(<App />);
    expect(
      screen.getByRole('heading', { level: 1, name: /Todos os Produtos/i })
    ).toBeInTheDocument();
  });

  it('renders arts catalog page', () => {
    window.history.pushState({}, '', '/artes');
    render(<App />);
    expect(
      screen.getByRole('heading', { level: 1, name: /Catálogo de Artes/i })
    ).toBeInTheDocument();
  });

  it('renders product detail page with compatible arts section', () => {
    window.history.pushState({}, '', '/produto/caneca-branca-tradicional');
    render(<App />);

    expect(
      screen.getByRole('heading', { level: 1, name: /Caneca Branca Tradicional/i })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Artes compatíveis com Caneca Branca Tradicional/i)
    ).toBeInTheDocument();
  });

  it('renders art detail page with compatible product selector and illustrative preview', () => {
    window.history.pushState({}, '', '/arte/mae-amor-que-floresce');
    render(<App />);

    expect(
      screen.getByRole('heading', { level: 1, name: /Mãe, Amor que Floresce/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/Escolha em qual produto aplicar esta arte/i)).toBeInTheDocument();
    expect(screen.getByText(/Prévia ilustrativa da combinação/i)).toBeInTheDocument();
  });

  it('renders combinator page', () => {
    window.history.pushState({}, '', '/combinar');
    render(<App />);
    expect(
      screen.getByRole('heading', { level: 1, name: /Combinar Arte \+ Produto/i })
    ).toBeInTheDocument();
  });

  it('renders quote page', () => {
    window.history.pushState({}, '', '/orcamento');
    render(<App />);
    expect(
      screen.getByRole('heading', { level: 1, name: /Lista de Orçamento/i })
    ).toBeInTheDocument();
  });

  it('renders custom 404 page on unknown route', () => {
    window.history.pushState({}, '', '/rota-inexistente-teste');
    render(<App />);

    expect(screen.getByText(/Página não encontrada/i)).toBeInTheDocument();
  });

  it('renders Admin dashboard and Import/Export pages', async () => {
    window.history.pushState({}, '', '/admin');
    render(<App />);
    expect(
      await screen.findByText(/Como funciona a publicação no GitHub Pages/i)
    ).toBeInTheDocument();
  });

  it('renders Admin Import/Export page', async () => {
    window.history.pushState({}, '', '/admin/importar-exportar');
    render(<App />);
    expect(
      await screen.findByRole('heading', { name: /Importar \/ Exportar Catálogo/i })
    ).toBeInTheDocument();
  });
});
