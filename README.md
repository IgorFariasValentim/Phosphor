# ⚡ Phosphor

Blog de tecnologia, desenvolvimento de software, cibersegurança e inteligência artificial em português (com suporte bilíngue PT/EN), construído com **Astro 7**, **Tailwind CSS v4**, **MDX**, **React Three Fiber** e **Pagefind**.

---

## ✨ Recursos

- **Ensaios, Tutoriais, Builds e TILs em MDX** (`src/content/posts/`), com componentes customizados (`Callout`, `TIL`, `Figure`, `KBD`, `GlowDivider`) e tempo de leitura calculado automaticamente.
- **Radar / Curadoria de Notícias** (`src/content/news/`), agrupado por data com busca instantânea e filtro por tags.
- **Lab 3D Interativo** (`/lab`) usando React Three Fiber + post-processing (`Phosphor Orb`), respeitando `prefers-reduced-motion`.
- **Busca Full-Text Estática** com **Pagefind** (`npm run postbuild`).
- **i18n PT / EN**, **RSS** (`/rss.xml`), **Sitemap**, **Open Graph dinâmico** (`astro-og-canvas`), **Giscus** e **Newsletter** (LibSQL/Turso + Resend).

---

## 📁 Estrutura de Conteúdo

```text
src/
├── content/
│   ├── posts/        # Artigos em .mdx (ensaio, tutorial, news, build, review, til)
│   └── news/         # Curadoria de links em .json (title, url, source, summary, date, tags)
├── components/       # UI Astro, componentes MDX e ilhas React/Three.js
├── layouts/          # BaseLayout e PostLayout
├── pages/            # Rotas PT/EN, APIs, RSS e OG
└── content.config.ts # Schemas Zod das coleções
```

---

## 🚀 Como Rodar Localmente

Requisitos: **Node.js `>= 22.12.0`**.

```bash
npm install
cp .env.example .env
npm run dev
```

### Build de Produção e Verificação

```bash
npx astro check
npm run build
npm run preview
```
