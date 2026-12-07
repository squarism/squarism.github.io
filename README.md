Personal blog and portfolio site.

## Site Architecture

Built with Astro, different sections have collections which are described below.  This template is not generic or intended for reuse but you are welcome to poke around.

### Content Collections

The `posts` collection is the unified source for blog, TIL, devlog, and bookmark entries — distinguished by the `type` frontmatter field. Legacy `til` and `devlog` collections still load for backwards compatibility.

- **`/posts`** - Unified content (blog / til / devlog / bookmark via `type` field)
- **`/til`** - Legacy TIL entries
- **`/devlog`** - Legacy devlog entries
- **`/links`** - Curated external links

### Pages
- **Homepage** - Recent writing + devlog / TIL / bookmarks columns
- **Posts** - Blog posts organized by year (no pagination)
- **TIL** - Grid of learning entries
- **Devlog** - Development log entries
- **Bookmark** - Saved external links with commentary
- **About** - Personal bio and background
- **Talks** - Conference presentations and videos

### Key Components
- **`ArticleCard.astro`** - Universal newspaper-style article component
- **`Author.astro`** - Author bio component
- **`Header.astro`** - Main navigation with logo and theme toggle

### Design Philosophy
- **Newspaper layout** - Washington Post style with title + excerpt + metadata
- **No rounded corners** - Clean, flat design throughout
- **Consistent links** - Global link styles with hover states
- **Year-based organization** - Posts grouped by year instead of pagination

### Navigation
- Removed Archives (redundant with Posts)
- Added Talks page for presentations
- Streamlined header with tighter spacing

### Technical Improvements
- DRY component architecture (eliminated WET card proliferation)
- TypeScript content collections with proper typing
- Image extraction from markdown content
- Excerpt generation with frontmatter precedence
- Theme system with dark/light modes
- SEO optimization and accessibility

## Development

Uses pnpm.

```bash
# Install dependencies
pnpm install

# Start dev server
pnpm run dev

# Build for production (runs astro check, then builds and indexes search)
pnpm run build
```

## Testing

Unit tests (as little as possible) use [vitest](https://vitest.dev) and live next to the code they cover as `src/**/*.test.ts`. The config in `vitest.config.ts` resolves the `@/` alias to `src/` and nothing else, so tests can only import modules that do not depend on Astro runtime imports like `astro:content`.

```bash
# run the suite once
pnpm test

# watch mode
pnpm exec vitest
```

vitest is pinned to 3.x because Astro 5 ships vite 6, and newer vitest releases require vite 7.

## Content Creation

### Posts (Main Blog)

Long-form technical articles in `src/content/posts/`, organized by year on disk. The year folder is for organization only and never appears in the URL: `src/content/posts/2024/descriptive-title.md` is published at `/posts/descriptive-title/`.  The URL slug comes from the filename.

1. **Create file**: `src/content/posts/YYYY/descriptive-title.md`. Use hyphens, not underscores. The date comes from frontmatter, not the filename. `src/content/posts/yyy-template.md` is a draft starting point.
2. **Frontmatter**:
```yaml
---
title: "Article Title"
description: "Brief description for SEO"
date: 2024-01-01T00:00:00.000Z
author: "SQUARISM"
draft: false
tags: ["tech", "programming"]
---
```
3. **Content**: Full articles with sections, code examples, detailed explanations

### TIL (Today I Learned)
Quick learning entries in `src/content/til/`:

1. **Copy template**: Duplicate `src/content/til/zzz-template.md`
2. **Rename**: Use format `YYYY-MM-DD-topic-name.md`
3. **Update frontmatter**: Change title, description, date, tags
4. **Set draft**: Change `draft: true` to `draft: false` when ready
5. **Content structure**: What/Context/Solution/Resources format

### DevLog (Development Log)
Project progress entries in `src/content/devlog/`:

1. **Copy template**: Duplicate `src/content/devlog/zzz-template.md`
2. **Rename**: Use format `YYYY-MM-DD-project-update.md`
3. **Update frontmatter**: Change title, description, date
4. **Set draft**: Change `draft: true` to `draft: false` when ready
5. **Content structure**: Status/Built/Challenges/Next Steps format

### Bookmarks
External links with commentary in `src/content/posts/bookmark/`:

1. **Create file**: Use format `YYYY-MM-DD-link-title.md`
2. **Frontmatter**:
```yaml
---
title: "Link Title"
date: 2024-01-01T00:00:00.000Z
type: "bookmark"
url: "https://example.com"
bookmarkDescription: "Why this is worth saving"
tags: ["bookmark"]
draft: false
---
```

### Projects
Published software, one folder per project in `src/content/projects/`:

1. **Copy the template**: duplicate `src/content/projects/_template/` to `src/content/projects/<slug>/`. The folder name is the URL, so `varibl/` is published at `/projects/varibl/`. Folders starting with `_` never load.
2. **Frontmatter** in `index.md`:
```yaml
---
title: "Project Name"
description: "One or two sentences, shown on the list and in the page meta."
date: 2026-01-01T00:00:00.000Z
repo: "https://github.com/squarism/project-name"  # optional
link: "https://project-name.example.com"           # optional live site
image: "./cover.png"                               # optional, lives in the same folder
order: 1                                           # optional, lower numbers list first
draft: true
---
```
3. **Body**: the write-up. The `/projects` list shows the description, year, repo and a 16:9 crop of the image. Projects with an `order` come first, ascending. The rest follow, newest first. The project page shows the image whole and renders the body in the post prose style.

A future `/features` section for demos can copy this shape: a folder-per-entry collection in `src/content.config.ts`, a list page and a `[slug].astro` page under `src/pages/`.

### Links Collection
Curated links and resources in `src/content/links/`:

1. **Create file**: Use format `YYYY-MM-DD-link-title.md`
2. **Frontmatter**:
```yaml
---
title: "Link Title"
url: "https://example.com"
date: 2024-01-01T00:00:00.000Z
description: "Why this link is valuable"
tags: ["resource", "tool"]
draft: false
---
```

## Writing Helpers & Custom Syntax

Components live in `src/components/prose/`. Plain `.md` posts continue to work as-is; rename a post to `.mdx` when you want to import components.

### Prose Components (`.mdx`)

```mdx
import Figure from "@/components/prose/Figure.astro";
import ImagePair from "@/components/prose/ImagePair.astro";
import Carousel from "@/components/prose/Carousel.astro";
import PullQuote from "@/components/prose/PullQuote.astro";
import Note from "@/components/prose/Note.astro";
import Tip from "@/components/prose/Tip.astro";
import Define from "@/components/prose/Define.astro";
import Update from "@/components/prose/Update.astro";
import SeriesNav from "@/components/prose/SeriesNav.astro";
import Details from "@/components/prose/Details.astro";
import CodePair from "@/components/prose/CodePair.astro";
import YouTube from "@/components/prose/YouTube.astro";
import LinkCard from "@/components/prose/LinkCard.astro";
```

#### `Figure` — single image with caption (centered, floated, or wide)

`align`: `"center"` (default), `"left"`, or `"right"` (floats ~46% width on desktop, full width below 700px). Optional `wide` (breaks out to 940px) and `invert` (inverts in dark mode).

```mdx
<Figure
  src="/uploads/2024/osi.png"
  alt="OSI layers"
  caption="Layers 1 through 3."
  align="right"
/>
```

#### `ImagePair` — 2 (or 3) images side-by-side

Supports per-image captions, one shared caption, or both. Stacks on mobile.

```mdx
<ImagePair
  images={[
    { src: "/uploads/2024/ethernet.jpg", alt: "Ethernet", caption: "Frame layout" },
    { src: "/uploads/2024/wireshark_ping.png", alt: "Wireshark", caption: "Captured ping" },
  ]}
  caption="Before and after parsing."
/>
```

#### `Carousel` — inline stepper + click-to-zoom lightbox

Inline prev/next buttons and `1 / N` counter. Clicking the image opens a full-size `<dialog>` lightbox with `←`/`→` keyboard navigation and `Esc` to close.

```mdx
<Carousel
  images={[
    { src: "/uploads/2024/osi.png", alt: "OSI model", caption: "Step 1: OSI layers" },
    { src: "/uploads/2024/layer_three_layers.png", alt: "Packet flow", caption: "Step 2: Packet flow" },
  ]}
/>
```

#### `PullQuote` — thesis pull quote or attributed quote

- Without `author`: serif italic thesis pull quote with a thin gold left rule.
- With `author` (and optional `source`, `href`): bordered card with monospace attribution.

```mdx
<PullQuote>
  These are the networking layers stacked, like envelopes containing envelopes.
</PullQuote>

<PullQuote author="Sandi Metz" source="POODR">
  Duplication is far cheaper than the wrong abstraction.
</PullQuote>
```

#### `Note` & `Tip` — subtle sidebar accents

```mdx
<Note>
  This assumes a single-node setup; cluster failovers behave differently.
</Note>

<Tip>
  Run `uv run pytest -x` to stop on the first failing test while upgrading.
</Tip>
```

#### `Define` — dictionary-style definition

```mdx
<Define term="idempotent" kind="adj · systems">
  Safe to run twice without changing the result beyond the first run.
</Define>
```

#### `Update` — quiet revision notice for older posts

```mdx
<Update date="2026-12">
  Originally written for Poetry and asdf; updated for uv and mise.
</Update>
```

#### `SeriesNav` — automatic series table of contents

Powered by frontmatter — add `series: "Series Name"` (and optional `seriesOrder: 1`) to each part and `PostDetails.astro` renders `SeriesNav` automatically at the top of the post using each part's `title` and `excerpt`. You can also place `<SeriesNav series="A Network in Rust" />` manually anywhere in an `.mdx` post.

#### `Details` — collapsible code or note block

```mdx
<Details title="Full config output">
  Optional prose and code blocks inside.
</Details>
```

#### `CodePair` — two code blocks side-by-side

Expands to 940px by default (`wide={false}` to stay 720px); stacks below 760px.

````mdx
<CodePair leftTitle="Before" rightTitle="After">
  <Fragment slot="left">
```ruby
old_code()
```
  </Fragment>
  <Fragment slot="right">
```ruby
new_code()
```
  </Fragment>
</CodePair>
````

#### `YouTube` — click-to-load privacy facade

Shows thumbnail + play trigger; only loads `youtube-nocookie.com` iframe on click. Optional `caption` and `start` (seconds).

```mdx
<YouTube id="ZkSER2NQNZU" title="Upgrading GitHub from Rails 3.2 to 5.2" />
```

#### `LinkCard` — quiet companion repo or link callout

Auto-formats `github · owner/repo` or hostname from `href` when `label` is omitted.

```mdx
<LinkCard
  href="https://github.com/squarism/rust_network"
  title="rust_network"
  description="Companion code for the A Network in Rust series."
/>
```

### Markdown & Fence Helpers (`.md` and `.mdx`)

#### Wide code blocks / ASCII diagrams

Normal code blocks stay inside the 720px post column and scroll horizontally when a line overflows. Add `wide` to the fence info string to let a block (like an ASCII diagram) expand centered past the column up to 980px (`src/utils/transformers/wideCode.ts`, `pre.wide-code` in `src/styles/typography.css`):

````markdown
```text wide
+-------------+     +-------------+
| wide box    | --> | wide box    |
+-------------+     +-------------+
```
````

#### Code block filenames

Add `file="..."` to a code fence to render a filename badge above the block (`src/utils/transformers/fileName.ts`):

````markdown
```ts file="src/config.ts"
export const SITE = { title: "SQUARISM" };
```
````

#### Code diffs & line highlights

Shiki notation transformers are enabled in `astro.config.ts`:

- `// [!code ++]` / `// [!code --]` — diff add/remove line
- `// [!code highlight]` — highlight a line
- `// [!code word:foo]` — highlight a word

#### Right-floated diagram

Wrap a small ASCII diagram or code block in `<div class="float-right-diagram">` so prose wraps around it on desktop (collapses to full width below 700px).

#### Dark-mode image inversion

Add `class="invert-dark"` to an `<img>` (e.g. black-on-transparent diagrams) to invert it in dark mode.

## Configuration

Key settings in `src/config.ts`:
- `ERAS` - how /posts groups its years into eras
- Theme and site metadata

## License

MIT
