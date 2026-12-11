# Portfolio Modernization Plan

Target end state: **Next 16 · React 19 · TypeScript · Tailwind v4 · zero MUI**, statically rendered, with CSS-driven responsiveness and a class-based dark mode.

## Ordering rationale

Two ordering decisions drive everything else:

1. **Dark mode is rewritten before Tailwind, not with it.** Roughly half the `styled()` code in this repo exists only to thread `textColor` / `lighttext` / `darktext` down the tree. Once the theme is a `dark` class on `<html>`, that plumbing has nothing to do, and each component migration in Phase 2 becomes a deletion instead of a translation.

2. **The Next/React upgrade lands after MUI is gone, not before.** MUI v5 + emotion have real friction with React 19. Upgrading first means debugging a library we are about to delete. Once Phase 2 removes MUI, the React 19 jump is close to free.

TypeScript follows the same logic: Phase 0 sets up the _infrastructure_ (`tsconfig.json` with `allowJs`), and files convert to `.tsx` as they're rewritten in Phase 2. Converting first and rewriting second is double work.

## Working setup

The site deploys from `master`. Do this work on a long-lived `modernize` branch with one merge per phase, using Netlify deploy previews to check each phase before it reaches production.

**Definition of done for every phase:**

```bash
npm run format:check && npm run lint && npm run typecheck && npm run build && npm run test:e2e
```

plus a manual pass in both themes at 375px / 768px / 1440px.

---

## Baseline (measured at start of Phase 0, Next 14.2.5)

| Route         | Page JS | First Load JS | Render      |
| ------------- | ------- | ------------- | ----------- |
| `/`           | 51.7 kB | **232 kB**    | `ƒ` dynamic |
| `/contact`    | 39.3 kB | **207 kB**    | `ƒ` dynamic |
| shared chunks | —       | 87.3 kB       | —           |

Both routes are dynamic purely because of the `headers()` call — Phase 3.3 should flip both to `○` static. Phase 2 should move the First Load numbers substantially, since MUI + emotion + react-pdf dominate that 232 kB. Re-measure at the end of Phases 2, 3, and 4.

## Phase 0 — Tooling and dead code

No behavior changes. Establishes the baseline so every later diff is readable.

### 0.1 Lint and format

`npm run lint` is scripted in [package.json:9](../package.json#L9) but ESLint isn't installed and no config exists, so it currently cannot run.

```bash
npm i -D eslint@^9 eslint-config-next@^16 prettier@^3 eslint-config-prettier
```

Create `eslint.config.mjs` (flat config) and `.prettierrc`. Formatting has drifted — `Navbar` / `Landing` / `layout` use single quotes and no semicolons, `Footer` / `Tools` / `page` use double quotes and semicolons. Settle it in `.prettierrc` and reformat the tree in **one commit, separate from everything else.**

### 0.2 TypeScript infrastructure

```bash
npm i -D typescript @types/react @types/react-dom @types/node
```

Replace [jsconfig.json](../jsconfig.json) with a `tsconfig.json` carrying the same `@/*` path alias, plus `"allowJs": true` and `"strict": true`. Nothing converts yet.

> TypeScript 7 (the native compiler) is current. If it fights `eslint-config-next`, pin `typescript@^5.9` — the plan is unaffected either way.

### 0.3 Prune dependencies

| Package               | Why                                                                                            |
| --------------------- | ---------------------------------------------------------------------------------------------- |
| `react-router-dom`    | Never imported. A router dependency in a Next app is a confusing signal in a repo people read. |
| `react-device-detect` | Only a commented-out import at [layout.jsx:7](../src/app/layout.jsx#L7).                       |

### 0.4 Delete dead code

- [usewindowsize.js](../src/utils/helpers/usewindowsize.js) — unused, and reads `window` inside the initial `useState`, which is a hydration mismatch. Phase 3 replaces it.
- [Tools.jsx:96-114](../src/app/subpages/Tools.jsx#L96-L114) — `index % 2 === 0 ? (…) : (…)` where both branches are byte-identical. Keep one.
- [ResumeModal.jsx:53-57](../src/app/components/ResumeModal.jsx#L53-L57) — `Loading` has no `return`, so it renders nothing.
- [ProjectModal.jsx:74-83](../src/app/components/ProjectModal.jsx#L74-L83) — commented-out animation logic.
- Unused imports: `useTheme` in [AppContainer.jsx:11](../src/app/AppContainer.jsx#L11), `createTheme` in [layout.jsx:3](../src/app/layout.jsx#L3), six MUI imports in [page.jsx:3](../src/app/page.jsx#L3), and others ESLint will surface.
- Missing `key` props at [Projects.jsx:204](../src/app/subpages/Projects.jsx#L204) and [ProjectModal.jsx:118](../src/app/components/ProjectModal.jsx#L118).
- Collapse [Tools.jsx:159-189](../src/app/subpages/Tools.jsx#L159-L189) — the same eight-line animate-out/swap/animate-in sequence written four times — into one helper. Note it currently drives the _tools_ scope with `langaugesAnim`, the languages animator (typo included).

**Exit criteria:** lint and build clean, zero console warnings in dev.

### Phase 0 outcome — ✅ complete

Lint went from **27 errors to 0**. The 26 remaining warnings are the deferred rules, each tagged in `eslint.config.mjs` with the phase that removes it. Build passes; both routes verified at HTTP 200 against `npm start`. Bundle unchanged, as expected — everything removed was already tree-shaken.

Deviations from the plan as written:

- **`typescript@^5.9`, not `^7`.** Phase 0 is meant to be zero-risk; debugging the native compiler port against Next 14 isn't. Revisit in Phase 4.
- **`@types/react` pinned to `^18`.** npm resolved it to v19 against a React 18 runtime. Harmless while no `.tsx` files exist, but it would produce confusing errors the moment Phase 2 starts converting components.
- **`lint` script is `eslint .`, not `next lint`.** Next 14 predates flat-config support, and `next lint` is removed in Next 16 — this form works now and survives Phase 4.
- **Added `.gitattributes`** (`* text=auto eol=lf`). Not in the original plan, but without it the Windows CRLF working copy would have made the Prettier commit churn every line of every file.
- **Deferred-rule baseline in `eslint.config.mjs`.** `static-components` (19x) and `set-state-in-effect` (3x) are set to `warn` rather than left failing, so `npm run lint` stays exit-0 and new errors stay visible. Both are Phase 2/3 deletions.
- **Pulled forward from Phase 3.3:** the redundant `<link rel="stylesheet">` in `layout.jsx`, since ESLint flagged it (`@next/next/no-css-tags`) and removing it is risk-free.
- **One intentional behavior change:** `ResumeModal`'s `Loading` component was missing its `return`, so no spinner ever rendered. Now it does. Everything else in Phase 0 is behavior-preserving.

Also worth knowing: `npx tsc --noEmit` currently passes **trivially** — `include` only matches `.ts`/`.tsx` and none exist yet. It becomes real validation as Phase 2 converts files. Don't read the green check as coverage.

One useful confirmation: `eslint-config-next@16` ships React-Compiler-aware rules, and `react-hooks/static-components` independently flagged all 19 `styled()`-in-render sites — the same finding as the manual audit, arrived at separately.

---

## Phase 1 — Design tokens and theme

### 1.1 Tailwind v4

```bash
npm i tailwindcss@^4 @tailwindcss/postcss
npm un autoprefixer   # v4 handles prefixing internally
```

`postcss.config.js` becomes:

```js
module.exports = { plugins: { "@tailwindcss/postcss": {} } };
```

Delete `tailwind.config.js` entirely — v4 is CSS-first, and `preflight: false` (the MUI truce) goes away with it. Content detection is automatic.

### 1.2 Fonts

Keep `next/font` — it self-hosts and eliminates the render-blocking Google Fonts `<link>` tags currently duplicated at [contact/page.jsx:99-108](../src/app/contact/page.jsx#L99-L108). Move the four font definitions out of `theme.js` into `src/lib/fonts.ts`, adding a `variable` to each:

```ts
export const londrina = Londrina_Solid({
  weight: ["300", "400"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-display",
});
// jaldi → --font-body · Eagle_Lake → --font-magic-sub
// localFont("../../public/fonts/Belwe-Std-Bold.otf") → --font-magic
```

Apply the variable classes on `<html>` in the root layout.

### 1.3 Token layer

All values below come straight from [theme.js](../src/theme.js) — this is a rename, not a redesign. In `globals.css`:

```css
@import "tailwindcss";

@custom-variant dark (&:where(.dark, .dark *));

@theme {
  --color-brand: #3b7a9e; /* palette.primary.main   */
  --color-deep: #152c38; /* primary.dark  / text.dark  */
  --color-mid: #375668; /* primary.middle */
  --color-pale: #d9d9d9; /* primary.light / text.light */
  --color-sage: #c4c8bc; /* accent.medium   */
  --color-teal: #3a9e82; /* accent.analogous */
  --color-mint: #a6c9bf; /* accent.midLight  */
  --color-cream: #e6f0e5; /* accent.light     */
  --color-clay: #9e743a; /* accent.complement */

  --font-display: var(--font-display);
  --font-body: var(--font-body);
  --font-magic: var(--font-magic);
  --font-magic-sub: var(--font-magic-sub);
}

/* Semantic tokens that flip with the theme. `@theme inline` keeps the
   var reference live so it resolves per-element instead of being frozen. */
@layer base {
  :root {
    --fg: var(--color-deep);
    --grad-a: var(--color-mint);
    --grad-b: var(--color-sage);
  }
  .dark {
    --fg: var(--color-pale);
    --grad-a: var(--color-deep);
    --grad-b: var(--color-mid);
  }
  body {
    color: var(--fg);
    background: linear-gradient(to bottom, var(--grad-a) 2%, var(--grad-b) 50%, var(--grad-a) 100%);
  }
}

@theme inline {
  --color-fg: var(--fg);
}
```

This kills the duplicated gradient currently maintained in both [theme.js:67-80](../src/theme.js#L67-L80) and [globals.css:22](../src/app/globals.css#L22).

MUI's breakpoints (600/900/1200/1536) differ from Tailwind's defaults (640/768/1024/1280). **Adopt Tailwind's defaults** rather than porting MUI's — the layouts get re-cut in Phase 3 anyway, and matching Tailwind means no custom breakpoint block to maintain.

### 1.4 Rewrite the theme context

[DarkModeContext.js](../src/utils/helpers/DarkModeContext.js) currently holds three `useState`s that must be manually kept in sync, and `handleDarkMode` reads the **stale** `isDarkMode` when it mutates `document.body.style` — so the DOM and React state can disagree. Replace with `src/lib/theme-context.tsx`:

- One `theme: "light" | "dark"` value; everything else derives from it.
- Effect toggles `.dark` on `documentElement` and writes `localStorage`.
- Initial value: `localStorage` → `prefers-color-scheme` → `dark`.
- Expose `{ theme, setTheme, toggleTheme }`. Nothing else. No colors cross the context.

Add a small blocking script in `<head>` to set the class before paint, or the page flashes light on every load:

```tsx
<script
  dangerouslySetInnerHTML={{
    __html: `try{var t=localStorage.getItem('theme')||(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark');
   document.documentElement.classList.toggle('dark',t==='dark')}catch(e){}`,
  }}
/>
```

**Exit criteria:** toggle flips the class and persists across reload; no flash on hard refresh; MUI still renders (both systems coexist through Phase 2).

### Phase 1 outcome — ✅ complete

Tailwind v4.3.3 generating correctly alongside MUI; tokens, semantic vars, and font utilities all present in the built CSS. Lint holds at 0 errors / 26 warnings (no new debt), `tsc` clean, both routes 200.

Corrections to the plan as written:

- **Preflight stays off through Phase 1.** The plan said `preflight: false` "goes away" with the v3 config. Wrong: preflight was a truce with MUI, and MUI doesn't leave until Phase 2. Enabling it now would reset margins, borders, and form styles under every MUI component still rendering. Tailwind v4 supports importing layers piecemeal, so `globals.css` imports `theme.css` and `utilities.css` but **not** `preflight.css`. Phase 2 adds that import and deletes the manual resets at the bottom of the file.
- **`--color-teal` renamed to `--color-jade`.** Tailwind v4 ships a `teal-*` scale; a bare `teal` alongside it reads as a collision.
- **next/font variables are `--ff-*`, not `--font-*`.** `--font-display: var(--font-display)` is self-referential. The raw font variables use `--ff-*` and the `@theme` block maps them onto Tailwind's `--font-*` tokens, which is what produces `font-display` / `font-body` / `font-magic` utilities.
- **The context uses `useSyncExternalStore`, not `useState` + a sync effect.** The `dark` class on `<html>` is the single source of truth and React subscribes to it, so there is no second copy of the state to reconcile. The first draft used a mount effect and tripped the very `set-state-in-effect` rule this plan defers — adding to the baseline rather than working within it. Phase 3's viewport hook should use the same pattern.
- **`useThemeMode`, not `useTheme`** — MUI's `useTheme` is still imported in several files and the collision would be confusing.
- **The old context is kept at its existing path** with a documented compat shim (`isDarkMode`, `handleDarkMode`, `textColor`, `background`, `lighttext`, `darktext`) so the ~7 MUI consumers keep working. Moving it to `src/lib/` happens in Phase 2 alongside the consumers, rather than churning imports twice.

**Behavior change to be aware of:** first-time visitors now get their system `prefers-color-scheme` instead of always landing in dark mode. Returning visitors get their stored choice. If you'd rather the site always open dark regardless of system setting, that's one clause in `themeScript` in [layout.jsx](../src/app/layout.jsx).

**Not a bug, for future reference:** `--color-jade` does not appear in the built CSS yet. Tailwind v4 prunes theme variables no utility references — `--color-teal-700` survives only because `outline-teal-700` is used in `CardBackSide`. Each token materializes as Phase 2 starts using it.

---

## Phase 2 — Migrate off MUI

Leaf-first, so no component is rewritten twice. Convert each file to `.tsx` as you touch it. **One commit per component**, each independently revertable.

### 2.0 Replacements to establish first

**Icons** — `npm i lucide-react`, then: `WbSunny→Sun`, `DarkModeOutlined→Moon`, `Menu→Menu`, `Close→X`, `OpenInNew→ExternalLink`, `Download→Download`, `AccountCircle→CircleUserRound`. Lucide has deprecated its brand marks, so paste GitHub and LinkedIn in as inline SVGs from Simple Icons — two small components, no dependency.

**A shared `<Modal>`** — build this before 2.5. A native `<dialog>` gives Escape handling, backdrop, focus trap, and inert background for free; all of that is currently either hand-rolled or missing. Both modals then hold only their content.

**Animation strategy — Motion owns everything stateful.** Tailwind replaces emotion as the _styling_ engine, but emotion is also doing animation work in two places, and those go to Motion rather than to CSS keyframes:

| Today                                                                                   | After                                             |
| --------------------------------------------------------------------------------------- | ------------------------------------------------- |
| emotion `keyframes` → `fan()` ([Projects.jsx:83](../src/app/subpages/Projects.jsx#L83)) | Motion `variants` + `staggerChildren` (Phase 3.5) |
| MUI `Collapse` ([Navbar.jsx:165](../src/app/components/Navbar.jsx#L165))                | Motion `AnimatePresence` + height variants        |
| MUI `Modal` backdrop fade                                                               | Motion `AnimatePresence` on the shared `<Modal>`  |

Motion is already a dependency and already drives the logo spin, the tools-list toggle, and `RotatingCard`, so this consolidates rather than adds. The dividing line: **Tailwind for static styling and simple hover/focus transitions; Motion for anything with enter/exit, orchestration, or gesture state.** Reaching for `@keyframes` in CSS should be the exception.

### 2.1 Migration order

| #   | File                             | Notes                                                                                                                                                                                                                                                       |
| --- | -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | `CardBackSide`                   | Mostly Tailwind already; only `Typography` + `styled` wrappers to drop.                                                                                                                                                                                     |
| 2   | `MCard`                          | `Card`/`CardHeader`/`CardMedia`/`CardContent`/`CardActions` → semantic divs. Replace `useMediaQuery(down('xl'))` with `xl:` classes. Convert the JSDoc block at [MCard.jsx:102-117](../src/app/components/MCard.jsx#L102-L117) into a real props interface. |
| 3   | `RotatingCard`                   | No MUI. But delete the `ResizeObserver` at [Landing.jsx:107-128](../src/app/subpages/Landing.jsx#L107-L128) and the two width/height states it feeds — a shared `relative` wrapper with `absolute inset-0` on both faces does this in CSS.                  |
| 4   | `Footer`                         | Small. Removes a `styled()` defined inside the render body.                                                                                                                                                                                                 |
| 5   | `ResumeModal`                    | See 2.2 — this one shrinks a lot.                                                                                                                                                                                                                           |
| 6   | `ProjectModal`                   | Onto the shared `<Modal>`. Fix the deprecated `layout="fill" objectFit="cover"` at [ProjectModal.jsx:106-107](../src/app/components/ProjectModal.jsx#L106-L107) → `fill className="object-cover"`.                                                          |
| 7   | `Navbar`                         | Largest: six `styled()` wrappers plus `AppBar`/`Toolbar`/`Collapse`. `Collapse` → Motion `AnimatePresence` with `height: 0 → auto`. Move the `:before` rules in [styles.css](../src/app/components/styles.css) to `dark:` utilities and delete the file.    |
| 8   | `Landing` · `Tools` · `Projects` | Structure changes land in Phase 3; here, only swap styling.                                                                                                                                                                                                 |
| 9   | `contact/page`                   | Five `styled()` in the render body plus the whole `FormBox` selector-override block — that's ~60 lines that become a handful of `input` classes.                                                                                                            |
| 10  | Teardown                         | Delete [theme.js](../src/theme.js) and [AppContainer.jsx](../src/app/AppContainer.jsx) (providers move into the root layout).                                                                                                                               |

### 2.2 ResumeModal, specifically

Drop `react-pdf` and the pdf.js worker pulled from unpkg at runtime ([ResumeModal.jsx:10](../src/app/components/ResumeModal.jsx#L10) — an external CDN dependency on every resume view, and a classic version-skew break). Serve `/assets/docs/ZAllenResume.pdf` in an `<iframe>` on desktop, direct link on mobile — which is already the mobile path at [Navbar.jsx:196-202](../src/app/components/Navbar.jsx#L196-L202).

This cascades further than it looks. The PDF is currently a webpack `asset/resource` import, so removing it empties [next.config.mjs](../next.config.mjs) — the `canvas`/`sharp` externals exist only for react-pdf. **A custom webpack config is the main thing that blocks Turbopack, which Next 16 uses by default.** Deleting it is what makes Phase 4 straightforward.

### 2.3 Teardown

```bash
npm un @mui/material @mui/icons-material @mui/material-nextjs \
       @emotion/react @emotion/styled @emotion/cache react-pdf
```

**Exit criteria:** `grep -r "@mui\|@emotion" src/` returns nothing. Bundle size measured before and after (expect a large drop — MUI + emotion + react-pdf is the bulk of the JS).

### Phase 2 outcome — ✅ complete

Zero MUI or emotion imports remain, and no `css-*` / `Mui*` classes appear in the served HTML. **Lint went 26 warnings → 0 with both deferred rules restored to full `error`**, so the baseline block is gone from `eslint.config.mjs`. `tsc` clean, both routes 200.

| Route      | Before | After      | Change        |
| ---------- | ------ | ---------- | ------------- |
| `/`        | 232 kB | **182 kB** | −50 kB (−22%) |
| `/contact` | 207 kB | **149 kB** | −58 kB (−28%) |

Dependencies removed: `@mui/material`, `@mui/icons-material`, `@mui/material-nextjs`, `@emotion/react`, `@emotion/styled`, `@emotion/cache`, `react-pdf`, `react-scroll` (never imported), `react-intersection-observer`. Added: `lucide-react`, `clsx`.

**Work pulled forward from later phases**, because the MUI removal forced it:

- **Phase 3.5 (card fan).** It was built on emotion `keyframes`, so it had to move now. Five `nth-child` blocks → a five-entry transform array driven by Motion `variants` + `whileInView`.
- **Phase 3.4 (MarginContext).** `Margin` was built on MUI's `Unstable_Grid2`. Porting it only to delete it next phase would have been churn, so it's gone; pages own their width now.
- **Phase 3.1 for Landing.** Its two `isMobile` branches were near-duplicates. Writing that duplication twice in Tailwind and merging it later was wasted work, so Landing is already CSS-responsive and reads no theme or viewport context at all.
- **Phase 3.3 provider nesting.** Moving providers inside `<body>` was a natural consequence of deleting MUI's wrapper components.

**Corrections to the plan:**

- **Preflight stayed off until teardown, not enabled in Phase 1.** Already noted under Phase 1, but worth repeating: it went on only after the last MUI component was gone. Turning it on also _restored_ fidelity rather than reducing it — MUI's `Typography` defaults to `margin: 0`, so the no-preflight intermediate had stray default `<p>` margins the original never had.
- **lucide-react has no brand icons in v1.** GitHub and LinkedIn are inlined from Simple Icons instead of adding a second icon package.
- **`clsx` was added.** Not in the plan, but conditional class composition across ten components justified 239 bytes.

**Defects found and fixed during the port:**

- MUI `Typography` defaulted to near-black text via `palette.text.primary`. Plain `<p>` inherits `--fg`, which is _light_ in dark mode — `MCard`'s description would have gone invisible on its cream panel. Card-internal text is now explicitly colored.
- Nav buttons used `border: none` in dark mode and `2px` in light, shifting the layout 4px on every theme toggle. Border width is now constant.
- Landing passed `"./assets/img/Me.jpg"`, which resolved only because that card renders on `/`. Now root-relative.
- The center fan card passed `null` for rotation, producing `rotate(null)` — an invalid transform browsers dropped, so its intended offset never applied. **The port preserves what actually rendered, not the apparent intent**; if the card was meant to sit ~14vh higher, that is a deliberate one-line change in `fanLayout`.

**Known behavioral changes to check visually:**

- **Breakpoints shifted** from MUI's 600/900/1200/1536 to Tailwind's 640/768/1024/1280, as decided in Phase 1. Expect small differences near those edges.
- **Landing's two-column layout now begins at `lg` (1024px).** Previously the split was driven by a server-inferred `isMobile` at ~768px while the inner grid used MUI `lg` spans, leaving 768–1024px loosely defined. It is now explicitly stacked below 1024px.
- **Page width is max-width-based, not percentage-based** (`max-w-7xl` / `max-w-4xl` vs. 10/12 and 8/12 columns). Content no longer grows without bound on ultrawide displays.
- **Modals animate in but close instantly.** Exit animation requires holding `<dialog>` open until the animation settles; the previous exit animations were commented out or janky, so this is not a regression.

---

## Phase 3 — Responsive architecture

### 3.1 The rule

**CSS decides layout; JS decides behavior.** `isMobile` is currently used to branch entire JSX trees, which is why [Landing.jsx:155-208](../src/app/subpages/Landing.jsx#L155-L208) contains the "Building smart, performant, & accessible" block twice, verbatim. Collapse each pair into one tree with `md:` classes.

This isn't only a DRY win — it's what makes a client-derived `isMobile` safe. A `matchMedia` hook cannot know the viewport during SSR, so anything branching on it flashes or mismatches on hydration. CSS has no such problem.

After the collapse, the genuine JS consumers are few: the resume open-vs-modal choice in `Navbar`, and Swiper's `slidesPerView` in [Tools.jsx:209,241](../src/app/subpages/Tools.jsx#L209) (which Swiper's own `breakpoints` option can handle instead, possibly reducing it to zero).

### 3.2 The hook and provider

`src/lib/viewport-context.tsx` — one `matchMedia` listener at the provider, read through `useSyncExternalStore`:

```ts
const isMobile = useSyncExternalStore(
  subscribe, // mql.addEventListener("change", cb)
  () => !window.matchMedia("(min-width: 768px)").matches,
  () => false, // server snapshot
);
```

Consumers call `useIsMobile()`. Resizing now updates live with no refresh. Keep the `768px` literal in one place, matching Tailwind's `md`.

### 3.3 Restore static rendering

Delete the `headers()` call at [layout.jsx:16-18](../src/app/layout.jsx#L16-L18). It opts the **entire site** out of static generation for a user-agent sniff that Phase 3.2 has now replaced. Also remove the stray `<link rel="stylesheet" href="./globals.css">` at [layout.jsx:24](../src/app/layout.jsx#L24) — the file is already imported, and that relative path 404s on `/contact`.

Restructure to `<html><body>{providers}{children}</body></html>`. Currently the providers sit _between_ `<html>` and `<body>`, which works only because none of them render a DOM node.

Verify with `npm run build` — routes should report as static (`○`), not dynamic (`ƒ`).

### 3.4 Delete MarginContext

[Margin.jsx](../src/app/components/Margin.jsx) owns a 12-column grid that each _page_ reaches up through context to reconfigure on mount ([page.jsx:12-14](../src/app/page.jsx#L12-L14), [contact/page.jsx:83-86](../src/app/contact/page.jsx#L83-L86)) — inverted data flow. The contact page then needs an `isLoading` flag purely to hide the resulting layout shift.

Replace with a container class the page owns:

- Home: `<main className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">`
- Contact: same with `max-w-4xl` (matching today's narrower `edges: 2, center: 8`)

Then delete `MarginContext.js`, `Margin.jsx`, and the `isLoading` gate at [contact/page.jsx:111](../src/app/contact/page.jsx#L111).

### 3.5 Rebuild the card fan

[Projects.jsx:163-164](../src/app/subpages/Projects.jsx#L163-L164) hardcodes `pageWidth = 1920` / `pageHeight = 1080` — presumably why `useWindowSize` was written and then abandoned. Worse, `fan()` at [Projects.jsx:78-94](../src/app/subpages/Projects.jsx#L78-L94) returns `undefined` when `triggerAnim` is false, emitting literal `animation: undefined 0.5s forwards` into the stylesheet.

Rebuild in Motion: a `motion.ul` container with `whileInView` plus `variants` and `staggerChildren`, and one `motion.li` variant per card carrying its own `rotate` / `x` / `y` in viewport-relative units. The five near-identical `nth-child` blocks at [Projects.jsx:120-139](../src/app/subpages/Projects.jsx#L120-L139) collapse into a five-entry array of transforms.

This also drops `react-intersection-observer` — Motion's `whileInView` covers the one thing it was imported for at [Projects.jsx:151](../src/app/subpages/Projects.jsx#L151) — and removes the `triggerAnim` state entirely, since `whileInView` with `viewport={{ once: true }}` expresses "animate on first scroll-in" directly.

**Exit criteria:** dragging the browser from 1440 → 375 reflows correctly with no refresh; build reports static routes.

### Phase 3 outcome — ✅ complete

Sections 3.4 (MarginContext) and 3.5 (card fan) already landed in Phase 2, where the MUI removal forced them. What remained was the viewport context, the last `isMobile` branches, and static rendering.

| Route      | Before      | After          |
| ---------- | ----------- | -------------- |
| `/`        | `ƒ` dynamic | **`○` static** |
| `/contact` | `ƒ` dynamic | **`○` static** |

Bundle unchanged at 182 kB / 149 kB. Lint 0, `tsc` clean.

Verified: served HTML is byte-identical to `.next/server/app/index.html`, contains all five project names, and is **byte-identical across desktop and mobile user agents** — which is the direct proof the UA sniff is gone.

- **Navbar reads no viewport state at all.** Both navs render and CSS picks one. The trick was giving each tree its own resume behavior — desktop opens the modal, mobile opens the PDF — which removed the last reason to branch in JS.
- **Projects keeps its JS branch, deliberately.** Swiper measures slides on init, so mounting it inside a `display:none` container gives every slide zero width with no recovery short of a manual `update()`. Rendering both trees would also double-mount five cards. This is the documented exception to the CSS-first rule, not an oversight.

**Correction made during verification:** the hook's `getServerSnapshot` first returned `null`, on the reasoning that the viewport is genuinely unknowable during SSR. That was wrong in effect — it left the projects section **empty in the prerendered HTML**, a regression against the old UA sniff, which at least server-rendered a real tree. It now returns `false`, so the desktop tree ships in the static markup carrying Motion's `initial` variant (`opacity: 0`): crawlable, but invisible until the client picks a tree. Confirmed in the built output — five cards present, each with `opacity:0` inline.

> **Verification gotcha, twice burned.** On Windows `pkill -f next-server` does **not** reliably kill the dev/prod server. `npm start` then fails with `EADDRINUSE`, the shell keeps going, and `curl` silently reads the _previous_ build — which looks like a passing or failing test that has nothing to do with your changes. Kill by PID instead, and check the log:
>
> ```bash
> for pid in $(netstat -ano | grep ":1870.*LISTENING" | awk '{print $NF}' | sort -u); do
>   taskkill //F //PID $pid
> done
> npm start > /tmp/next.log 2>&1 &
> sleep 10 && grep -q EADDRINUSE /tmp/next.log && echo "STALE SERVER — results invalid"
> ```
>
> Comparing served bytes against `.next/server/app/index.html` catches it immediately.

---

## Phase 4 — Framework upgrade

Cheap now, because MUI and the custom webpack config are both gone.

```bash
npx @next/codemod@latest upgrade latest    # next@16, react@19, react-dom@19
npm i motion@^12 swiper@^14
npm i -D eslint-config-next@^16
```

Watch for:

- `next/image` — any remaining `layout` / `objectFit` props (Phase 2.6 covers the known one).
- Swiper 13→14 — CSS import paths and module changes; check the two `StyledSwiper` usages.
- React 19 — `ref` is now a regular prop; `forwardRef` wrappers can be unwound.
- Turbopack should now be the default with no config; confirm `next build` doesn't fall back.

**Exit criteria:** clean build on Turbopack, no peer warnings, deploy preview matches Phase 3 visually.

### Phase 4 outcome — ✅ complete

| Package               | From                   | To          |
| --------------------- | ---------------------- | ----------- |
| `next`                | 14.2.5                 | **16.3.2**  |
| `react` / `react-dom` | 18                     | **19.2.8**  |
| `motion`              | 11                     | **12.43.0** |
| `swiper`              | 11                     | **14.1.0**  |
| `@types/react`        | 18 (pinned in Phase 0) | **19**      |

Builds on **Turbopack** by default — confirmed in the banner, `▲ Next.js 16.3.2 (Turbopack)`. No intervention needed, because Phase 2 emptied `next.config.mjs`; that webpack block was the standing blocker.

**No source changes were required.** Everything the plan anticipated had already been handled: `next/image`'s `layout`/`objectFit` in Phase 2, `headers()` in Phase 3. `swiper/react` and every CSS subpath survive in v14, so the two-major Swiper jump was a version bump only. Lint, `tsc`, and build all exit 0; both routes still `○` static and byte-identical across user agents.

- **`motion@11` pins `react@^18`**, which blocks installing the React 19 types until Motion is upgraded in the same step. Do them together.
- **Next 16 rewrites `tsconfig.json`** on first build: `jsx` → `react-jsx`, plus a `.next/dev/types` include.
- **Swiper was on 11, not 13.** The plan said "Swiper 13→14"; it was actually a two-major jump. Harmless, but the plan was wrong about the starting point.

**TypeScript 7: attempted, reverted.** It typechecks cleanly and is dramatically faster (build TS step 1858 ms → **409 ms**), but `typescript-eslint` refuses to load against it:

> `typescript-eslint does not support TS 7.0` — tracked for TS ≥ 7.1 in [typescript-eslint#10940](https://github.com/typescript-eslint/typescript-eslint/issues/10940)

Breaking lint entirely is disqualifying, so the project stays on `typescript@^5.9`. **Retry when typescript-eslint ships TS 7 support** — the speedup is worth returning for.

**Bundle measurement has no successor metric.** Next 16 dropped the per-route size table, so the 182 kB / 149 kB First Load JS figures from Phases 2–3 cannot be compared forward. A proxy (summing every `/_next/static/*.js` referenced in the HTML) gives ~274 kB gzip for `/`, but it counts prefetched chunks for other routes that "First Load JS" excluded, so **it is not a like-for-like number and should not be read as a regression**. For real analysis, `npx next build --experimental-analyze` writes a browser treemap to `.next/diagnostics/analyze/index.html`; it prints nothing to stdout.

> **Check exit codes directly, not through a pipe.** `npx eslint . 2>&1 | tail -4; echo $?` reports _tail's_ status, not ESLint's — a crashing linter can read as a pass. Redirect to a file and capture `$?` immediately. This is how the TS 7 failure was initially masked.

---

## Post-Phase-4 audit — 2026-12-07

An audit after a two-month gap, comparing this document against the code, found three things the phase outcomes did not record.

### Gaps found

1. **Nothing had been merged to `master`.** "One merge per phase" did not happen: all Phase 0–4 commits were still on `refactor-and-modernize-portfolio-site`, and the last four (Phase 3 docs, the Phase 4 upgrade and its docs) were never pushed. Production is still the Next 14 / MUI site.
2. **The `.tsx` conversion never happened.** Phase 2 said "convert each file to `.tsx` as you touch it," but every component, page, and context was still `.jsx`/`.js`. Only `src/lib/fonts.ts` existed, so `tsc --noEmit` was still passing **trivially**, as the Phase 0 outcome warned. Every later "`tsc` clean" in this document checked one file.
3. **`AppContainer.jsx` survived the Phase 2 teardown**, as a thin `"use client"` wrapper that only nested the providers.

### Resolved in this pass

- **All of `src/` is TypeScript.** 21 files renamed with `git mv` so history follows them. The first `tsc` run after renaming reported **75 errors**, which shows how much the earlier green checks were not covering. All 75 are fixed with no `any`. Lint 0, Prettier clean, build 0, all routes `○` static. The served HTML is byte-identical to the build output and identical across desktop and mobile user agents, and all five project cards are present.
- **`AppContainer` is deleted.** `ThemeProvider` / `ViewportProvider` / `Navbar` / `<main>` / `Footer` now nest directly in `layout.tsx`. The layout stays a server component; it only _renders_ the client providers, which is why the wrapper never needed to exist.
- **`MCard`'s JSDoc block is now an exported `MCardProps` interface**, as Phase 2.1 originally specified. `Project` (in `projectsConfig.ts`), `ThemeMode`, and `ThemeContextValue` are exported for reuse.

Small behavior-adjacent changes made during typing:

- `useThemeMode()` **throws** outside `<ThemeProvider>` rather than returning `null`. All consumers are inside it; this gives them a non-null type instead of a check.
- `ViewportContext` defaults to `false` (the server snapshot) instead of `null`, so a consumer outside the provider behaves like SSR rather than reading `null` as falsy.
- `sendEmail` reads fields via `FormData(e.currentTarget)` instead of untyped `e.target.elements[...]`, and the `NEXT_PUBLIC_*` env reads are cast to `string`. This is deliberately minimal, since Phase 5.2 replaces the module.
- `allowJs` stays in `tsconfig.json`: Next re-adds it on build if removed. Nothing under `src/` is JS anymore.

### Still open

- **Merge to `master`** after checking the deploy preview. Until then none of Phases 0–4 is in production.
- ~~**Suspected defect, not yet verified in a browser:**~~ **Resolved in `3918bfc`**, which moved card backgrounds to Tailwind classes (`bgClass`). Original note: every `backgroundColor` in `projectsConfig.ts`, and `myCardBg` in `Landing.tsx`, ends in a stray `;` (`"linear-gradient(...);"`). In server-rendered HTML that is harmless, because the browser parses the `style` attribute as declarations. But when React sets a style on the client it assigns through the CSSOM, which rejects the whole value. So the gradient would likely be **missing whenever these render client-side**: `ProjectModal` always (it mounts on click), and `MCard` after client-side navigation back to `/`. Fix: drop the semicolons. It is listed here rather than fixed because no browser check has been done.
- **TypeScript 7 retry**, pending typescript-eslint support ([#10940](https://github.com/typescript-eslint/typescript-eslint/issues/10940)). The codebase is now actually typed, so the speedup would now apply to real checking.

---

## Phase 5 — Polish

### 5.1 Metadata

Currently just title and description. A portfolio is a link people paste into Slack and LinkedIn; it should preview well.

- `metadataBase`, `openGraph`, `twitter` in the root layout
- `app/opengraph-image.tsx` using `next/og`
- separate `viewport` export (required since Next 14)
- `app/icon.png`, `app/apple-icon.png`
- `app/sitemap.ts`, `app/robots.ts`
- per-route metadata on `/contact`

### 5.2 Contact form

Move to a server action with `useActionState`:

- Zod schema shared by client and server
- Inline field errors, replacing the SweetAlert popups — drop `sweetalert2`
- `useFormStatus` pending state on submit
- Honeypot field (there is currently no spam protection)
- Send from the server, so the keys stop being `NEXT_PUBLIC_*` — which also deletes [create-env.js](../create-env.js) and simplifies [netlify.toml](../netlify.toml)

The form logic lives in [contact.ts](../src/utils/helpers/contact.ts) (`validateFields` + `sendEmail`); this phase replaces that module outright.

### 5.3 Accessibility

The landing page advertises "accessible sites worth sharing," so this should be clean. Several items were fixed during the Phase 2 rewrites without being recorded; status as of the 2026-12-07 audit:

- ✅ Logo `alt` text — both logo images in `Navbar` carry `alt="Zach Allen logo"`.
- ✅ Duplicate `id="outlined-required"` — the contact inputs now have unique ids matching their labels.
- ✅ Theme toggles describe their action (`"Switch to light mode"` etc.), and the mobile pair uses `aria-pressed`.
- ✅ Mobile menu has `aria-expanded` / `aria-controls`; modals get focus trapping from `<dialog>`.
- ⬜ `alt=""` on the list-view tool icons in [Tools.tsx](../src/app/subpages/Tools.tsx) — the marquee branch uses `alt={item.name}`, the list branch was missed. (Arguably `alt=""` is correct there, since the name is printed beside the icon; pick one and make both branches agree.)
- ⬜ `prefers-reduced-motion` for the infinite Swiper autoplay and the perpetual `RotatingCard` flip. A `disableOnInteraction: false` comment in `Tools` flags this. Motion's `useReducedMotion()` hook covers the Motion-driven cases in one line each; Swiper's autoplay needs an explicit `enabled` check.
- ⬜ Skip-to-content link.

### Phase 5 outcome — ✅ complete (pending two dashboard steps)

All three sections landed. Lint 0, `tsc` clean, Prettier clean, build 0, and **every route is still `○` static**, including `/contact` with its server action and the generated images.

#### ⚠ Before merging: deploy configuration

The form sends nothing until these are done:

1. **EmailJS dashboard** → Account → Security → enable **"Allow EmailJS API for non-browser applications"**, and create a **private key**.
2. **Netlify** → Site configuration → Environment variables. Replace the three `NEXT_PUBLIC_*` variables with the server-only names in [.env.example](../.env.example): `EMAILJS_SERVICE_ID`, `EMAILJS_TEMPLATE_ID`, `EMAILJS_PUBLIC_KEY` (same value as the old `NEXT_PUBLIC_EMAIL_JS_USER_ID`), and `EMAILJS_PRIVATE_KEY`.

If either is missing the form fails gracefully: the visitor sees an inline "couldn't be sent, reach me on LinkedIn" message, the input is preserved, and the server log says `Contact form: EmailJS environment variables are not set.`

#### 5.2 Contact form

- **Server action** ([contact/actions.ts](../src/app/contact/actions.ts)) posts to EmailJS's REST endpoint with the private key as `accessToken`. Same service and template, and the field names match the template variables, so nothing changes in EmailJS beyond the two settings above.
- **One Zod schema** ([lib/contact-schema.ts](../src/lib/contact-schema.ts)) runs on submit in the browser, for instant errors without a round trip, and again in the action, which is the check that matters.
- **Inline errors** with `aria-invalid` / `aria-describedby`, focus moved to the first invalid field, and `role="alert"` / `role="status"` for the form-level message. `useFormStatus` disables the button and shows "Sending…".
- **Honeypot** (`company`, off-screen rather than `display:none`). A filled honeypot gets a fake success and nothing is sent, so a bot gets no signal to adapt to.
- **Removed:** `sweetalert2`, `@emailjs/browser`, `create-env.js`, the `node ./create-env.js &&` build prefix in `netlify.toml`, and `src/utils/helpers/contact.ts`. **Added:** `zod`.
- **`/contact` is now a server component**, which is what allows its route metadata. The form is the only client island, and the fade-in uses `motion/react-client`.

Verified against `npm start` with no-JavaScript form POSTs, so the progressive-enhancement path is covered too. Invalid input → three inline errors, three `aria-invalid`, input preserved. Honeypot filled → "Message sent!", nothing sent. Valid input with no keys → error alert, input preserved, server log line as above. No EmailJS identifiers appear anywhere in `.next/static`. **Not yet tested:** a real send (needs the keys) and the JS-on client-validation path (needs a browser). Both belong in Phase 6's Playwright suite.

> **Testing gotcha:** to replay a server action with `curl`, scrape the form's hidden `$ACTION_*` inputs and send them back as `--form-string` fields. On Windows, strip `\r` from anything a script wrote: a trailing CR on `$ACTION_KEY` makes React ignore the returned form state, so the page renders without errors and looks like a bug in the form.

#### 5.1 Metadata

- `metadataBase` (`https://www.zachsallen.com`, the canonical host), a title template (`%s | Zach Allen`), canonical URLs, `openGraph`, `twitter`, and a `viewport` export with per-scheme `themeColor` and `colorScheme`. Shared values live in [lib/site.ts](../src/lib/site.ts).
- [opengraph-image.tsx](../src/app/opengraph-image.tsx) renders a 1200×630 card from the dark palette and `logodark.png` at build time. It uses Satori's default font, because `next/font` emits woff2 (which Satori can't read) and fetching TTFs at build would make the build network-dependent. Known cosmetic flaw: Satori leaves a slight gap before the comma after "performant".
- `icon.png` (the existing `favicon.png`) plus a generated 180×180 `apple-icon` on an opaque deep background, since iOS blackens transparency. `favicon.ico` is kept.
- `sitemap.xml` (`/`, `/contact`) and `robots.txt`.

**Gotcha, found by checking the output:** Next does not merge `openGraph` / `twitter` between layout and page. Without its own, `/contact` previewed as the home page (home title, `og:url` of `/`). Setting them fixed that but **also dropped the inherited OG image**. `app/contact/opengraph-image.tsx` now re-exports the root card. `BASE_OPEN_GRAPH` in `site.ts` holds the fields every route must restate.

#### 5.3 Accessibility

- **Skip link** as the first focusable element, targeting `<main id="main" tabIndex={-1}>` so focus moves, not just scroll.
- **Reduced motion:** `<MotionConfig reducedMotion="user">` in the root layout makes every Motion transform jump to its end state. `RotatingCard` additionally checks `useReducedMotion()` and rests on its front face, because an instant flip every 14 s would be worse than a smooth one. The Swiper marquees turn `autoplay` off, keyed to remount, since Swiper reads `autoplay` only at init. `scroll-behavior: smooth` is wrapped in `prefers-reduced-motion: no-preference`.
- **Tool icons are `alt=""` in both views**, because the name is printed beside them and a screen reader would otherwise say each name twice.

---

## Phase 6 — Tests and CI

Currently zero of both — worth fixing on a repo that is itself a work sample.

**Playwright** (`npm i -D @playwright/test @axe-core/playwright`), smoke coverage:

1. Home renders; all five project cards present
2. Theme toggle flips and survives reload
3. Project modal opens, closes on Escape and backdrop click
4. Contact validation shows inline errors; happy path mocked
5. Mobile menu opens, navigates, closes
6. `axe` clean on `/` and `/contact`, both themes

**GitHub Actions** on PR: `lint` → `tsc --noEmit` → `build` → `playwright` → Lighthouse CI with a budget (perf ≥ 95, a11y = 100 — realistic once the site is static again).

### Phase 6 outcome — ✅ complete

The full pipeline runs locally exactly as CI does. Every stage exits 0. **26 e2e tests pass** across a desktop project (Desktop Chrome) and a mobile one (Pixel 7). A `--repeat-each=3` run passed **78/78**, so nothing is flaky. The 4 skips are deliberate: viewport-specific tests skip themselves in the other project.

#### Running it

```bash
npm run build && npm run test:e2e   # against `next start`, not dev
npx lhci autorun                    # needs Chrome; locally, CHROME_PATH can point at Playwright's
```

The suite starts its own production server on **3100** and a mock EmailJS on **3101**. Neither is 1870, so a dev server you left running is never silently reused with the wrong environment (the stale-server trap from Phase 3).

#### What's covered

| Spec                                            | Covers                                                                                                                                                                                                                |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [home.spec.ts](../e2e/home.spec.ts)             | Landing renders; every project from `projectsConfig` present (driven by the config, not a hardcoded 5); modal opens, closes on Escape and on backdrop click; skip link moves focus to `<main>`                        |
| [navigation.spec.ts](../e2e/navigation.spec.ts) | Desktop toggle flips the theme and survives reload; mobile Dark / Light switch with `aria-pressed`; mobile menu opens, navigates to `/contact`, closes with `aria-expanded` back to false                             |
| [contact.spec.ts](../e2e/contact.spec.ts)       | Empty submit → three inline errors and focus on the first field; malformed email rejected and not sent; **happy path through the real server action**; send failure reported inline with input kept; honeypot dropped |
| [a11y.spec.ts](../e2e/a11y.spec.ts)             | axe (WCAG 2.1 A/AA) on `/` and `/contact`, both themes, both viewports: 8 runs                                                                                                                                        |

**The happy path is not mocked in the browser.** The server action really runs. It is pointed at [e2e/mock-emailjs.mjs](../e2e/mock-emailjs.mjs) through a new optional `EMAILJS_ENDPOINT` env var (unset in production → the real EmailJS URL). The test then reads back what the mock received and asserts the service ID, template ID, private key, and the **trimmed** template params. A message containing `[fail]` makes the mock return 400, which drives the failure test. Tests find their own request by a unique token, since both projects share one mock.

#### Found by the suite

- **WCAG contrast failure in the hero tagline**, in both themes. The accent words "smart", "performant", and "accessible" measured 2.3–4.4:1 against the inverted pill (4.5:1 required). Fixed with text-safe variants of each accent, keeping the hue and changing only lightness (`--color-{clay,brand,jade}-on-{dark,light}` in `globals.css`): tints on light mode's deep pill, shades on dark mode's pale one. The base palette tokens are unchanged.
- **The landing card's photo, the page's LCP element, was lazy-loaded.** `MCard` takes a `priority` prop now (`loading="eager"` + `fetchPriority="high"`; Next 16 deprecated `priority` on `next/image`), set only on the landing card. LCP on `/` went **3.5 s → 2.2 s**.

#### Lighthouse

Default mobile emulation (4× CPU throttle). Both budgets are **errors** now: accessibility = 100 and performance ≥ 95, each on the median run.

| Route      | Performance (before → after) | TBT (after) | LCP (after) | CLS | Accessibility | Best practices | SEO |
| ---------- | ---------------------------- | ----------- | ----------- | --- | ------------- | -------------- | --- |
| `/`        | 83 → **99**                  | 31–44 ms    | 2.2 s       | 0   | **100**       | 100            | 100 |
| `/contact` | 88–90 → **100**              | 21–25 ms    | 0.8 s       | 0   | **100**       | 100            | 100 |

"Before" is the figure recorded when this phase first landed, when Total Blocking Time was 400–610 ms. "After" is the median of 5 runs, the same in each of three separate `npx lhci autorun` invocations. Every one exited 0 with the gate set to `error`, and `/contact` scored 100 on all 15 runs. A re-measured baseline on the same machine came out at 93 and 99–100, so the starting point varies with how loaded the host is. To approximate a slower CI runner, the gate was also run at **9× CPU throttle**, more than double the default. It still passed: `/` median 97, `/contact` 99.

The work went into initial JavaScript. **Initial JS on `/` went from 891 KB to 687 KB** (218 KB gzipped). **On `/contact` it went from 1,159 KB to 711 KB** (223 KB gzipped). Each route now has one render-blocking stylesheet instead of two. In order of payoff:

1. **zod → `zod/mini`** ([contact-schema.ts](../src/lib/contact-schema.ts)). Full zod is not tree-shakable and was **391 KB of `/contact`**, all for a three-field check. It is the same schema and the same messages, checked against the old one for identical output across empty, whitespace-only, too-long, invalid and valid input, trimming included. It still runs on both client and server.
2. **Swiper loads when it is about to be seen.** [ToolsMarquee](../src/app/subpages/ToolsMarquee.tsx) and [ProjectsCarousel](../src/app/subpages/ProjectsCarousel.tsx) hold Swiper, its modules, and its CSS. They load through `React.lazy` once [`useNearViewport`](../src/lib/use-near-viewport.ts) fires, 300px before the section; on a 412×823 phone the first marquee sits about 480px below the fold. Until then Tools renders a static row laid out like Swiper at rest, so the swap only shows as the strip starting to move. This also dropped Swiper's stylesheet out of the critical path. Before, the server HTML for the marquee was Swiper's own markup, which has no slide widths until init, so it briefly showed one full-width slide. The placeholder fixes that.
3. **Motion via `m` + `LazyMotion`** ([MotionProvider](../src/app/components/MotionProvider.tsx)). The features (`domMax`, 87 KB) are now an async chunk, and `strict` mode makes a stray `motion.*` throw. Two non-obvious findings:
   - **`motion/react` defeats tree-shaking.** Its entry reads `fm.motion` at module top level (a workaround for a Turbopack OOM, per its own comment). That pins the full `motion` component and every feature into any bundle that imports _anything_ from it. [next.config.mjs](../next.config.mjs) aliases the specifier to `framer-motion`, which `motion/react` is a pure re-export of. Same API, and the feature bundle actually splits off. Without the alias, `LazyMotion` saved nothing. `optimizePackageImports` did not help.
   - **`useAnimate` was replaced with declarative `animate` props**: the navbar spin and the tools scale-and-swap, with the same targets and timings. It pulls in Motion's whole imperative engine.
4. **The project fan renders as plain divs until the section is near** ([Projects.tsx](../src/app/subpages/Projects.tsx)). These are the same elements, frozen in the "hidden" variant's styles, which is byte-for-byte what Motion server-renders. They are at opacity 0 either way, and `whileInView` still plays the fan-out on arrival. This keeps eleven Motion elements out of hydration. A phone discarded them immediately for the carousel anyway.
5. **The `/contact` fade-in is CSS** (`animate-fade-in` in `globals.css`): 0.3s, Motion's default `easeInOut`, which is CSS's `ease-in-out`. It is the same fade, except it starts at first paint, where before the form stayed invisible until hydration.
6. **Card image `sizes` is now `345px`.** The card is capped there at every width, but `90vw` made a 412px phone fetch the 750w variant for a ~310px box.

Verified visually as well as by numbers. Before/after screenshots of Tools, Projects, and `/contact` at desktop and Pixel 7 sizes, with the marquees static under reduced motion, are pixel-identical apart from sub-1% anti-aliasing on rotated or re-composited layers. Every animation was checked mid-flight in a browser: the theme spin, logo spin, card flip, marquee autoplay, list toggle, fan-out and hover, mobile menu, the `layoutId` thumb, and the modal. None logged a console error. `--repeat-each=3` passed **78/78**.

**Tried and reverted:**

- **`<Suspense>` around the home sections**, to split hydration. Next's prerender treats each client boundary as async, so the static HTML shipped every section as a hidden out-of-order segment, revealed by an inline `$RC` script on a `requestAnimationFrame`. Without JavaScript the page body stayed hidden, and the reveal forced an extra full-page layout across FCP.
- **Not preloading the card-back fonts** (Belwe, Eagle Lake). That cut LCP by about 0.3s, but their late swap added a 0.015–0.02 layout shift on the card back. Lighthouse counts it although that face is hidden. They are preloaded again, and CLS is 0. [CardBackSide](../src/app/components/CardBackSide.tsx) keeps a fixed `h-24` title row, which is its exact height in Belwe and pixel-identical, so a late font can't push the logo and banner down.

**Why the first run of `/` scores ~92.** Next's image optimizer works on demand, so the first request for the landing photo after `next start` optimizes it on the spot. The observed LCP then lands after the async scripts, and Lighthouse's simulation charges all that JavaScript to LCP (3.4s instead of 2.2s). This was in the baseline too (one run measured 3.8s). It only ever hits run 1, so `numberOfRuns` went from 3 to 5: the median is then the second-worst of four warm runs, not the worse of two. In production, Netlify's image CDN serves warm.

#### CI

[.github/workflows/ci.yml](../.github/workflows/ci.yml) runs on every PR, on pushes to `master`, and on manual dispatch. The order is format → lint → typecheck → build → Playwright → Lighthouse, so the cheapest checks fail first. One build serves both Playwright and Lighthouse. The Next build cache is restored between runs. The Playwright report is uploaded on failure and the Lighthouse reports always, each kept 14 days. Reports go to the job's artifacts, not LHCI's temporary public storage, so nothing is published. Action versions are the current majors (checkout/setup-node/upload-artifact v7, cache v6), checked against the tags rather than assumed.

**Not yet observed running on GitHub.** It will first run when this branch gets a PR. GitHub-hosted runners are typically slower than a desktop, and Lighthouse does not compensate, so expect a few points lower there. The 9× stress run above is the margin for that. If the gate ever fails on CI alone, read the uploaded report's `environment.benchmarkIndex` before touching the code.

---

## Sequencing summary

| Phase              | Scope                                            | Risk                            |
| ------------------ | ------------------------------------------------ | ------------------------------- |
| 0 — Tooling        | lint, format, TS setup, prune, dead code         | none                            |
| 1 — Tokens & theme | Tailwind v4, fonts, theme context                | low                             |
| 2 — De-MUI         | 10 components, `.tsx` conversion                 | **high** — the bulk of the work |
| 3 — Responsive     | CSS-first layout, viewport ctx, static rendering | medium                          |
| 4 — Framework      | Next 16 / React 19 / deps                        | low, post-Phase-2               |
| 5 — Polish         | metadata, form, a11y                             | low                             |
| 6 — Quality        | Playwright, CI                                   | none                            |

**Status (2026-12-11):** Phases 0–6 done, with Lighthouse performance ≥ 95 now enforced in CI (`/` 99, `/contact` 100). Before merging to `master`, the EmailJS and Netlify settings in the Phase 5 outcome must be updated, or the contact form will fail (gracefully).

Phase 2 is the one to pace. Everything before it is preparation that makes it mechanical; everything after it is comparatively cheap.

## Deferred

Deliberately out of scope, worth revisiting later:

- **CMS for `projectsConfig.js`** — a hardcoded array is fine at five projects.
- **View Transitions API** for route changes — nice, but stabilize first.
- ~~**Performance to ≥ 95, then gate on it.**~~ Done (2026-12-11): `/` 83 → 99, `/contact` 88–90 → 100, TBT 400–610 ms → 21–44 ms, and `categories:performance` is an `error`. Swiper is lazy-loaded, which also settles the old `next/dynamic` item. See the Phase 6 outcome.
- **Drop the `motion/react` → `framer-motion` alias** in `next.config.mjs` once `motion/react` stops reading `fm.motion` at module top level. To check after a Motion upgrade: remove the alias, build, and see whether `/`'s HTML still references a chunk containing Motion's projection code.
- **What is left on the main thread** is the cold first layout (~25 ms unthrottled) and framework evaluation plus hydration (~26 ms). Neither can be cut without changing the page. If the budget ever gets tight, the next candidates are the Tools placeholder rendering all 25 slides (crawlable, but only ~3–7 visible) and `useSyncExternalStore`'s synchronous post-hydration re-render when a phone flips `isMobile`.
