# Vitrine Digital — Paranhos Personalizados

Vitrine digital profissional, responsiva e preparada para o **GitHub Pages** (Fase 1) com arquitetura escalável para futura migração para backend e banco de dados (Fase 2).

## Principais Funcionalidades

- **Página Inicial Dinâmica**: Banners configuráveis, categorias principais, destaques, mais vendidos, promoções, novidades, catálogo de artes, integração com Instagram (`@paranhospersonalizados`) e WhatsApp (`(71) 99104-4482`).
- **Relacionamento Bidirecional Arte + Produto**:
  - **Opção A (Começar pelo Produto)**: Escolha um modelo de caneca (Branca, Preta, Mágica, Alça Coração, Glitter, Marmorizada, Perolada, Cromada, Neon, Com Colher, Cafezinho, etc.) e veja as artes compatíveis.
  - **Opção B (Começar pela Arte)**: Navegue por datas comemorativas, profissões e temas e visualize em quais modelos de canecas e produtos a arte pode ser aplicada.
  - **Opção C (Combinador Interativo `/combinar`)**: Prévia ilustrativa de referência combinando arte + produto com envio imediato pelo WhatsApp ou adição à Lista de Orçamento (`/orcamento`).
- **Sistema de Preços e Promoções**: Preço normal, preço promocional com cálculo automático de desconto, tabela de preços por quantidade, quantidade mínima e fallback honesto **"Consulte pelo WhatsApp"** quando não houver preço cadastrado.
- **Busca Inteligente Global**: Busca tolerante a acentos por produto, modelo, código, arte, tema, profissão e palavras-chave.
- **Painel Administrativo (`/admin`)**:
  - Cadastro, edição, ativação/desativação e destaque de **Produtos**, **Artes**, **Banners**, **Categorias/Segmentos** e **Configurações**.
  - **Importação/Exportação de Planilhas (`.xlsx` e `.csv`)**: download de modelos, prévia antes de importar, validação de campos obrigatórios e códigos duplicados, confirmação antes de atualizar registros existentes e relatório de importação.
  - **Otimização de Imagens**: aceita links externos (Cloudinary, ImageKit, Imgur) ou seleção local com conversão para WebP otimizado.

---

## Como Funciona a Administração no GitHub Pages (Fase 1)

Como o GitHub Pages hospeda apenas arquivos estáticos (sem banco de dados), o painel `/admin` salva suas alterações no **rascunho local do navegador (`localStorage`)** para que você visualize e teste tudo imediatamente.

Para publicar as alterações para todos os seus clientes:

1. Acesse `/admin` no navegador e faça todas as alterações desejadas (produtos, artes, preços, banners, importação de planilha).
2. Clique em **"Baixar Pacote ZIP para Publicar"** no topo do painel administrativo.
3. Extraia os arquivos de dentro da pasta `src/data/` do ZIP (`products.json`, `arts.json`, `categories.json`, `banners.json`, `settings.json`).
4. Substitua os arquivos correspondentes na pasta `src/data/` do seu repositório no GitHub.
5. Caso tenha adicionado imagens locais otimizadas, salve-as em `public/images/` ou `public/banners/` (ou utilize links externos como Cloudinary/ImageKit para manter o repositório leve).
6. Faça `commit` e `push` na branch `main`. O workflow `.github/workflows/deploy.yml` recompila e publica automaticamente no GitHub Pages.

> **Nota sobre demonstração:** Os itens iniciais marcados como `isDemo: true` servem para demonstrar a navegação e os modelos disponíveis, sem preços fictícios. Você pode removê-los em 1 clique pelo botão **"Limpar Demo"** no painel `/admin`.

---

## Como Rodar Localmente

```bash
npm install
npm run dev
```

Para executar os testes automatizados e o build de produção:

```bash
npm test
npm run build
```

---

## Publicação no GitHub Pages

1. Crie um repositório no GitHub e envie este projeto para a branch `main`.
2. No GitHub, acesse **Settings → Pages** e em **Build and deployment → Source** selecione **GitHub Actions**.
3. O workflow `.github/workflows/deploy.yml` detecta automaticamente o nome do repositório (`VITE_BASE_PATH=/${{ github.event.repository.name }}/`) e publica o site.
4. Se usar domínio próprio futuramente, altere `VITE_BASE_PATH` para `/`.

---

## Arquitetura Preparada para Fase 2 (VPS + Backend)

A camada de acesso a dados fica isolada em `src/services/catalogService.ts` com a interface `CatalogRepository`, separada dos componentes visuais e das páginas. Para evoluir para backend com API REST/GraphQL, banco de dados e autenticação real, basta substituir o adaptador estático sem refazer a vitrine.
