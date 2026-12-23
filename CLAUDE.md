# home-directory

Personal portfolio site for Olivia Hill, built as a macOS desktop metaphor.

Next.js 16 App Router, TypeScript, Tailwind v4 (CSS-first config in `globals.css`, no `tailwind.config.js`), Framer Motion, Neon, Vercel.

## Commands

```bash
npm run dev
npm run typecheck && npm run lint && npx playwright test
npm run db:seed                              # seed the branch in .env.local, skips existing keys
node --env-file=.env.local db/apply.mjs      # apply db/schema.sql
```

`tests/e2e/portfolio.spec.ts` runs axe (WCAG 2.2 AA) over every route at both breakpoints. It waits for `networkidle`, scrolls the page, and polls until opacities hold steady. Keep all three: without them axe measures mid-fade or before images load and reports contrast failures that are not real. Routes with open issues go in `knownFailures` and are marked `test.fail()`.

## Design system

Tokens live in `src/lib/theme.ts`: `import { color, font, hairline, line } from "@/lib/theme"`. Never type a brand hex in a component.

- **Tokens stay literal hex.** Satori (the OG route) cannot resolve `var()`. Brand colors are also declared in the `@theme` block in `globals.css` for `:focus-visible` and `.skip-link`: change both together.
- **`color.pink` is for surfaces only** (1.61:1 on cream). All accent text, link hovers, state icons, the focus ring and the skip link use `color.pinkText`. Coursework and stamp `color`/`darkColor` pairs are fills too: text beside them is `ink` or `inkSecondary`. On the pink, text is `ink`, never white.
- The readme terminal sits on `pinkText`. Its row keys are at `0.65` alpha, the lowest that clears 4.5:1.
- Borders: `line.*` (ink at low alpha, by role) wrapped in `hairline()`. Floating surfaces: `surface.*`. Dialog backdrops: `shade.*`. White on pink: `onAccent.*`.
- Before adding a color, check it is not within CIELAB deltaE 3 of an existing one. Hover pairs (`pink`/`pinkLight`, `pinkDark`/`pinkDeep`, `cream`/`card`) are the deliberate exception.
- Inline literal colors are allowed only for one-off drop shadows, one-component palettes (stamps, terminal ramp, traffic lights, award badges), and values inside composite shorthands.
- Fonts: `font.display` (Gloock) and `font.body` (Public Sans), self-hosted from `src/fonts`. The OG route loads the `.ttf` copies directly.
- **Type is chosen by role, not by pixel.** Spread a `text.*` style: `caption` (11, icon captions and badges), `label` (13, interface chrome: buttons, nav, field labels, pills), `meta` (15, short reading text: metadata values, captions, links in prose), `body` (17, paragraphs), and the headings `h3`, `h2`, `title`, `h1`. The raw sizes are in `size.*` for variant objects and ternaries. Never type a `fontSize` literal. The only exceptions are SVG drawing text, the OG route, and the one-off display sizes (hero name, project title variants, mobile home name, binder semester label, coursework cover title).
- **Radius by role:** `radius.control` (buttons, inputs), `small`, `card`, `panel`, `pill`, `round`. Nested surfaces step down, so a card inside a panel is less rounded than the panel.
- **Transitions:** `transition(properties, step)` from `theme.ts`, with `step` one of `speed.*` (`quick`, `hover`, `settle`, `fade`). Never type a CSS transition string. Framer `transition` props are separate.

### Hover
Everything is styled with inline `style` objects, so hover comes from `src/lib/hover.ts` (`accentText`, `accentPill`, `hoverSwap`, `hoverSwapChild`, `applyStyle`), spread onto the element. These mutate `element.style` on purpose so hover costs no re-render. Do not convert them to state or `motion`.

### Shared chrome: `src/components/ui`
`Page`, `PageHeader`, `SectionLabel`, `BackLink`, `Pill`, `PillLink`, `InlineLink`, `Button`, `ButtonRow`, `Field`, `FactList`, `Gallery`, `Reveal`, `Modal`, `Backdrop` / `DialogLayer`, `StatusText`, `SaveBar`, `TextIcon`, `IconButton`. Use these instead of hand-rolling a page shell, heading, back link, prose link, input, button, status line, save row, label/value list, image viewer, scroll reveal or dialog backdrop. `Gallery` takes any `Image[]` and its state from `useGallery`. Every page-wide stacking level lives in `layer.*`, and dialogs cast `shadow.dialog`. Studio editors save through `useSave` and `SaveBar`, and Server Actions wrap their body in `attempt()`. No third-party component kit: inline styles are what `hover.ts` and satori depend on.

Deliberately outside the kit: the homepage canvas, `MobileHome`, `/readme`, `not-found`, and the `PosterImage` / `ProjectOverlay` shells.

## Architecture

### Components
`src/components` is grouped by surface: `desktop` (the homepage canvas), `chrome` (menu bar, reach-out), `providers`, `project`, `stamps`, `research`, `coursework`, `work`, `studio`, `glyphs` and `ui`. Only `MobileHome` sits at the root.

### Homepage overlay
`src/app/page.tsx` never unmounts. Clicking a folder captures its `DOMRect`, sets `activeProject`, and calls `window.history.pushState` to `/projects/${slug}`. `ProjectOverlay` animates from the folder's position. Closing pushes `/`, and a `popstate` listener handles Back. **Never use `router.push` for this**: it unmounts the homepage and breaks the animation.

`src/app/projects/[slug]/page.tsx` is the direct-URL and SEO fallback, rendering `ProjectContent` with the full case study.

### Shared project presentation
`ProjectOverlay` (compact) and `ProjectContent` (roomy) share `src/components/project/`. Every difference lives in `variants.ts` behind `variant: "overlay" | "page"`. Change the variant, never restyle one view alone. Case-study sections render only when their field is set. `problem` and `solution` replace `description` only as a pair. Untitled gallery images are the hero, titled ones are steps.

### Variant pattern
`FolderIcon`, `ResumeIcon`, `OrgTile` and `WorkRow` each serve two contexts through a `variant` prop rather than two components. The homepage renders desktop and mobile layouts separately, gated on `md` (768px): keep it `md`. `IconTile` is chrome only, since each of its four users scales differently on purpose.

### Glyphs
`src/components/glyphs/` holds `FolderGlyph`, `PdfGlyph` and `StackGlyph`. **`FolderGlyph` must stay free of `"use client"` and hooks**: the edge OG route renders it through satori. `StackGlyph` takes `path` and `hex`, not a `SimpleIcon`.

### Focus
`useRestoreFocus` focuses a transient surface on open and restores focus on close. `useDialogA11y` adds the scroll lock and Tab trap, and **must call `useRestoreFocus` last** so the scroll lock is released before focus returns. Focus is taken on the next animation frame, so it will not move in a throttled background tab. `ContextMenu` uses roving focus instead, and clamps itself with a measured `offsetHeight`, not a constant.

### Other gotchas
- `PosterImage`: `overflow: hidden` and `transform: scale()` must be on separate elements.
- Framer Motion owns `transform` on animated elements, so centre a modal panel with a flex wrapper, not `translate(-50%, -50%)`.
- `LINE_HEIGHT` in `coursework/SemesterPage.tsx` governs the ruled grid. Every block is a multiple of it. Recheck both breakpoints after changing it.

## Content

Site data lives in the Neon `content` table, one `jsonb` row per key. `src/content/*.ts` holds only the **seed and fallback** data, not the live source and not the types.

**`src/lib/content/schemas.ts` is the single source for every content shape.** Types (`Project`, `Stamp`, `Bio`, `ContentMap`, ...) are `z.infer`red from the Zod schemas there. To add or change a field, edit the schema. Never hand-write a content type. Client components import these with `import type` so Zod stays out of the bundle. Runtime helpers (`projects.ts`, `research.ts`, `bio-text.ts`, `stack-icons.ts`) live beside it in `src/lib/content/`.

- **Read** through `src/lib/content/index.ts` (`getAllContent`, `getContent`), cached under the `content` tag with a one-day backstop. A missing row, or one that fails its schema, falls back to its seed; an unreachable database falls back entirely. `src/lib/content/site.ts` resolves stack icons and research entries. Sentences from `bio-text.ts` are computed where they are used. The root layout hands it to `ContentProvider`, and client components call `useContent()`. Never import `src/content` for live data in a component. `sitemap.ts`, `robots.ts` and the OG route call `getContent()` directly.
- **Write** only through `setContent()` in `src/lib/content/write.ts`: `requireSession()`, then the schema, then `assertReferencesHold()`, then the write, then `updateTag()`. Read-modify-write uses `getContentForWrite()`, which is uncached and throws instead of falling back.
- **Content keys are declared only in the `schemas` map** in `schemas.ts`. `ContentMap` is inferred from it, so a key cannot exist without a schema. The form reads `.meta()` keys `title`, `multiline` and `hidden`.
- **Server Actions return errors** (via `src/lib/content/save-result.ts`) instead of throwing, since a thrown error gives the browser a blank screen.
- `stack` rows store `iconSlug`. `src/lib/content/stack-icons.ts` resolves it and **must stay server-side**, or the whole `simple-icons` set ships to the browser.
- Navigation is code in `src/lib/nav.ts`, not content. Stamp positions live in `STAMP_LAYOUT` (`src/lib/stamp-layout.ts`), not in the stamps content.
- Bio is stored as facts (`name`, `study`, `coop`, ...), and sentences are composed in `bio-text.ts`. Do not store composed sentences.
- A research entry either names a `project` slug (and takes its prose from that project) or carries its own prose, never both. A slug research points at cannot be removed or renamed.
- `projects` array order is reverse chronological and drives `/work`, the mobile grid and `sitemap.ts`.
- Route `layout.tsx` files export `generateMetadata` with hand-written descriptions.

### Studio (`/studio/*`, gated by `src/proxy.ts`)
- `/studio/content` edits any key as a form or raw JSON. A save is refused if the row changed since it was opened. Use it instead of SQL, which skips the schema and the cache refresh. Saving unchanged republishes a row.
- `/studio/work` edits and adds projects. New projects go to the front of the array and get a free `home` spot from `src/lib/desktop-layout.ts`. The add modal does not close on backdrop click.
- `/studio/desktop` arranges every canvas icon (drag, click-to-place, or arrows with Shift for 5%).
- The editor stays off `/work` so `/work` remains statically rendered with no editor code.

## Backend

Declared in `neon.ts`, applied with `neon deploy` (which also pulls env into `.env.local`).

- **Driver:** `@neondatabase/serverless` over HTTP (`src/lib/db.ts`), because the OG route runs on the edge where `pg` cannot.
- **DDL:** `db/apply.mjs` must use `DATABASE_URL_UNPOOLED`. PgBouncer breaks DDL in ways that never mention pooling.
- **Auth:** Managed Better Auth. `requireSession()` is the entire authorization boundary (no RLS) and is called in exactly one place, `setContent()`. It checks `AUTH_OWNER_USER_ID`, and an unset value denies everyone. Set `Disable Sign Up` on every branch by hand. `src/proxy.ts` gates `/studio` by matcher: do not invert it to an allowlist. `src/app/api/auth/[...path]/route.ts` forwards only `get-session`, `sign-in/email` and `sign-out`.
- **Object Storage:** two `public_read` buckets (`project-media`, `org-logo`) are declared in `neon.ts`, and `next.config.ts` and the shot schema accept their URLs. No code uploads to them yet. Upload each version to a new key rather than overwriting.

## Writing conventions

- No em dashes anywhere: use colons or commas
- Filenames use real extensions that match the project type (`.jsx`, `.py`, `.ts`, `.sql`)
- Gloock for headings, Public Sans for everything else, both weight 400. Headings use `-0.01em` tracking
- Body text 17px, line-height 1.5, max 75ch (`text.body`)
- No italics, no monospace, no uppercase labels or 01/02/03 numbering above headings. Numbers use `tabular-nums`
- Separate metadata with commas, not middle dots. No arrow after a link label
- Stack pills come from `Pill`
- UI icons are Phosphor (`@phosphor-icons/react/ssr`) at `weight="light"`, except the active mobile nav icon (`fill`) and the poster zoom badge (`regular`). Icons inside text use `ui/TextIcon`, never a typed `→` or `×`. Brand logos, the folder, the PDF glyph and illustrations stay custom SVG

## Metadata

The canonical origin is `siteUrl` in `src/lib/site.ts`, read by `layout.tsx`, `robots.ts` and `sitemap.ts`. Never hardcode the origin. It is `https://oliviahill.dev`, with no trailing slash.
