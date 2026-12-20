# svelte-tooltip-gca

<img src="static/showcase.gif" width="1100" alt="Showcase of svelte-tooltip-gca: tooltips appearing on all four placements with a custom Svelte orange theme">

Modern, theme-aware tooltips for **Svelte 5** as a simple attachment:

```svelte
<button {@attach tooltip('Hello world')}>Hover me</button>
```

- **Svelte 5** attachment (`{@attach tooltip(...)}`)
- **Auto light and dark** theme detection
- **Custom themes** via a plain object
- **Desktop and mobile friendly** (hover, focus, tap, long-press)
- **Keyboard friendly**: opens on focus, dismisses with `Escape`
- **Top-layer rendering** via the native Popover API where available: not clipped and immune to z-index wars (fixed-position fallback otherwise)
- **Native anchoring**: CSS anchor positioning keeps the panel glued to its target natively on modern browsers, with the JS engine as an automatic fallback
- Smooth **enter and leave animation** (respects `prefers-reduced-motion`)
- **Smart positioning**: stays on the preferred side, shifts to fit, and the arrow re-aims at the target

Demo and Docs: [GitHub Pages](https://gabryca.github.io/svelte-tooltip-gca/)

GitHub repository: [github.com/GABRYCA/svelte-tooltip-gca](https://github.com/GABRYCA/svelte-tooltip-gca)

NPM Repo: [npmjs.com/package/svelte-tooltip-gca](https://www.npmjs.com/package/svelte-tooltip-gca)

Author: [AnonymousGCA](https://anonymousgca.eu)

---

## Install

```sh
npm install svelte-tooltip-gca
```

or with Bun:

```sh
bun add svelte-tooltip-gca
```

Peer dependency: `svelte` ^5.0.0. Zero runtime dependencies. Works on Node.js (npm) and Bun; the toolchain is validated on Bun 1.4.5 and Node.js 25+.

The attachment syntax shown here requires Svelte ^5.29.0. On older Svelte 5 versions the legacy `use:tooltip={...}` action form still works with this package, and it keeps working on current versions too (with a deprecation warning from the Svelte compiler). Migrating an existing call site is a one-line syntax change: `use:tooltip={value}` becomes `{@attach tooltip(value)}`.

---

## Quick start

```svelte
<script>
  import { tooltip } from 'svelte-tooltip-gca';
</script>

<button {@attach tooltip('Saved!')}>Save</button>

<button
  {@attach tooltip({
    content: 'Delete permanently',
    placement: 'right',
    delay: 200
  })}
>
  Delete
</button>
```

---

## Documentation

Full documentation lives in the [`docs`](docs/index.md) folder.

Start with the [introduction](docs/index.md) or jump straight to [Getting started](docs/getting-started.md) and the [API reference](docs/api-reference.md).

---

## Options

`tooltip(...)` accepts a **string** or an **options object**. Pass a fixed value for static tooltips:

```svelte
<button {@attach tooltip({ content: label, placement: 'right' })}>Save</button>
```

For reactive params that change while a tooltip may be open, pass a getter instead. Updates are then applied in place, without recreating the tooltip, exactly like the legacy action `update` call:

```svelte
<button {@attach tooltip(() => ({ content: label, disabled: busy }))}>Save</button>
```

With a plain value form, reactive reads in the expression (for example a changing label variable) recreate the attachment when they change, following standard Svelte attachment semantics. The getter form is the recommended equivalent of the old action update behavior.

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `content` | `string` | required | Tooltip text |
| `html` | `boolean` | `false` | Render content as HTML (trusted only) |
| `placement` | `'top' \| 'bottom' \| 'left' \| 'right'` | `'top'` | Preferred side |
| `overflowBehavior` | `'shift' \| 'flip'` | `'shift'` | Viewport-overflow strategy (see below); native on anchor-positioning browsers |
| `theme` | `'auto' \| 'light' \| 'dark' \| TooltipTheme` | `'auto'` | Theme mode or custom object |
| `offset` | `number` | `8` | Gap from target (px) |
| `delay` | `number` | `120` | Show delay (ms) |
| `hideDelay` | `number` | `80` | Hide delay (ms) |
| `arrow` | `boolean` | `true` | Show arrow |
| `animation` | `boolean` | `true` | Enable animation |
| `animationDuration` | `number` | `160` | Animation ms |
| `disabled` | `boolean` | `false` | Disable tooltip |
| `class` | `string` | `''` | Extra CSS class |
| `maxWidth` | `number \| string` | theme | Max width override |
| `touchBehavior` | `'tap' \| 'longpress'` | `'tap'` | Touch open behavior |
| `longPressDuration` | `number` | `400` | Long-press ms |
| `touchHideDelay` | `number` | `3000` | Auto-hide on touch (`0` = off) |
| `showOnFocus` | `boolean` | `true` | Show on keyboard focus |
| `onShow` / `onHide` | `() => void` | none | Lifecycle callbacks |

### Overflow behavior

By default (`'shift'`) the tooltip **stays on its preferred side**, slides along the
cross-axis to remain fully visible, and the **arrow re-aims** at the target element
even when the panel is off-centre. It only flips to the opposite side when there is
no room at all on the primary axis.

Pass `overflowBehavior: 'flip'` to restore the legacy strategy (try opposite, then
perpendicular sides):

```svelte
<button
  {@attach tooltip({
    content: 'I flip to the other side when space is tight',
    placement: 'top',
    overflowBehavior: 'flip'
  })}
>
  Legacy flip
</button>
```

---

## Native anchor positioning

From version 1.1.0 the action uses the browser's **CSS anchor positioning** module
whenever it is supported (Baseline 2026: Chrome/Edge 125+, Firefox 145+, Safari 27+).
The target element receives an inline `anchor-name`, the panel gets the matching
`position-anchor`, and the browser performs the positioning by itself:

- `position-area` selects the side named by `placement`
- `position-try-fallbacks` implements the `overflowBehavior` fallback order: for `'shift'` it tries the same side shifted to the inline-start and inline-end corner regions, then the opposite side; for `'flip'` it tries the opposite side first, then the perpendicular sides. If no option avoids overflow, the browser applies the last option anyway.
- the `offset` gap becomes a margin on the anchor edge (internal `--stt-offset` variable)
- scroll repositioning is fully native, so scrolling costs zero JavaScript
- JavaScript keeps the arrow aiming: it measures the post-layout result after show and on resize to re-aim the arrow and to rewrite `data-placement` (arrow side and transform origin) when the browser chosen fallback shifts the panel

Targets that live inside an open popover, and older browsers, automatically fall
back to the built-in JS engine. Panels whose native layout degenerates (for
example targets in a sticky or transformed ancestor) also switch back to the JS
engine at runtime. No configuration and no new options are required; the public
API is unchanged.

---

## Theming

### Auto (default)

```svelte
<button {@attach tooltip({ content: 'Follows page theme', theme: 'auto' })}>
  Auto
</button>
```

Detection order:

1. `data-theme` / `data-color-scheme` / `data-bs-theme` on `<html>` or `<body>` (`<html>` first)
2. `.dark` / `.theme-dark` or `.light` / `.theme-light` class (`<html>` first)
3. CSS `color-scheme`, when it names exactly one scheme
4. `prefers-color-scheme` media query

### Force light or dark

```svelte
<button {@attach tooltip({ content: 'Dark panel for light pages', theme: 'light' })}>Light</button>
<button {@attach tooltip({ content: 'Light panel for dark pages', theme: 'dark' })}>Dark</button>
```

### Custom theme

```svelte
<script>
  import { tooltip } from 'svelte-tooltip-gca';
  import type { TooltipTheme } from 'svelte-tooltip-gca';

  const brand: TooltipTheme = {
    background: '#ff3e00',
    color: '#1b1f24',
    borderRadius: '10px',
    shadow: '0 12px 28px -8px rgba(255, 62, 0, 0.35)',
    padding: '8px 12px'
  };
</script>

<button {@attach tooltip({ content: 'Brand tip', theme: brand })}>
  Custom
</button>
```

Theme fields: `background`, `color`, `border`, `shadow`, `borderRadius`, `fontSize`, `fontFamily`, `fontWeight`, `padding`, `maxWidth`, `arrowSize`, `zIndex`.

---

## Mobile

- **`touchBehavior: 'tap'`** (default), first tap shows, second or outside tap hides
- **`touchBehavior: 'longpress'`**, press and hold to show (cancelled if the finger moves, for example to scroll)
- Auto-hides after `touchHideDelay` (default 3s)

## Accessibility

- Tooltips render with `role="tooltip"` and are wired up via `aria-describedby` while open
- Focusable elements open the tooltip on keyboard focus
- Pressing `Escape` dismisses an open tooltip
- Animations are disabled when the user prefers reduced motion
  (`prefers-reduced-motion: reduce`)

---

## Demo

Hosted demo: [Github Pages](https://gabryca.github.io/svelte-tooltip-gca/)

or:

Run the docs demo locally:

```sh
npm install
npm run dev
```

---

## Development and publish

```sh
npm run check     # type-check
npm run build     # build demo + package dist/
npm pack          # create tarball from dist/
npm publish       # publish to npm
```

Library source lives in `src/lib`. The showcase app lives in `src/routes`.

### GitHub automation

Pushes to `master` run `.github/workflows/release.yml`. It type-checks the project, verifies that the generated AI documentation files are up to date, builds the package tarball as a workflow artifact, and deploys the static demo to GitHub Pages. It also uploads a downloadable copy of the demo. Workflow artifacts are kept for 14 days.

A version bump is the release switch. Update `version` in `package.json` and note the change in `CHANGELOG.md` in the same pull request, then merge to `master`. The workflow reads the version, and when the matching `v<version>` tag or GitHub release is missing, it creates an annotated tag on the pushed commit and publishes a GitHub release with generated notes and the packed tarball attached. A push without a version bump still deploys the demo and refreshes the artifacts, but it does not create a duplicate tag or release. When no tag or release exists yet for the current version, the first push after this setup creates it.

The workflow does not publish to npm. Publish manually with `npm publish` when ready, as shown above.

Pull requests run `.github/workflows/ci.yml`: a Node 25 job type-checks, verifies the generated documentation, and runs the full build, and a Bun 1.4.5 job installs with the frozen lockfile, type-checks, and runs the documentation generator.

To enable Pages deployment, open repository Settings, then Pages, and set the source to GitHub Actions. Optionally set the repository variable `BASE_PATH` for a custom domain or user site. When it is empty the workflow uses the base path reported by `actions/configure-pages`. Confirm the repository allows the workflow token to write contents. Only the release job requests `contents: write`, for the tag push and the GitHub release.

---

## Release Notes

### [1.2.0] - 2026-12-21

#### Added

- First-class Svelte attachment support. `tooltip(...)` now also works as an attachment factory for `{@attach tooltip(...)}` (Svelte 5.29 and newer), and a getter form `{@attach tooltip(() => options)}` updates a visible tooltip in place. The legacy `use:tooltip={...}` action form keeps working on all Svelte 5 versions for backwards compatibility, so no call site breaks. New exported types: `TooltipAttachment` and `TooltipParamsSource`.

#### Changed

- The demo, documentation, and all examples now use the attachment form, and the demo theme toggle uses a `class` object instead of the deprecated `class:` directive. Builds and `svelte-check` now run without Svelte deprecation warnings.
- Updated dev dependencies (`@sveltejs/kit` 3.5.3, `svelte` 5.63.0, `svelte-check` 4.8.1, `vite` 8.4.4). TypeScript stays on the stable `^6.0.3` release while TypeScript 7.1 is available only as release candidates and `@sveltejs/package` still requires TypeScript 6.

### [1.1.2] - 2026-12-12

#### Fixed

- Pen hover tooltips now hide when the stylus leaves the target.
- Disabling a tooltip or emptying its content during the fade-out no longer strands an invisible panel.
- `onHide` fires once per showing and no longer fires during destroy; panel removal still happens if `onHide` throws.
- `Escape` cancels a pending show instead of letting the tooltip appear afterwards.
- Hover and focus no longer dismiss each other early.
- Rich HTML content is no longer reset by unrelated updates while visible.
- Explicit `undefined` option values no longer clobber defaults or crash; non-finite timing values fall back to defaults.
- The `flip` strategy arrow re-aims at the target after clamping.
- A pre-existing inline `anchor-name` on the target is no longer overwritten.
- Native anchor mode hands off-screen panels back to the JS engine.
- Multi-touch long-press, slide-off tap, and cancelled-touch click handling are corrected.
- Theme detection no longer matches substrings such as `twilight` or `darkness`, and class priority matches attribute priority.

#### Changed

- Corrected the light and dark panel labels in the theming example, the documented theme detection order, and the descriptions of `aria-describedby` timing, top layer support, and native anchor fallbacks.
- Demo and build polish: playground snippet escaping, clipboard confirmation only after a successful copy, labelled sliders, scrollable mobile navigation, validated `BASE_PATH`, a type-check step in the deploy workflow, and removal of the unused `@sveltejs/adapter-auto` dev dependency.

### [1.1.1] - 2026-12-11

#### Added

- A `docs` folder with Markdown documentation pages: getting started, API reference, theming, placement and positioning, interaction behaviour, accessibility, examples, troubleshooting, and FAQ.
- Docs7 readiness through `docs/docs.json` (site name, navigation, favicon, setup prompts, and Markdown instructions), plus a `context7.json` file that directs Context7 parsing at the `docs` folder with a project title, a description, and usage rules. A GitHub Actions workflow refreshes the Context7 library when documentation changes on `master`, provided the `CONTEXT7_API_KEY` repository secret is set.
- Animated showcase GIF at the top of this README.

#### Changed

- Upgraded dev dependencies (`@sveltejs/kit` 3.5.2, `@sveltejs/adapter-auto` 10.0.0, `@types/node` 26.6.12, `vite` 8.4.2). TypeScript remains on `^6.0.3` because `svelte-check` 4.7.9 and `@sveltejs/package` 3.0.3 support TypeScript 6 only, and a prerelease TypeScript 7 build broke `npm run check`.
- The `docs` folder now ships in the npm tarball through the `files` field.

### [1.1.0] - 2026-10-18

#### Added

- Native CSS anchor positioning as a progressive enhancement. On Baseline 2026 browsers (Chrome/Edge 125+, Firefox 145+, Safari 27+) the target and panel are tied together with inline `anchor-name` / `position-anchor`, the browser performs the placement through per-placement `position-area` rules and implements `overflowBehavior` with `position-try-fallbacks`, and scroll repositioning is fully native with zero JavaScript.
- The action measures the post-layout result each frame to keep the arrow aimed at the target and to correct `data-placement` (arrow side and transform origin) whenever the browser picks a fallback. Targets inside an open popover, and unsupported browsers, automatically keep using the built-in JS engine. The public API is unchanged.

#### Changed

- Upgraded the showcase to SvelteKit 3: the config moved from `svelte.config.js` (removed) into the `sveltekit({...})` plugin options of `vite.config.ts`, `$lib` subpath imports moved to `#lib` through the package `imports` field, and `tsconfig.json` now extends `$app/tsconfig`.
- Upgraded dev dependencies (`@sveltejs/kit` 3.1.0, `@sveltejs/adapter-static` 4.0.0, `@sveltejs/adapter-auto` 8.0.0, `@sveltejs/package` 3.0.1, `@sveltejs/vite-plugin-svelte` 7.3.1, `svelte` 5.57.2, `vite` 8.3.4, `svelte-check` 4.7.7, `publint` 0.3.25). TypeScript stays on 6.0.3 (latest 6.x) since `svelte-check` and `svelte-package` don't support TypeScript 7 yet.
- Docs, the generated documentation files (`llms.txt` and `llms-full.txt`) and structured data (FAQ, `featureList`) now cover the native anchor positioning behavior.

### [1.0.5] - 2026-09-17

#### Fixed

- Fixed pen hover, hybrid-laptop sticky clicks, keyboard-click handling, post-touch focus, container `focusin`/`focusout`, long-press context menu, resize/scroll repositioning, timer leaks, reduced-motion removal delay, `window.matchMedia` guards, custom-theme `undefined` handling, tiny-tooltip arrow clamping, non-finite offsets, and mobile `visualViewport` measurement.

#### Changed

- `exports` now include `import` / `default` for Bun and Node resolvers; `sideEffects: false` for better tree-shaking.
- Upgraded dev dependencies (`@sveltejs/kit` 2.70.3, `@sveltejs/vite-plugin-svelte` 7.3.0, `publint` 0.3.24, `svelte` 5.57.0, `svelte-check` 4.7.6, `vite` 8.3.0). TypeScript stays on 6.0.3 (latest 6.x) since `svelte-check` doesn't support TypeScript 7 yet.
- The documentation generator runs identically on Node.js and Bun (no TypeScript loader required).
- Docs now link the GitHub repository and the author website.

### [1.0.4] - 2026-08-17

#### Changed

- Refreshed the docs with a responsive two-column hero, clearer navigation, accessible skip and focus states, and more focused playground, API, and example layouts.
- Improved tooltip viewport handling so fallback positions remain visible when neither the preferred nor opposite side has enough room.
- Constrained tooltip panels to the viewport and made long content scroll within the panel instead of escaping the screen.

#### Fixed

- Prevented edge-case positioning from producing negative coordinates on very small viewports.

See the complete history in [CHANGELOG.md](CHANGELOG.md).

---

## Links

- GitHub repository: [github.com/GABRYCA/svelte-tooltip-gca](https://github.com/GABRYCA/svelte-tooltip-gca)
- Author: [AnonymousGCA](https://anonymousgca.eu)
- Demo and Docs: [GitHub Pages](https://gabryca.github.io/svelte-tooltip-gca/)
- NPM package: [npmjs.com/package/svelte-tooltip-gca](https://www.npmjs.com/package/svelte-tooltip-gca)

---

## License

MIT
