# home-directory

Personal portfolio site for Olivia Hill. Built as a macOS desktop metaphor.

## Running locally

```bash
npm install
npm run dev
```

## Testing

```bash
npm run typecheck && npm run lint && npx playwright test
```

`tests/e2e/portfolio.spec.ts` runs axe (WCAG 2.2 AA plus best-practice) over every route at both breakpoints.
Three things in there are load bearing, and removing any of them produces
contrast failures that do not exist at rest:

1. **Wait for `networkidle`.** The poster and photo images finish after the
   load event, and axe run early measures text against a background that has
   not arrived.
2. **Scroll the page.** Rows animate in with `whileInView`, so anything below
   the fold sits at `opacity: 0` until its observer fires.
3. **Poll until opacities hold steady.** `reducedMotion` alone is not enough:
   `MotionConfig` runs `reducedMotion="user"`, which drops transform and
   layout animations but deliberately keeps opacity fades. Sampling mid-fade
   reads `#6B6560` as `#726c67` and reports a failure that is not real.

Routes with open contrast issues go in `knownFailures` (empty today) and are
marked `test.fail()`, so they are tracked rather than hidden. Fixing one turns the
suite red, which is the prompt to remove its entry.

## Stack

Next.js 16 App Router · TypeScript · Tailwind v4 (CSS-first config in `globals.css`) · Framer Motion · Vercel

## Design system

Tokens live in `src/lib/theme.ts`. Import from there rather than typing a hex
literal: `import { color, font, hairline, line } from "@/lib/theme"`.

| Token | Value | |
|---|---|---|
| `color.cream` | `#F2EDE4` | Background |
| `color.card` | `#FAF7F2` | Card background |
| `color.ink` | `#1C1917` | Text primary |
| `color.inkSecondary` | `#6B6560` | Text secondary |
| `color.inkMuted` | `#A89E99` | Text muted |
| `color.pink` | `#F0A8CF` | Accent (front), surfaces only |
| `color.pinkDark` | `#D47BAD` | Accent (dark), surfaces only |
| `color.pinkText` | `#7A2D5A` | The accent for **type** |
| `color.pinkLight` | `#F5BADB` | Folder body on hover |
| `color.pinkDeep` | `#C966A0` | Folder tab on hover |
| `color.surfaceSunken` | `#E8E4DC` | Recessed surface: photo placeholders, binder depth, scrollbar track |
| `color.rule` | `#D3CEC9` | Diagram rules, faint labels, resting stamp fill |

Borders are the ink color at low alpha, named by role: `line.divider` (0.06),
`line.tile` (0.08), `line.card` (0.10), `line.pill` (0.20), plus `line.wash`
(0.04) for the faint fill behind pills and passport stamps. Wrap the border
ones in `hairline()` for the standard `0.5px solid`.

`surface.*` is the cream at alpha, for anything floating over page content with
a backdrop blur: `panel` (0.92) for menus, chips, and buttons, `bar` (0.95) for
the nav bars, and `scrim` / `scrimClear` for the reach-out backdrop fade.

`shade.*` is the ink at alpha behind dialogs: `light` (0.45) for the project
overlay and postcard, `heavy` (0.88) for the poster viewer and `Modal`.

`onAccent.*` is white at alpha on the pink: `muted` (0.7) for the 404 glyph,
`scrim` / `scrimHover` behind the overlay close button. Text on the pink is
`ink`, with `pinkText` for the filename eyebrow: white fails contrast there.

### Pink is for surfaces, pinkText is for type
`color.pink` is 1.61:1 on cream, well under the 4.5:1 WCAG AA floor, so it can
never carry text. Use it for folder fills, headers, bars, and illustration
strokes. Every label, eyebrow, and link-hover colour uses `color.pinkText`
(`#7A2D5A`) instead: 7.66:1 on cream, 8.36:1 on the card, 8.93:1 on white.

That value is not new. It was already in the project as the poster label in
`PosterImage`, which is why it reads as part of the palette rather than a
bolted-on accessibility colour.

The mobile nav's active icon uses `pinkText` too. An icon that marks state is a
UI component under WCAG 1.4.11 and needs 3:1, which the brand pink also misses.
The `:focus-visible` ring and the skip link border use it for the same reason:
`pinkDark` was 2.49:1 on cream.

The coursework and stamp palettes follow the same split. Each `color` /
`darkColor` pair is for fills, borders and illustration strokes; text on or
beside them is `ink` or `inkSecondary`, since every `darkColor` is under 3:1
on cream.

The readme neofetch terminal also runs on `pinkText`. It used to sit on
`pinkDark`, where even pure white text was 2.90:1, so every row failed. Its
white ramp now measures 7.57:1 for values, 4.87:1 for the titlebar label, and
4.76:1 for the row keys. The keys sit at `0.65` alpha, which is the dimmest
they can go and still clear 4.5:1 on that background: lowering it back toward
the old `0.5` reintroduces the failure.

### Keeping the palette honest
The site uses 25 distinct colors. Before adding another, check it is not a
near-duplicate of one already there: anything within CIELAB deltaE 3 of an
existing color is indistinguishable in practice and should reuse the token.

Three were folded in for exactly that reason. `#EDE8DF` and `#E8E3D8` sat
within deltaE 2.1 of `#E8E4DC` and became `surfaceSunken`; `#C8C4BF` sat within
3.7 of `#D3CEC9` and became `rule`.

Worth knowing about the binder: its two depth layers now share one color. The
stacked-paper effect never came from the color difference, which was
imperceptible, but from the 6px and 3px offsets, which are unchanged.

Hover pairs are the deliberate exception. `pink`/`pinkLight` (deltaE 7.7) and
`pinkDark`/`pinkDeep` (8.2) are meant to be small steps, and `cream`/`card`
(4.1) is the page-versus-elevated-surface distinction.

### What stays inline, and why
Three categories deliberately keep literal colors:

1. **Drop shadows.** `0 24px 80px rgba(28,25,23,0.22)` and friends are
   per-component depth, each used once. Their alphas only coincide with the
   border alphas by accident, so tokenizing them would imply a relationship
   that is not there.
2. **One-component palettes.** The passport stamp colors, the readme terminal's
   four-step white ramp, the macOS traffic lights, and the award badge colors.
   Each belongs to one component.
3. **Colors inside composite shorthands.** A value buried in a `box-shadow`,
   `drop-shadow`, or `repeating-linear-gradient` string cannot be swapped for a
   token without interpolating the whole shorthand. Where the value is genuinely
   a border role it is interpolated anyway, as in `SemesterPage`'s dashed footer
   rule, which `hairline()` could not express.

**Fonts:** `font.display` (Gloock, `--font-heading`) + `font.body` (Public
Sans, `--font-body`), self-hosted from `src/fonts` through `next/font/local`.
`text.heading` and `text.body` in `theme.ts` carry the full styles. The OG
route loads the `.ttf` copies directly, since satori cannot read `var()`.

### Hover styles
Because everything is styled with inline `style` objects, there is no `:hover`
to lean on. `src/lib/hover.ts` supplies the handler pairs instead:

| Export | Use |
|---|---|
| `accentText` | Secondary text that takes the accent: nav items, back links |
| `accentPill` | Outlined pill links, where border and label both take the accent |
| `hoverSwap(on, off)` | Any other pair, including values computed per item |
| `hoverSwapChild(sel, on, off)` | Style a descendant instead of the element itself |
| `applyStyle(styles)` | A single setter, for sharing one style across several handlers |

Spread them onto the element: `<Link style={{...}} {...accentText}>`.

These mutate `element.style` directly rather than routing hover through React
state. That is deliberate. Hover then costs no re-render, and the easing comes
from the CSS `transition` already declared on the element. Do not replace them
with `motion` components or `useState` for the sake of tidiness: that trades a
free CSS transition for a render on every pointer move.

### Shared chrome lives in src/components/ui
`Page`, `PageHeader`, `BackLink`, `PillLink`, `Button`, `Field`, `Modal`,
`StatusText`, `TextIcon`, `IconButton`.

They exist because the same markup was being retyped per page and drifting
one page at a time. Three copies of the field style had already picked 13px
against 14px, cream against card, and three different paddings; the display
heading was hand-rolled on four pages; two pages had their own back link.
That is the drift `ProjectOverlay` / `ProjectContent` share `variants.ts` to
avoid.

- `Page` switches on `variant: "column" | "centered"`. `column` is the centred
  reading column under the fixed menu bar, with the 80px top padding that
  clears it; `centered` is a single block in the middle of the viewport.
  `maxWidth` defaults to 900px, and `/coursework` passes 760px.
- `PageHeader` is the display heading and the lead paragraph.
- `BackLink` owns the arrow, so it cannot be a hyphen on one page and an
  arrow on another.
- `PillLink` is the outlined pill link (research, project links, the 404
  page). It owns its arrow too: `back` puts one before the label. `size`
  is `sm` or `md`, and `external` opens a new tab.
- `Button` takes `variant: "primary" | "quiet"` and `size: "sm" | "md"`, and
  owns the disabled dimming.
- `Field` owns the label and the control together so the `htmlFor` and `id`
  pairing cannot be forgotten. `idPrefix` keeps ids unique when a page renders
  one per row. `onChange` hands back the value, not the event.
- `Modal` is the `useDialogA11y` shell: scrim, centred panel, close button,
  title wired to `aria-labelledby`.
- `StatusText` picks the ARIA role from the tone, so an error is announced
  assertively and a neutral update is not. It renders nothing for empty
  children, which is why callers pass `""` rather than guarding.
- `IconButton` is the round icon-only button (close buttons, gallery arrows).
  `tone="accent"` sits on the pink and owns its hover.

These are plain components that spread style objects, exactly as `Pill` and
`IconTile` already do. **Not a third-party kit.** The inline-style approach is
load bearing: `hover.ts` mutates `element.style` to avoid re-renders, and
satori cannot resolve `var()` in the OG image, so a second styling system
would fight both.

What deliberately stays out: the homepage, which is an absolutely positioned
canvas; `MobileHome`; `/readme`, a full-bleed two column hero; `not-found`,
which animates its own `main`; the one-component palettes listed above; and
the `PosterImage` / `ProjectOverlay` shells, whose animation is the point.
Forcing those through a shared component would mean a prop per difference.

### Why the tokens are literal hex
Satori, which renders `src/app/og/route.tsx`, cannot resolve CSS custom
properties, and `FolderGlyph` feeds that route. A `var(--color-pink)` in
`theme.ts` would render as nothing in the OG image.

That means the brand colors are declared twice: once in `theme.ts` for
TypeScript, once in the `@theme` block in `globals.css` for `:focus-visible`
and `.skip-link`. Change both together.

## Architecture

### Homepage overlay system
The homepage (`src/app/page.tsx`) never unmounts. Clicking a folder:
1. Calls `openProject(slug, rect)` — captures the folder's `DOMRect`
2. Sets `activeProject` state
3. Calls `window.history.pushState` to update the URL to `/projects/${slug}`
4. `ProjectOverlay` mounts and animates from the folder's screen position

Closing reverses the animation and calls `window.history.pushState` back to `/`. A `popstate` listener handles the browser back button.

**Do not use `router.push` for opening/closing overlays** — it causes a full page navigation which unmounts the homepage and breaks the animation. Always use `window.history.pushState`.

### Project fallback pages
`src/app/projects/[slug]/page.tsx` exists for direct URL access and SEO, and holds the case study. It renders `ProjectContent` with a staggered fade-in, no overlay animation. The back button uses `router.push("/work")`.

### Shared project presentation
`ProjectOverlay` and `ProjectContent` show the same project at two densities:
the modal is compact, the page is roomy. The header, metadata row, and link
pills come from `src/components/project/`, and every difference between the two
lives in `variants.ts` behind a single `variant: "overlay" | "page"` prop.

Add a new shared style there rather than in either view, otherwise the two
drift. Tagline and description are exported as style objects instead of
components so each view can spread them onto its own element: the page animates
them in with `motion.p`, the overlay renders a plain `p`.

`ProjectHeader` takes the close button as `children` (only the overlay passes
one) and an optional `titleId` so the overlay can point `aria-labelledby` at the
project title.

#### The case study
The case-study fields are optional, and `ProjectContent` renders each section
from `project/CaseStudy.tsx` only when its field is set. The overlay stays the
summary and links to the page once any of them exist.

- `problem` and `solution` replace `description` on the page only as a pair.
- Gallery images without a `title` form the hero, titled ones are the steps.
  Layout follows each image's shape, which is why `width` and `height` are
  required.
- `stackGroups` is page only. `stack` still drives the overlay and `/work`.

### Shared SVG glyphs
The folder shape and the resume document icon live in
`src/components/glyphs/`. The folder is drawn at six sizes across the canvas
icons, the mobile grid, the loading and 404 screens, and the OG image, so the
path string exists in exactly one place.

`FolderGlyph` takes explicit `width` and `height` rather than deriving one from
the other, because the existing call sites round the 96:78 ratio differently
(360x292 and 120x98 in the OG image). It also takes `children`, which is how the
404 screen puts a question mark inside the folder.

**`FolderGlyph` must stay free of `"use client"` and of hooks.**
`src/app/og/route.tsx` runs on the edge runtime and renders through satori; a
client directive would break that route. For the same reason the fill transition
is applied only when the `hovered` prop is passed, so static folders emit no CSS
that satori has no use for.

### Focus handling on transient surfaces
`useRestoreFocus` moves focus into a surface when it opens and puts focus back
where it was on close. Three places use it: `ProjectOverlay` and `PosterImage`
through `useDialogA11y`, and `ContextMenu` directly.

`useDialogA11y` keeps what is specific to a modal dialog: the body scroll lock
and the Tab trap. It calls `useRestoreFocus` **last on purpose**, because React
runs cleanups in the order effects were declared and the scroll lock has to be
released before focus returns. Moving that call earlier can make restoring
focus scroll a still-locked body.

Focus is taken on the next animation frame, since these surfaces are mounted by
AnimatePresence and are not in the document when the effect first runs. A
consequence worth knowing while debugging: if `requestAnimationFrame` is
throttled, such as in a background tab, focus will not move.

`ContextMenu` does not lock scroll and does not trap Tab. It uses roving focus
instead: arrow keys, Home, and End move between rows, and Tab closes the menu
and lets focus continue past it, which is how a transient menu should behave.

### The coursework binder
`/coursework` renders the same binder twice, gated on `md` like the homepage.
The pieces live in `src/components/coursework/`, switched by `variant`:
`SemesterPage` is the ruled page, `CourseworkCover` is what shows before a
semester is picked, and `CourseworkEmblem` is the graph and sine wave mark.

**`LINE_HEIGHT` in `SemesterPage.tsx` governs the whole ruled grid.** Every
block on the page is a whole multiple of it, which is what keeps the text
sitting on the rules rather than floating between them. The desktop page also
pads its scroll container by `LINE_HEIGHT * 2`. Change it and the grid has to
be rechecked at both breakpoints.

The desktop cover groups the name with the majors so the cover's 24px gap falls
around the pair; mobile leaves all four blocks sharing one 16px gap. That is
why `CourseworkCover` varies its structure and not just its sizes.

### Mobile vs desktop
The homepage renders two separate layouts gated by `className="hidden md:block"` / `className="block md:hidden"`. Both share the same `openProject` callback and `ProjectOverlay`. The breakpoint is `md` (768px).

One `FolderIcon` serves both, switched by `variant`. Desktop draws it at 96x78
with an 11px label and takes a `position` for the absolute canvas; mobile draws
it at 64x52 with a 10px label, sits in grid flow, and adds `whileTap` since
there is no hover on touch. `ResumeIcon` and `OrgTile` follow the same
`variant` split, so `MobileHome` draws no icon of its own except the stack.

`IconTile` is chrome only, and that is deliberate. The four places that use it
animate differently on purpose: the desktop stack scales the tile but not its
label, the desktop orgs scale the whole group, the mobile stack uses Framer so
it can carry tap feedback and a brand-colored glow, and the mobile org grid is
static. Forcing one mechanism on all four would break three of them, so the
scale stays with each parent.

## Key components

| Component | Purpose |
|---|---|
| `FolderIcon` | Folder for both layouts — hover darkens, click passes `DOMRect` to `openProject` |
| `IconTile` | The 44px rounded white square behind every tech and org icon |
| `OrgTile` | One org logo and label for both layouts, switched by `variant` |
| `ResumeIcon` | The résumé link for both layouts, switched by `variant` |
| `HoverLabel` | Small caption that darkens when its parent is hovered |
| `Pill` | Outlined tag for stack entries |
| `MobileHome` | Mobile homepage — grid of folders, stack icons, org icons |
| `ProjectOverlay` | Full-screen overlay panel — animates from folder position using DOMRect offset |
| `ProjectContent` | Standalone `/projects/<slug>` body — same content, staggered fade-in |
| `project/*` | Header, metadata row, link pills, and the case-study sections |
| `glyphs/*` | `FolderGlyph` and `PdfGlyph` — the two reused SVG shapes |
| `ContextMenu` | Right-click menu on desktop canvas only — shows bio info + quick links |
| `ui/*` | `Page`, `PageHeader`, `BackLink`, `PillLink`, `Button`, `Field`, `Modal`, `StatusText`, `TextIcon`, `IconButton` |
| `DesktopCanvas` | The desktop homepage shell, shared with `/studio/desktop` so the editor matches what it arranges |
| `ContentProvider` | Carries the fetched content down the tree; `useContent()` reads it |
| `useRestoreFocus` | Focus a transient surface on open, put focus back on close |
| `MenuBar` | Top nav with live clock · `MobileNav` export for bottom mobile nav |
| `StackOrbit` | 11 scattered tech icons with brand color on hover |
| `PosterImage` | Research poster that opens a full-screen viewer, panning on desktop |
| `coursework/*` | Binder cover, emblem, and the ruled semester page for both layouts |
| `PassportStamps` | 4 inline SVG landmark stamps for global scholar cities |

## Content

Site data lives in a single `content` table on Neon, one row per module, with
the `jsonb` payload holding exactly the shape the matching `src/content` file
exports. `src/content/*.ts` is still in the repo and still the place the types
are declared, but it is now the **seed and the fallback**, not the live source.

Read it through `src/lib/content.ts`:

- `getAllContent()` / `getContent(key)` are server-side, cached under the
  `content` tag, and merge key by key over the committed seed. A key that has
  not been seeded falls back on its own rather than taking the whole site back
  to the committed copy, and an unreachable database falls back entirely, which
  on the Free plan includes a compute suspended over quota. The fallback is
  caught outside `unstable_cache`, so a failed query is never cached.
- The cache also expires after a day. That is a backstop, not the refresh
  path: a change that bypasses `setContent()`, such as SQL in the Neon console,
  never calls `updateTag()`, and on Vercel the cache survives deploys, so it
  would otherwise stay hidden indefinitely. Prerendered pages inherit the same
  period.
- The root `layout.tsx` awaits it once and hands the whole set to
  `ContentProvider`. Client components call `useContent()`. They cannot import
  `src/content` for live data any more, because a client component cannot await
  a query.
- `sitemap.ts`, `robots.ts`, and `src/app/og/route.tsx` sit outside the layout
  tree, so they call `getContent()` directly.

Writes go through `setContent()` in `src/lib/content-write.ts`, never raw SQL.
A write that reads first uses `getContentForWrite()`, which is uncached and
throws instead of falling back, so an outage cannot save the seed over the row.
It takes `unknown`, on purpose: the data arrives from a form, so the type it
claims is not evidence. The order is `requireSession()`, then the shape, then
the rules that span rows, then the write, then `updateTag()`.

`src/lib/schemas.ts` holds the Zod schemas and **fails closed**: a key with no
schema cannot be written at all. Every key now has one. The schemas added for
the JSON editor use `z.strictObject`, so a misspelt field is refused rather
than silently dropped.

`/studio/content` edits any key as JSON, one row at a time, through the
`saveContent` Server Action. It reads the row uncached and sends back the JSON
it opened with; a save is refused if the stored row has changed since, because
a save replaces the whole row. Use it instead of SQL: a SQL edit skips the
schema and the cache refresh. Saving a row unchanged republishes it, which is
the way to surface a change made outside the editor.

It opens as a form, with the raw JSON a toggle away. `SchemaForm` draws any key
from `formSchemaFor(key)`, the Zod schema turned into JSON Schema on the server,
so a new field needs no form code. The JSON text stays the only state, so both
views share one dirty check and one save. The form reads three `.meta()` keys:
`title`, `multiline`, and `hidden`, which keeps positions owned by
`/studio/desktop` out of the form without dropping them.

`assertReferencesHold()` covers what a schema cannot see, because it spans two
rows. A research entry that names a project resolves against it at render
time, so the link is checked from both sides: a projects write may not remove
a slug research still names, and a research write may not name a slug that
does not exist.


### The editor lives at /studio, not on the public page

`/studio/work` edits project descriptions. It is **not** on `/work`, and that
is the point: `/work` stays statically prerendered and carries no editor code
for the visitors who will never use it.

The alternative was an edit-mode toggle on `/work` itself, which needs the
page to know whether you are signed in. Reading the session in the root layout
would mark the whole tree dynamic and lose static rendering across the site,
so that would have meant discovering the session client-side, plus a dual-mode
row that is either a link or a form. `/studio/*` is already dynamic and
already gated by `src/proxy.ts`, so putting the editor there removes the
question instead of answering it.

`WorkRow` is shared by both behind `variant: "read" | "edit"`, the same split
`ProjectOverlay` / `ProjectContent` and `FolderIcon` already use. The read
variant hovers and is wrapped in a `Link`; the edit variant does neither and
renders whatever it is given as `children` beneath the tagline.

The Server Action in `src/app/studio/work/actions.ts` **returns** errors
rather than throwing them. `setContent` rejects in three registers: a
`Response` from `requireSession`, a `ZodError` from the schema, and a plain
`Error` from the reference check. Letting any of those escape a Server Action
gives the browser a digest and a blank screen.

Saving is explicit, not on blur, because a rejection needs somewhere to land.
There is no optimistic update: `updateTag` gives read-your-own-writes, so the
value is genuinely stored by the time the action resolves.

Adding a project opens a modal built on `useDialogA11y`, the same hook behind
the poster viewer: scroll lock, Tab trap, Escape, and focus returned to the
trigger. Two deliberate differences. A click on the backdrop does **not**
close it, because a stray click beside a long form costs more than one beside
a picture, and closing keeps whatever has been typed, since only a successful
add clears the fields.

Its panel is centred by a flex wrapper rather than `translate(-50%, -50%)`.
Framer Motion writes the element transform itself to animate `scale`, so a
translate in `style` is silently overwritten and the panel lands off-centre.

`src/lib/site-content.ts` is the composed layer the root layout actually uses:
content plus everything that used to be derived at module scope. `intro`,
`introInline`, `introWithClass`, `metaDescription` and `readmeHeading` live in
`src/lib/bio-text.ts` as pure functions of a `Bio`. They stay in code because
the database holds atoms and these are sentences composed from them; storing
the sentences would reintroduce the duplication `bio.ts` was written to remove.
`bio-text.ts` is free of `server-only` so the edge OG route can use it without
pulling in the database layer.

A route layout that reads content exports `generateMetadata`, not a static
`metadata` object. The per-route descriptions are still hand-written prose;
only `bio.name` is interpolated.

`stack` is the one row whose stored shape differs from its module shape. The
database holds `iconSlug`, not the `SimpleIcon` object, so the row does not
freeze a copy of the npm package. `src/lib/stack-icons.ts` resolves it
**server-side on purpose**: a slug lookup needs the whole `simple-icons`
namespace and a dynamic index into it cannot be tree-shaken, so resolving in
`StackOrbit` would ship the entire icon set to the browser.

`nav.ts` is deliberately not in the database. Nav links point at real routes,
so making them editable means being able to link the site at a page that does
not exist. That is structure, not content.

The table below describes the seed modules, which are also where each shape is
defined.


| File | Holds | Read by |
|---|---|---|
| `projects/index.ts` | Project entries + desktop folder positions | `page.tsx`, `MobileHome`, `/work`, `/projects/[slug]`, `sitemap.ts` |
| `stack.ts` | 11 tech icons + desktop positions | `StackOrbit`, `MobileHome` |
| `orgs.ts` | 4 org logos + desktop positions | `OrgIcons`, `MobileHome` (both through `OrgTile`) |
| `contact.ts` | Every outbound personal link | `ContextMenu`, `TakeWhatYouNeed`, `ResumeIcon`, `MobileHome`, `/readme` |
| `research.ts` | Poster entries, resolved against `projects` | `/research` |
| `coursework.ts` | 5 semesters, their courses, and their palette | `/coursework` |
| `bio.ts` | Identity facts, composed intros, the uptime epoch | `layout.tsx`, `/og`, homepage, `MenuBar`, `ContextMenu`, `/readme`, `/coursework` |
| `readme.ts` | Bio prose, the currently grid, the neofetch rows | `/readme` |
| `stamps.ts` | 4 Global Scholar cities, their photos and links | `PassportStamps`, `/readme` |

Each project entry:
```ts
{
  slug, filename, title, tagline, description,
  role, period, stack, github?, live?,
  home?: { top, left },
  problem?, solution?, client?: { name, href? }, team?,
  contributions?: { title, body, tags }[],
  gallery?: { src, alt, width, height, title?, caption? }[],
  stackGroups?: { group, items: { name, why }[] }[]
}
```

### Desktop position lives in the content file, not the page
The desktop canvas is hand-composed, and auto-placement is only a starting
point to adjust at `/studio/desktop`. The `home` field carries a project's coordinates and `desktopProjects` filters to
the entries that have one. Stack and org entries use a required `desktop` field
for the same reason. Keeping coordinates next to the data is what makes adding a
project a single edit.

### Adding a project
Use the form at `/studio/work`. It writes through `setContent`, so the schema
and the reference check both apply, and the new entry goes to the **front** of
the array: order drives `/work`, the mobile grid and `sitemap.ts`, and it is
reverse chronological, so the project being added is almost always the newest.

The form sets `home` to the most open free spot on the desktop canvas, found
by `src/lib/desktop-layout.ts` at a 1440x900 reference size. Existing folders
never move. Adjust by eye at `/studio/desktop`, which moves every canvas icon:
folders, stack and org tiles, and the resume (stored as `contact.resume.desktop`,
defaulting to 15% / 47%). Drag one, click it then click a spot, or focus it and use the arrow keys (Shift
for 5%), then Save layout. A dashed outline means an icon is crowding another,
judged at the reference size. Projects with no `home` are placed there
automatically and save with the layout.

The slug is derived from the title until the field is touched. Choose it
carefully: it is the key `research.ts` joins on and the URL of the project
page, and renaming it later is refused while a research entry points at it.

### Array order matters
The `projects` array order drives `/work`, the mobile home grid, and
`sitemap.ts`. It is currently reverse chronological. Reordering changes all three.
Desktop canvas order is irrelevant since those folders are absolutely positioned.

### Bio copy is stored as atoms, not sentences
`bio.ts` holds the facts (`name`, `study`, `school`, `majors`, `gradClass`,
`coop`, `location`) and composes the intro three ways, because the same
sentence was written six times in four different phrasings:

| Export | Used by | Shape |
|---|---|---|
| `intro` | Homepage hero, desktop and mobile | `study. tagline` |
| `introInline` | OG image, where a comma keeps it on one line | `study, tagline` |
| `introWithClass` | openGraph and twitter descriptions | `study, gradClass. tagline` |
| `metaDescription` | Root search description | adds co-op and scholar cities |

Facts stay atoms so each surface keeps its own voice: the context menu says
`Co-op at ${bio.coop}`, the readme terminal says `on co-op @ ${bio.coop}`, and
the metadata says `Software engineer co-op at ${bio.coop}`. Changing employer
is one edit without flattening those into identical wording.

The per-route `layout.tsx` descriptions are deliberately left as prose. They
are bespoke SEO copy, and interpolating fragments into flowing sentences costs
readability without buying safety. Only the repeated name is tokenized there.

### Research entries resolve against projects
Two of the three research entries are also projects. Those name the project with
a `project: "<slug>"` field, and `research.ts` reads the title, tagline,
abstract, and stack off that entry. The third is pre-collegiate work with no
project page, so it carries its own prose inline.

Before this, two roughly 800 character abstracts were duplicated verbatim
between `/research` and `projects/index.ts`. Editing one silently left the
other stale, with no broken link to give it away.

A `project` slug that matches nothing is refused when either row is saved.
An entry carries a `project` or its own prose, never both: the schema refuses
an entry with a `project` and an `abstract`. Poster-specific fields
(`poster`, `posterLabel`, `institution`, `meta`, `award`, `credit`, `link`)
belong on the research entry; prose belongs on the project.

### The readme page
Its copy lives in `readme.ts`: the three bio paragraphs, the currently grid,
and the neofetch rows. A `neofetch` row carries `kind: "text" | "uptime" |
"typewriter"` to say how it renders, which replaced a pair of booleans that had
to be set false on every ordinary row.

`lastModified` is hand maintained on purpose. It means "when the writing last
changed", so deriving it from the build would reset it on a dependency bump.

Both uptime counters read `bio.uptimeStart`. They format differently, years and
months and days in the readme terminal against months and days in the context
menu, but they measure from the same date, which used to be hardcoded twice.

### The passport stamps
`stamps.ts` is the single source for the words and photos. Where each stamp
sits is not content: `STAMP_LAYOUT` in `src/components/stamps/layout.ts` holds
`top`, `left` and `rotation` per city, so the editor cannot move a stamp. The
schema ties the stamps to that map, so a stamp cannot be added, removed or
renamed without a code change either. `/readme` renders the same array as a
mobile grid and ignores the layout.

These were separate arrays until they drifted: the mobile copy still said
Boston was `"Fall 2025"` after the desktop one had been updated to
`"Fall 2025 — Spring 2028"`. Note that value contains an em dash, which the
writing conventions below forbid. It predates this refactor and is left as
written rather than quietly reworded.

### Changing a link
Edit `contact.ts` only. Four components and the readme page read from it. The
record is keyed for components that need one specific link, and `contactLinks` is
the ordered array for components that render the whole set. Before this was
centralized, the same URL lived in three places and the context menu's LinkedIn
link had silently gone stale.

## Backend

Neon, declared as infrastructure-as-code in `neon.ts` and applied with
`neon deploy`. Three services: Lakebase Postgres, Managed Better Auth, and
Object Storage. `neon deploy` also pulls the branch's env into `.env.local`,
which is gitignored; `neon.ts` is committed and holds no secrets.

**Driver.** `@neondatabase/serverless` over HTTP, in `src/lib/db.ts`, built
lazily on first query. Neon's own guidance prefers `node-postgres` on Vercel,
and that is right for a transactional app, but `src/app/og/route.tsx` runs on
`runtime = "edge"` where `pg` cannot go. One HTTP driver that works in both
runtimes beats two drivers for a site that makes one cached query per render.

**Schema** is `db/schema.sql`, applied with `node --env-file=.env.local
db/apply.mjs`. That script uses `DATABASE_URL_UNPOOLED`: DDL must not go
through PgBouncer, which runs in transaction mode and drops session state in
ways that never name pooling as the cause. If the schema grows past a couple
of tables, replace the script with a real migration tool.

**Auth** is Managed Better Auth. `src/lib/auth/server.ts` holds the client and
`requireSession()`; `src/proxy.ts` gates `/studio` and nothing else. Neon's
recipe is a catch-all matcher with the public pages allowlisted, which is
backwards for a public portfolio with one private area: scoping the matcher
means a new public route is public by default and cannot be accidentally
locked behind a login.

There is no row-level security behind any of this, so `requireSession()` is
the entire authorization boundary. It is called in exactly one place,
`setContent()`. Writing a second session check somewhere else is the smell
that the boundary has stopped being auditable.

It checks the owner, not just a session. While `Disable Sign Up` is false on
the branch a stranger can hold a perfectly valid session, and can sign up
with the owner's email on a branch where that account does not exist.
`AUTH_OWNER_USER_ID` is the user id that may write; an unset value denies
everyone. It is an id rather than an email because the owner account is not
email-verified. Set `Disable Sign Up` on every branch by hand: `neon.ts`
cannot declare it.

`src/app/api/auth/[...path]/route.ts` forwards only `GET get-session`,
`POST sign-in/email` and `POST sign-out`, with `Cache-Control: no-store`.
Everything else 404s. Add an endpoint there before calling it from the client.

**Object Storage** has two `public_read` buckets, `project-media` and
`org-logo`, reached through `src/lib/storage.ts`. Public read because these
are images `next/image` loads on a public site; a private bucket would need a
signed, expiring URL minted per render, which cannot be statically rendered or
cached. Writes still need the branch credential. The bucket host is
branch-scoped, which is why `next.config.ts` wildcards it in
`images.remotePatterns`.

Upload each version to a **new key** and repoint the stored URL. A cached
object is only as fresh as its key, so overwriting one means serving a stale
image until the TTL expires.

**Seeding a branch.** `npm run db:seed` (`db/seed.ts`) inserts the seed map
from `src/lib/content-seed.ts` into the branch in `.env.local`, in one
statement, skipping keys that already have a row. It is a script, not a route,
so it is unreachable over HTTP. Seeding a key makes the database its source:
later edits to that `src/content` module stop showing, so change the row at
`/studio/content` instead. The report flags rows that differ from the seed.

## Writing conventions

- **No em dashes anywhere** — use colons or commas instead
- Filenames use real extensions that match the project type (`.jsx`, `.py`, `.ts`, `.sql`)
- Two families only: Gloock for headings, Public Sans for everything else, both at weight 400 with no fallback family. Headings use `-0.01em` tracking and are set apart by size
- Body text is 17px, line-height 1.5, at most 75ch per line (`text.body`)
- No italics, no monospace, and no uppercase label or 01/02/03 numbering above a heading. Numbers use `tabular-nums`, set globally on `body`
- Separate metadata with commas, not middle dots, and put no arrow after a link label
- Stack pills come from the `Pill` component. Do not hand-roll one
- UI icons come from Phosphor (`@phosphor-icons/react/ssr`, which works in server and client components) at `weight="light"`. Two exceptions: the active mobile nav icon is `weight="fill"`, so state reads by shape and not only colour, and the poster's 11px zoom badge is `"regular"` to stay legible. An icon inside text, such as a link arrow, uses `ui/TextIcon`; do not type a `→` or `×` character. Brand logos, the folder, the PDF glyph and the illustrations stay custom SVG

## Metadata

The canonical origin lives in `src/lib/site.ts` as `siteUrl`. Three files read
it: `layout.tsx` (author URL, `openGraph.url`, and `metadataBase`), `robots.ts`,
and `sitemap.ts`.

**Connecting the custom domain is one edit.** Change `siteUrl` to
`https://oliviahill.dev` and the metadata, sitemap, and robots.txt all follow.
No trailing slash: Next resolves relative metadata URLs such as `/og` against
`metadataBase`.

Page descriptions come from `src/content/bio.ts`. The per-route
`layout.tsx` files hold their own bespoke descriptions, which is deliberate.

## What not to change

- The `window.history.pushState` approach for overlay URL sync — do not replace with `router.push`
- The `overflow: "hidden"` / `transform: scale()` separation in `PosterImage` (`src/components/PosterImage.tsx`) — they must be on separate elements or scale won't render
- Tailwind v4 uses CSS-first config — do not create a `tailwind.config.js`
- The `md` breakpoint gates mobile vs desktop layout on the homepage — do not change to `lg`
- Content lives in the `content` table and is read through `src/lib/content.ts`: do not import `src/content` for live data in a component, and do not re-declare project, stack, org, contact, or bio data inside one
- `requireSession()` is called in exactly one place, `setContent()`: there is no row-level security behind it, so do not add a second session check elsewhere
- `src/lib/schemas.ts` fails closed: do not make an unknown key fall through unvalidated, and do not write a key before its schema exists
- Stamp positions live in `STAMP_LAYOUT`, in code: do not move `top`, `left` or `rotation` back into the stamps content
- `/work` must stay statically rendered and free of editor code: the editor lives at `/studio/work`, which is already dynamic and already gated
- Shared chrome comes from `src/components/ui`: do not hand-roll another page shell, heading, back link, input, button or status line, and do not bring in a component kit, since inline styles are what `hover.ts` and satori both depend on
- `src/lib/stack-icons.ts` must stay server-side: a dynamic index into `simple-icons` cannot be tree-shaken, so resolving in a client component ships the whole icon set
- `StackGlyph` takes `path` and `hex`, not a `SimpleIcon`, for the same reason: do not give it back a dependency on the icon package
- `db/apply.mjs` must use `DATABASE_URL_UNPOOLED`: DDL through PgBouncer fails in ways that never mention pooling
- `src/proxy.ts` gates `/studio` by matcher, not by allowlisting every public page, so do not invert it
- `ProjectOverlay` and `ProjectContent` share `src/components/project/` — do not restyle one view in isolation, change the variant instead
- `FolderGlyph` must not gain `"use client"` or any hook — the edge-runtime OG route imports it
- Tokens in `src/lib/theme.ts` must stay literal hex — satori cannot resolve `var()` in the OG image
- Do not type a brand hex literal in a component — import the token so the two never drift
- Do not hardcode the site origin — import `siteUrl` from `src/lib/site.ts`
- Hover handlers mutate `element.style` on purpose — do not convert them to state or `motion`
- `useDialogA11y` must call `useRestoreFocus` last — cleanup order releases the scroll lock before focus returns
- `ContextMenu` clamps itself with a measured `offsetHeight`, not a constant — do not reintroduce a guessed `MENU_HEIGHT`