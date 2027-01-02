# Arquitetura do Journal

O projeto utiliza Next.js com App Router. Os conteúdos das matérias são escritos em formato MDX e processados em Server Components.

## Fluxo de Renderização MDX
1. Os arquivos de conteúdo (matérias) são armazenados em `app/posts/` com a extensão `.mdx`.
2. O utilitário `libs/mdx.ts` utiliza o pacote `gray-matter` para extrair os metadados (*Frontmatter*) e o corpo do texto de cada arquivo, além de normalizar múltiplos autores e calcular o tempo de leitura estimado (`words / 200`).
3. **Interceptação Pré-AST (`transformMdxContent`)**: O texto bruto extraído passa por `transformMdxContent` (`libs/mdx.ts`), responsável por:
   - `transformMarkdownTables`: converte tabelas Markdown nativas em estrutura HTML semântica (`<div className="markdown-table-wrapper"><table>...</table></div>`), preservando alinhamento de colunas (`:---`, `:---:`, `---:`), formatação inline e ignorando blocos de código cercados.
   - `transformMarkdownSources`: envolve blocos de referências iniciados por `**${dictionary.post.sourcesLabel}**` (ex: `**Sources:**`) seguidos por lista não ordenada em `<div className="markdown-sources">` para estilização dedicada com truncamento em 1 linha (`line-clamp: 1`).
4. A página de listagem `app/page.tsx` lê todos os posts via `getPosts()` (filtrando datas futuras com `parsePostDate`), ordena-os por data decrescente e exibe resumos em `FeaturedPost` e `PostCard`.
5. A página de leitura `app/[slug]/page.tsx` (bem como `app/about/page.tsx` e `app/privacy/page.tsx`) compila o conteúdo com `next-mdx-remote/rsc` passando `components={mdxComponents}`.

## Componentes Customizados no MDX
- O projeto suporta a injeção de componentes React diretamente nos arquivos `.mdx` através da propriedade `components` do `MDXRemote`.
- **Registro Centralizado**: `components/mdx-components.tsx` exporta o mapa unificado de componentes liberados para o Markdown (`ImageGrid`).
- **Componentes Interativos**:
  - `ImageGrid` (`components/image-grid.tsx`): componente *Client-side* para galerias em postagens. Aceita `urls` (string separada por vírgulas), `images` ou o formato `baseUrl` + `fileName` (com placeholder `[]`) + `range` (+ `padLength` opcional). Quando `baseUrl` aponta para `https://raw.githubusercontent.com/`, o componente reescreve o caminho para `/image-grid/<pasta>/` permitindo otimização local via `next/image`.
  - `ImageLightbox` (`components/image-lightbox.tsx`): componente *Client-side* compartilhado entre `ImageGrid` e `GalleryGrid`, responsável pela visualização expandida em `<dialog>` nativo com navegação por botões e teclado (`ArrowLeft`, `ArrowRight`, `ArrowUp`, `ArrowDown`, `Esc`).
  - **Download de Imagens em Desenvolvimento**: O script `npm run download:images` (`scripts/download-images.js`), restrito ao ambiente de desenvolvimento (ignorado em produção/CI), varre os arquivos MDX buscando `<ImageGrid />` com `baseUrl` remoto e baixa as imagens para `public/image-grid/`.

## Estrutura de Componentes
Seguindo o design limpo:
- `base.tsx`: Layout wrapper padronizado (`Header`, `main`, `NewsletterSection` opcional e `Footer`), usado em todas as páginas da aplicação.
- `header.tsx` e `header-nav.tsx`: Cabeçalho principal e barra de navegação cliente que consome `headerNavigation` (`resources/resources.ts`) e destaca a rota ativa com `usePathname()`.
- `footer.tsx`: Rodapé responsivo.
- `sidebar.tsx` e `app-sidebar.tsx`: Coluna lateral com bloco institucional/autor (`SidebarAbout`), posts em destaque (`SidebarFeatures`), recursos externos (`SidebarResources`), tópicos (`SidebarTopics`) e preview da galeria (`SidebarGallery`, até 6 capas aleatórias). `AppSidebar` coleta posts, tópicos e capas aleatórias no servidor.
- `featured-post.tsx`: Post principal em destaque na página inicial.
- `post-card.tsx` e `render-various-posts.tsx`: Card individual e componente reutilizável de listagem de posts.
- `gallery-grid.tsx`: Grid *Client-side* da página `/gallery`, com suporte a `?post=<slug>` via `useSearchParams()` e integração ao `ImageLightbox`.
- `newsletter.tsx`: Bloco e formulário de conversão de e-mails com suporte a `mode="subscribe"` e `mode="unsubscribe"`, validação de formato, *honeypot* e estados de UI.
- `share-button.tsx` e `social-share.tsx`: Botão de compartilhamento (Web Share API / clipboard) e ícones sociais com tooltips.
- `temporary-display.tsx`: Componente *Client-side* que exibe condicionalmente `children` dentro de uma janela temporal (`startsAt` opcional e `expiresAt`), reagendando transições automaticamente com `moment` e `appConfigs.UTC`.

## Estilização
Utilizamos Tailwind CSS v4. A formatação visual dos conteúdos MDX é envelopada pela classe `.markdown-content` e definida manualmente em `style/markdown.css` (complementada por `style/styles.css`), incluindo regras dedicadas para tabelas responsivas (`.markdown-table-wrapper`, `table`, `thead`, `th`, `td`) e blocos de fontes (`.markdown-sources`).

## Pesquisa e Filtros (Modal de Busca)
- `search-modal.tsx`: Componente utilizando a tag nativa `<dialog>` HTML5.
  - **Controle de Estado:** A abertura e fechamento são controlados via `showModal()` e `close()` com `useRef` e listener nativo de `close` para sincronizar fechamentos via `Esc`.
  - **Otimização:** A lista de tópicos únicos para sugestão é memoizada com `useMemo` e consultas compostas apenas por espaços são ignoradas (`query.trim()`).
  - **Estilização e Acessibilidade:** O efeito de desfoque do fundo utiliza `backdrop:backdrop-blur-sm`. A busca filtra em tempo real por *title*, *description* e *topic*.

## Roteamento de Tópicos, Autores, Galeria e Página 404
- `app/topic/[topic-name]/page.tsx`: Lista posts de um tópico específico com slugificação normalizada e `params` assíncronos (Next.js 15+).
- `resources/authors.ts`, `app/authors/page.tsx` e `app/author/[slug]/page.tsx`: Diretório e páginas individuais de autores com suporte a posts em coautoria (`.some()` sobre `metadata.authors`). Na página de um autor, a `Sidebar` exibe o perfil do autor no lugar do bloco institucional.
- `resources/gallery.ts`, `libs/gallery.ts` e `app/gallery/page.tsx`: Registro tipado (`galleryCollections`), utilitário servidor (`getGalleryEntries`, `getRandomGalleryCovers`) cruzando coleções com `getPosts()` e página dedicada `/gallery` (envolvida em `<Suspense>` para `useSearchParams()` e ocultando o preview redundante na `Sidebar` via `hideGallery={true}`).
- `app/not-found.tsx`: Página 404 customizada renderizada diretamente na convenção do App Router (preservando status HTTP 404 e tag `noindex`), com mensagem centralizada no dicionário e listagem dos posts mais recentes via `RenderVariousPosts`.

## Centralização de Recursos (Single Source of Truth)
- `resources/resources.ts`: Configurações globais estáticas (`siteUrl`, `contacts`, `headerNavigation`, `appConfigs`, `numberConfigs`, `newsletterConfigs`).
- `resources/dictionary.ts`: Strings da interface (UI), metadados de páginas, breadcrumbs, rótulo da seção de fontes (`post.sourcesLabel`), mensagens de validação da newsletter e textos do `ImageGrid`/`Gallery`.
- `resources/resources-content.ts`: Lista tipada (`ResourceLink[]`) de links externos para a seção `SidebarResources` (oculta automaticamente quando vazia).
- `resources/gallery.ts`: Catálogo tipado (`GalleryCollection[]`) das coleções visuais e utilitário `buildGallerySlideUrls`.
- **Conteúdos Base em Markdown**: `resources/about.md`, `resources/privacy.md` e `resources/guide.md`, lidos via `fs.readFileSync` no servidor e processados com `transformMdxContent` + `MDXRemote`.

## Geração Automática de Feeds (RSS) e Sitemap (SEO)
- `app/rss.xml/route.ts`: Route Handler que gera RSS 2.0 dinamicamente a partir de `getPosts()`, usando `parsePostDate` e emitindo uma tag `<author>` para cada autor da postagem.
- `app/sitemap.ts`: Rota `MetadataRoute.Sitemap` que inclui homepage, `/blog`, `/gallery` e todos os posts publicados, validando datas com `parsePostDate(...).isValid()` e fallback seguro para `lastModified`.

## Metadados e OpenGraph (SEO)
- `app/layout.tsx`: Declara `metadataBase` a partir de `siteUrl`, objeto `openGraph` completo (`type`, `siteName`, `url` e `locale` com `-` convertido para `_`) e fallback de `twitter` (`summary_large_image`), garantindo a resolução correta de imagens estáticas e dinâmicas de compartilhamento.

## Segurança (Newsletter e Descadastro)
- **Front-end (`components/newsletter.tsx`)**: Validação de e-mail por regex, estados de submissão (`idle`, `loading`, `success`, `error`) e campo *honeypot* visualmente oculto (`company`). Se preenchido por bots, o token enviado fica vazio, causando recusa silenciosa pelo servidor.
- **Back-end (`libs/newsletter.ts`, `app/api/newsletter/route.ts`, `app/api/unsubscribe/route.ts`)**: Ambos os endpoints delegam para `handleNewsletterTransaction`, que valida o token público (`NEXT_PUBLIC_HASH_VALIDATION_TRANSACTION`) descriptografando-o via AES-256-CBC com `HASH_VALIDATION_TRANSACTION` e comparando o resultado com `DECRYPTED_KEY`. Requisições inválidas retornam `403 Forbidden`; válidas são encaminhadas ao `NEWSLETTER_ENDPOINT` ou `UNSUBSCRIBE_NEWSLETTER_ENDPOINT`.
- **Página de Descadastro (`app/unsubscribe/page.tsx`)**: Espelha `/subscribe` com suporte a preenchimento automático via `?email=`.
- **Script Gerador (`scripts/generate-newsletter-keys.mjs`)**: Gera as chaves AES-256-CBC e o token público a partir de uma frase de validação fornecida via argumento ou variável `DECRYPTED_KEY`.
