# Changelog

## [Atualização Recente] - Portabilidade de Melhorias de Boilerplate do `escudo-website`

### Adicionado
- **Conversão MDX Pré-AST (`libs/mdx.ts` e `style/markdown.css`)**: Implementação de `transformMarkdownTables` (conversão de tabelas Markdown em estrutura HTML responsiva com alinhamento de colunas e suporte a formatação inline) e `transformMarkdownSources` (wrapper `.markdown-sources` parametrizado via `dictionary.post.sourcesLabel` com truncamento em 1 linha), além de `parsePostDate` resiliente a múltiplos locales.
- **Suporte a Múltiplos Autores**: Interpretação de múltiplos autores separados por vírgula em `author` ou via array `authors` em `libs/mdx.ts`, refletida em `app/[slug]/page.tsx` (com links clicáveis para cada autor), `app/author/[slug]/page.tsx`, OpenGraph, JSON-LD e `app/rss.xml/route.ts`.
- **Componentes MDX e Galeria Visual**: Adição de `components/mdx-components.tsx`, `components/image-grid.tsx`, `components/image-lightbox.tsx` (`<dialog>` nativo com navegação por teclado), `components/gallery-grid.tsx`, `libs/gallery.ts`, `resources/gallery.ts`, rota `app/gallery/page.tsx` e script de desenvolvimento `scripts/download-images.js` (`npm run download:images`).
- **Fluxo Completo e Seguro de Newsletter**: Adição de `libs/newsletter.ts`, endpoints `POST /api/newsletter` e `POST /api/unsubscribe` com validação criptográfica AES-256-CBC, página `app/unsubscribe/page.tsx` (com suporte a `?email=`), script `scripts/generate-newsletter-keys.mjs` e modelo `.env.example`.
- **Layout, Navegação e Componentes Utilitários**: Criação de `components/base.tsx`, `components/header-nav.tsx` (destaque de rota ativa via `usePathname()` e links centralizados em `headerNavigation`), `components/render-various-posts.tsx`, `components/temporary-display.tsx` (exibição agendada por janela temporal), `resources/resources-content.ts` (`SidebarResources`) e página 404 nativa em `app/not-found.tsx`.
- **Atalhos de IDE (`.run/`)**: Inclusão de `.run/update.run.xml` e `.run/upgrade_deps.run.xml`.

### Modificado
- **Newsletter (`components/newsletter.tsx`)**: Refatorado para suportar `mode="subscribe" | "unsubscribe"`, validação regex de e-mail, campo *honeypot* (`company`), estados de interface (`idle`, `loading`, `success`, `error`) e envio do token `NEXT_PUBLIC_HASH_VALIDATION_TRANSACTION`.
- **SEO, OpenGraph e Sitemap (`app/layout.tsx`, `app/sitemap.ts`)**: Inclusão de metadados globais `openGraph` (com `locale` normalizado com `_`) e `twitter` no layout raiz; validação estrita de datas com `.isValid()` e inclusão da rota `/gallery` no sitemap.
- **Páginas e Componentes**: Migração de todas as páginas para o wrapper `<Base>`, eliminação de strings *hardcoded* em `privacy`, `authors`, `collection`, `author` e `page-heading` (breadcrumbs via `dictionary.ts`), tooltips no `SocialShare`, `query.trim()` no `SearchModal`, `line-clamp-3` nos cards e destaques, desempate alfabético nos tópicos da `Sidebar`, `flex-wrap` mobile no `Footer`, imagem de capa em maior resolução no post e `--no-edit` no script `sync:version`.
- **Configuração e Documentação**: Atualização de `next.config.ts` (`reactStrictMode` e `images.remotePatterns`), `.gitignore` (rastreando `.env.example`), `AGENTS.md`, `README.md`, `docs/ARCHITECTURE.md`, `docs/BUSINESS-RULES.md` e `docs/CODING-GUIDELINES.md`.

### Corrigido
- **Compatibilidade ESLint + TypeScript 7 (`package.json`, `package-lock.json`, `commitlint.config.js`, `types/moment-locale.d.ts`)**: Aplicado o setup oficial *side-by-side* do Next.js 16 / TypeScript 7 com `@typescript/native: "npm:typescript@^7.1.2"` (mantendo o compilador nativo `tsc` v7 para type-check) e `typescript: "npm:@typescript/typescript6@^6.0.2"` (fornecendo a Compiler API v6 para `typescript-eslint` e `eslint-config-next`). Adicionada declaração de módulo `types/moment-locale.d.ts` (`declare module 'moment/locale/*'`) para atender `noUncheckedSideEffectImports` do TypeScript 6 no `next build`, e corrigido o warning `import/no-anonymous-default-export` em `commitlint.config.js`.

## [Atualização Recente] - Isolamento do `semantic-release` no CI e Limpeza de Dependências

### Modificado
- **Dependências (`package.json` e `package-lock.json`)**: Removidos `semantic-release`, os plugins `@semantic-release/*` e `overrides.npm`, reduzindo as vulnerabilidades do `npm audit` de 17 para 2 moderadas (provenientes de `postcss-selector-parser` via `@tailwindcss/typography`).
- **Workflow de Release (`.github/workflows/auto-version.yaml`)**: Atualizado para usar `node-version-file: 'package.json'` (`engines.node: "^26.13"`), removido `npm ci` e migrada a execução para `npx --yes -p semantic-release -p @semantic-release/changelog semantic-release`.
- **Documentação (`docs/AUTOMATIC-VERSIONING.md`)**: Atualizada para refletir o novo fluxo de release isolado no CI.

## [Atualização Recente] - Internacionalização (i18n) e Centralização de Textos

### Adicionado
- **Dicionário Centralizado**: Criação do arquivo `resources/dictionary.ts` para armazenar todas as pequenas strings (textos da interface) do projeto de forma centralizada e estruturada.
- **Conteúdos Base em Markdown**: Criação dos arquivos `.md` independentes (`about.md`, `privacy.md` e `guide.md`) dentro da pasta `resources` para extrair e gerenciar grandes blocos de textos, separados da interface visual.

### Modificado
- **Componentes e Páginas Dinâmicos**: Refatoração de todos os componentes (Header, Footer, Sidebar, Newsletter, Modais de Busca) e páginas principais (Home, About, Privacy, Postagens) para consumirem os textos via propriedades do dicionário ou leitura direta dos arquivos `.md` utilizando a API nativa `fs` e `MDXRemote`, eliminando *hardcoded strings*. Isso prepara totalmente a fundação do projeto para a implementação de múltiplos idiomas (i18n).

## [Atualização Recente] - Sistema de Autores e Navegação de Posts

### Adicionado
- **Sistema de Autores**:
  - Configuração centralizada de autores em `libs/authors.ts`.
  - Página de diretório de autores em `/authors`.
  - Páginas individuais dinâmicas para cada autor em `/author/[slug]`, listando apenas os posts criados por eles.
- **Navegação de Posts**:
  - Adicionado links de navegação para o "Post Anterior" e "Próximo Post" ao final de cada leitura de post (`/[slug]`).
- **Botão de Compartilhamento**:
  - Criação do componente `ShareButton` que utiliza primariamente a Web Share API nativa e possui fallback robusto para copiar o link via `navigator.clipboard`.

### Modificado
- **Componentização da Sidebar**: O componente `Sidebar` teve suas seções internas extraídas para componentes menores (`SidebarAbout`, `SidebarFeatures`, `SidebarTopics`). Adicionadas propriedades dinâmicas (`author` e `hideAbout`) para maior flexibilidade.
- **Personalização de Contexto (Sidebar)**:
  - Nas páginas de `About` e `Authors`, a seção "About" da barra lateral foi ocultada para evitar redundância visual.
  - Na página de perfil do Autor (`/author/[slug]`), a seção "About" foi substituída dinamicamente pelas informações e foto do autor.
- **Metadados**: Título e descrições otimizados (SEO) para as páginas de `About` e `Authors`.

### Corrigido
- **Next.js 15 Compatibility (Sync Dynamic APIs)**: Resolvido o erro que quebrava o acesso aos parâmetros de rotas dinâmicas (`params.slug`) na rota de autor. Agora, a `Promise` de `params` é corretamente aguardada (`await`) na geração de metadados e na renderização principal do Server Component, conforme padrão estabelecido no Next.js 15.## [Atualização Recente] - Customização de Estilos MDX

### Adicionado
- **Estilos Customizados para MDX**: Criação de regras CSS centralizadas no arquivo `style/styles.css` (aninhadas na classe `.markdown-content`) com suporte a tipografia, cores, espaçamento de parágrafos, listas organizadas, elementos de citação, manipulação de imagens e renderização visual refinada de blocos de código nativos do MDX.

### Modificado
- **Substituição do Renderizador Visual MDX**: A classe `prose` (provinda do plugin oficial de tipografia do Tailwind) foi integralmente substituída pelo wrapper `markdown-content` na leitura dos posts (`app/[slug]/page.tsx`). Com isso, a aplicação passa a ter maior controle autônomo sobre todos os espaçamentos, permitindo estilos específicos e isolados que independem da configuração do Tailwind Typography.

## [Atualização Anterior] - Modal de Pesquisa

### Adicionado
- **Sugestões de Tópicos**: O modal agora exibe badges interativos com sugestões de tópicos (limitado a 10) caso a pesquisa do usuário não retorne nenhum post. Esses badges utilizam as cores do sistema e redirecionam o usuário para a página de tópicos correspondente.
- **Integração com Elemento Nativo**: O modal foi refatorado para utilizar a tag HTML nativa `<dialog>`, garantindo melhor acessibilidade nativa, controle de foco e semântica.
- **Sincronização de Estado**: Adicionado um ouvinte de evento `close` nativo para garantir que o estado do React (`isOpen`) seja sincronizado corretamente caso o modal seja fechado por meios nativos (como a tecla `Esc`).

### Modificado
- **Lógica de Renderização do Modal**: O componente `SearchModal` agora utiliza o método `showModal()` e `close()` do `HTMLDialogElement` através de uma referência (`useRef`), substituindo a renderização condicional baseada em `div` fixa.
- **Estilização do Backdrop**: A camada de fundo opaca com desfoque agora utiliza os pseudo-elementos e utilitários modernos do Tailwind específicos para o elemento de diálogo (`backdrop:bg-gray-900/20 backdrop:backdrop-blur-sm`).
- **Otimização de Performance**: A derivação da lista de tópicos únicos a partir da lista de posts foi otimizada utilizando o hook `useMemo`, prevenindo recálculos desnecessários a cada renderização.
