# Regras de Negócio do Journal

## Metadados do Post (Frontmatter)
Todo arquivo `.mdx` em `app/posts` DEVE conter os seguintes metadados em seu cabeçalho (*frontmatter*):
- `title`: (Obrigatório) Título da matéria.
- `description`: (Obrigatório) Resumo da matéria, usado nos cards e na página inicial.
- `date`: (Obrigatório) Data de publicação. DEVE seguir rigorosamente o formato `DD MMM YYYY` (ex: `28 JUL 2026`) ou ISO 8601 para interpretação segura via `parsePostDate` (`moment`). Posts com data futura não são listados por `getPosts()`.
- `author` / `authors`: (Opcional, Padrão = `appConfigs["app-name"]`) Autor(es) da matéria. Suporta autor único, múltiplos autores separados por vírgula em `author` (ex: `'Autor 1, Autor 2'`) ou lista YAML em `authors`. Cada autor deve corresponder a um registro em `resources/authors.ts`.
- `readTime`: (Opcional, calculado automaticamente em `libs/mdx.ts` com base em 200 palavras/minuto e máscara `dictionary.post.readingTime`) Tempo de leitura estimado.
- `image`: (Opcional) URL da imagem de capa. Se não fornecida, exibe-se um placeholder genérico.
- `featured`: (Opcional, booleano) Se verdadeiro (`true`), a matéria será exibida com destaque na página inicial (a mais recente com `featured: true` é escolhida).
- `topic`: (Opcional, Padrão = `"General"`) A categoria/tópico ao qual a matéria pertence.

## SEO e Metadados Globais (OpenGraph)
- **Centralização de OpenGraph**: As definições principais de `openGraph` (`type`, `siteName`, `url` e `locale`) e `twitter` devem estar declaradas em `app/layout.tsx`.
- **Locale**: O protocolo OpenGraph exige *underline* (`_`) no lugar de hífen (`-`). O valor de `appConfigs.locale` sofre substituição automática no layout.
- **URL Base Absoluta**: `metadataBase` deve usar sempre `siteUrl` de `resources/resources.ts`.

## Sistema de Autores
- Todos os autores da plataforma devem estar centralizados em `resources/authors.ts`.
- O sistema disponibiliza um diretório de autores em `/authors`.
- Cada autor possui uma página individual dinâmica em `/author/[slug]`, que lista todos os posts onde o autor aparece (incluindo publicações em coautoria).
- Na página individual de um autor, a `Sidebar` substitui o bloco "About" pelo perfil (nome, biografia, foto) do autor correspondente.
- Nas páginas `/about` e `/authors`, a seção "About" da `Sidebar` é ocultada automaticamente (`hideAbout={true}`).

## Geração de Tópicos e Recursos da Sidebar
- `SidebarTopics` lê todos os posts publicados, agrupa pela propriedade `topic`, ordena por quantidade decrescente com desempate alfabético e exibe até 5 tópicos com contagem de publicações.
- `SidebarResources` lê os links tipados de `resources/resources-content.ts`, ordena alfabeticamente pelo rótulo e se oculta automaticamente quando o array estiver vazio.

## Comportamento da Página Inicial
- O maior post de destaque (`FeaturedPost`) escolhe automaticamente o post mais recente marcado com `featured: true`. Se nenhum post tiver `featured: true`, o post mais recente no geral é usado.
- A seção de demais postagens carrega os posts restantes (excluindo o principal, limitado aos 15 mais recentes).
- A seção "Features" da `Sidebar` apresenta os posts mais recentes (excluindo o principal).

## Galeria de Publicações Visuais
- **Registro Estruturado**: As coleções visuais em `public/image-grid/` DEVEM ser declaradas de forma estruturada em `resources/gallery.ts`, vinculadas ao `postSlug` correspondente.
- **Vínculo com Publicações Ativas**: Apenas coleções cujo `postSlug` exista entre os posts publicados retornados por `getPosts()` (excluindo posts com data futura) são exibidas na galeria e no preview lateral.
- **Capa da Publicação**: A capa exibida no preview da `Sidebar` e em `/gallery` é sempre a primeira imagem do intervalo (`range[0]`).
- **Preview na Sidebar**: Exibe até 6 capas aleatórias em `columns-2` (ocultando a seção quando não houver coleções cadastradas ou quando `hideGallery={true}`). Clicar em uma capa leva a `/gallery?post=<slug>`, abrindo os slides diretamente no `ImageLightbox`.

## Busca Dinâmica e Navegação por Tópicos
- **Slugificação de Tópicos**: Tanto o parâmetro da rota `/topic/[topic-name]` quanto o tópico do post são normalizados (minúsculas e espaços substituídos por hífens).
- **Exibição do Tópico**: A página resgata a grafia original a partir do primeiro post encontrado, com fallback de capitalização.
- **Modal de Pesquisa**: Ignora buscas contendo apenas espaços (`query.trim()`) e exibe até 10 sugestões de tópicos únicos quando não há correspondências.

## Geração de Sitemap (SEO) e RSS Feed Automático
- **Sitemap (`app/sitemap.ts`)**: Mapeia a homepage, `/blog`, `/gallery` e todos os posts publicados. Cada `lastModified` é validado com `parsePostDate(...).isValid()`, aplicando fallback seguro para a data da build em caso de data ausente ou inválida.
- **RSS (`app/rss.xml/route.ts`)**: Gera feed RSS 2.0 dinamicamente em UTC utilizando `parsePostDate`, incluindo todas as entradas de autores de cada artigo.

## Formatação Visual dos Posts e Conversão MDX
- Todos os artigos MDX utilizam as regras globais de `.markdown-content` em `style/markdown.css`, sem necessidade de classes HTML embutidas.
- **Tabelas Markdown**: Tabelas escritas em sintaxe Markdown padrão são automaticamente convertidas por `transformMarkdownTables` (`libs/mdx.ts`) em HTML semântico responsivo (`<div className="markdown-table-wrapper"><table>...</table></div>`), preservando alinhamentos e ignorando blocos de código.
- **Seção de Fontes**: Blocos iniciados pelo rótulo em negrito configurado em `dictionary.post.sourcesLabel` (ex: `**Sources:**`) seguidos por uma lista não ordenada (`-` ou `*`) são envolvidos automaticamente em `<div className="markdown-sources">` por `transformMarkdownSources`, aplicando truncamento de links em 1 linha (`line-clamp: 1`).

## Componentes Interativos em Conteúdos (MDX)
- A injeção de componentes React em postagens (`ImageGrid`) deve aceitar propriedades em formato compatível com o compilador MDX (strings para listas/ranges, além de arrays quando suportados).
- Visualizações expandidas (*Lightbox*) devem utilizar a tag HTML nativa `<dialog>` (`ImageLightbox`), mantendo consistência com `search-modal.tsx`.
- **Otimização de Imagens Remotas**: URLs remotas do GitHub Raw podem ser mantidas como fonte única de verdade no MDX; o script `npm run download:images` baixa os arquivos localmente em desenvolvimento para `public/image-grid/` e o `ImageGrid` traduz automaticamente o caminho no cliente para ativar a otimização do `next/image`.
- **Exibição Temporária (`TemporaryDisplay`)**: Conteúdos agendados por janela temporal devem informar `expiresAt` (e opcionalmente `startsAt`) nos formatos aceitos por `appConfigs["datetime-format"]` ou ISO sem timezone (`YYYY-MM-DDTHH:mm:ss`), respeitando `appConfigs.UTC`.

## Navegação, Compartilhamento e Página 404
- Ao final de cada post (`/[slug]`), são exibidos links para "Post Anterior" e "Próximo Post" conforme a ordenação decrescente de `getPosts()`, além de links clicáveis para autor(es) e tópico no cabeçalho.
- `ShareButton` utiliza Web Share API (`navigator.share`) com fallback para `navigator.clipboard` exibindo confirmação por 2 segundos.
- Rotas inexistentes ou chamadas a `notFound()` renderizam `app/not-found.tsx` diretamente com status HTTP 404 e lista dos posts mais recentes.

## Parâmetros e Configurações Globais (Resources)
- **Proibição de Hardcode**: Configurações estáticas de sistema e strings de interface NÃO PODEM ficar chumbadas nos componentes ou páginas; devem ser importadas de `resources/resources.ts` e `resources/dictionary.ts`.

## Inscrição e Cancelamento da Newsletter (Segurança)
Toda tentativa de inscrição (`/api/newsletter`) ou cancelamento (`/api/unsubscribe`) deve satisfazer três regras:
1. **Validação Estrutural (Front-end)**: E-mail validado por expressão regular antes da requisição.
2. **Honeypot Intacto**: O campo oculto `company` deve permanecer vazio; se preenchido, o cliente envia hash vazio.
3. **Assinatura de Transação Válida (Back-end)**: O payload deve incluir o token criptografado (`NEXT_PUBLIC_HASH_VALIDATION_TRANSACTION`), validado via AES-256-CBC com `HASH_VALIDATION_TRANSACTION` contra `DECRYPTED_KEY`. Falhas retornam `403 Forbidden`.
