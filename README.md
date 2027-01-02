# Journal Template

A minimal, typography-focused blog and newsletter boilerplate built with **Next.js (App Router)**, **React**, **TypeScript**, **Tailwind CSS**, and **MDX**.

This project is an adaptation of the [Journal](https://journal.ghost.io/) theme for [Ghost](https://ghost.org/), originally inspired by [ghost-theme-journal by marykuo](https://github.com/marykuo/ghost-theme-journal).

## Features

- **MDX Publishing & Pre-AST Conversion (`app/posts/`, `libs/mdx.ts`):** Frontmatter parsing via `gray-matter`, compilation with `next-mdx-remote`, automatic reading-time estimation, multi-author support, responsive Markdown table conversion, and standardized reference/sources blocks styled via `style/markdown.css`.
- **Custom MDX Components:** Responsive `ImageGrid` with a native `<dialog>` `ImageLightbox` (keyboard and button navigation) and time-windowed `TemporaryDisplay`.
- **Full Editorial Navigation:** Home with featured post, article pages (`/[slug]`) with previous/next navigation and sharing tools, topics (`/topic/[topic-name]`), authors (`/authors` and `/author/[slug]`), collection (`/collection`), visual gallery (`/gallery`), about (`/about`), privacy (`/privacy`), and custom 404 (`app/not-found.tsx`).
- **Centralized i18n & Config (`resources/`):** Single source of truth for site settings (`resources.ts`), UI strings and breadcrumbs (`dictionary.ts`), authors (`authors.ts`), external sidebar links (`resources-content.ts`), and gallery collections (`gallery.ts`).
- **Real-time Search Modal:** Native `<dialog>` search modal filtering by title, description, and topic with quick topic suggestions.
- **Secure Newsletter Flows:** Subscription (`/subscribe`, `POST /api/newsletter`) and unsubscription (`/unsubscribe`, `POST /api/unsubscribe`) with regex validation, honeypot field, and AES-256-CBC transaction verification.
- **SEO & Syndication:** Dynamic RSS 2.0 (`/rss.xml`), `sitemap.xml` (`app/sitemap.ts`), `robots.txt` (`app/robots.ts`), OpenGraph, Twitter Cards, and JSON-LD article metadata.
- **Local Media Optimization:** Development script (`npm run download:images`) to download remote `ImageGrid` assets to `public/image-grid/`.

## Getting Started

1. Install dependencies:

```bash
npm install
```

2. Create your `.env` file from `.env.example`:

```bash
cp .env.example .env
```

3. Configure environment variables (required if using the newsletter endpoints):

| Variable | Purpose |
| --- | --- |
| `NEWSLETTER_ENDPOINT` | Upstream webhook/API endpoint for newsletter subscriptions. |
| `UNSUBSCRIBE_NEWSLETTER_ENDPOINT` | Upstream webhook/API endpoint for newsletter unsubscriptions. |
| `HASH_VALIDATION_TRANSACTION` | Server-side AES-256 secret key used to decrypt the transaction token. |
| `NEXT_PUBLIC_HASH_VALIDATION_TRANSACTION` | Public encrypted token sent by the front-end newsletter form. |
| `DECRYPTED_KEY` | Expected phrase after decrypting the transaction token. |

Generate keys with:

```bash
node scripts/generate-newsletter-keys.mjs "your_validation_phrase"
```

4. Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the app.

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Starts the Next.js development server. |
| `npm run build` | Builds the application for production. |
| `npm run start` | Runs the production server. |
| `npm run lint` | Runs ESLint checks. |
| `npm run download:images` | Downloads remote `ImageGrid` assets from MDX posts into `public/image-grid/` (development only). |
| `npm run sync:version` | Syncs `package.json` version with the latest Git tag. |
| `npm run update` | Updates npm dependencies. |
| `npm run upgrade:deps` | Interactively checks and upgrades dependencies via `npm-check-updates`. |

## Project Structure

```text
journal-template/
├── app/
│   ├── api/                 # Newsletter subscribe & unsubscribe Route Handlers
│   ├── author/[slug]/       # Individual author page
│   ├── authors/             # Authors directory
│   ├── collection/          # Full posts archive
│   ├── gallery/             # Visual publications gallery
│   ├── posts/               # Blog articles (.mdx)
│   ├── rss.xml/             # Dynamic RSS 2.0 feed
│   ├── subscribe/           # Newsletter subscription page
│   ├── topic/[topic-name]/  # Topic archive page
│   ├── unsubscribe/         # Newsletter unsubscription page
│   ├── not-found.tsx        # Custom 404 page
│   └── [slug]/              # Dynamic article page
├── components/              # React components and MDX component registry
├── docs/                    # Architecture, business rules, guidelines, and changelog
├── libs/                    # MDX parsing/conversion, gallery, newsletter, and utils
├── public/                  # Static assets and local image-grid cache
├── resources/               # Site configs, i18n dictionary, authors, gallery, and base .md files
├── scripts/                 # Image downloader, newsletter key generator, and version scripts
└── style/                   # Global styles and Markdown styling
```

## Project Documentation

Consult the `/docs` directory for full architecture, business rules, and coding standards:

- [Architecture](./docs/ARCHITECTURE.md)
- [Automatic Versioning](./docs/AUTOMATIC-VERSIONING.md)
- [Business Rules](./docs/BUSINESS-RULES.md)
- [Changelog](./docs/CHANGELOG.md)
- [Coding Guidelines](./docs/CODING-GUIDELINES.md)
- [Commit Rules](./docs/COMMIT-RULES.md)
