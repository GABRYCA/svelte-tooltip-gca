# Changelog

All notable changes to this project are documented here.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.2.0] - 2026-12-21

### Added

- First-class Svelte attachment support. The exported `tooltip` function now also works as an attachment factory: `{@attach tooltip(params)}` on Svelte 5.29 and newer. Passing a getter, `{@attach tooltip(() => params)}`, applies reactive option changes in place through the same update path the legacy action used, so a visible tooltip still receives new content, theme, and position without being recreated. New exported types `TooltipAttachment` and `TooltipParamsSource` describe the factory input and return value. The `TooltipAttachment` type is defined in this package instead of being imported from `svelte/attachments`, so the published types also resolve against Svelte versions before 5.29.
- A release workflow (`.github/workflows/release.yml`) now runs on every push to `master`. It type-checks, verifies the generated AI documentation files are up to date, builds and uploads the publishable npm tarball as a workflow artifact, and deploys the static demo to GitHub Pages with a downloadable demo artifact. When the `v<version>` tag or GitHub release for the version in `package.json` is missing, it creates an annotated tag and publishes a GitHub release with generated notes and the tarball attached, so a version bump merged to `master` is the release switch. The workflow does not publish to npm. Workflow artifacts are kept for 14 days.
- A pull request workflow (`.github/workflows/ci.yml`) now runs on pull requests and manual dispatch. The Node 25 job type-checks, verifies the generated documentation, and runs the full demo and package build. The Bun 1.4.5 job installs from the frozen lockfile, type-checks, and runs the documentation generator.

### Changed

- Migrated the demo site and the library's own usage from the deprecated `use:` action syntax to `{@attach tooltip(...)}`, and replaced the three `class:` directives in the demo theme toggle with a `class` object. `svelte-check` and the production build now complete with zero deprecation warnings. The legacy `use:tooltip={...}` form remains supported by the library itself for backwards compatibility on all Svelte 5 versions, so existing user code keeps working; attachment syntax in user code requires Svelte 5.29 or newer, and the peer dependency stays at `svelte` `^5.0.0`.
- Updated dev dependencies to `@sveltejs/kit` 3.5.3, `svelte` 5.63.0, `svelte-check` 4.8.1, and `vite` 8.4.4 (both lockfiles regenerated). TypeScript stays on the stable `^6.0.3` release. SvelteKit 3.5 supports TypeScript 7.1 and later plus `tsrs` for route type generation and `tsconfig.json` validation, but TypeScript 7.1 is published only as release candidates so far (the latest stable TypeScript is 7.0.2, below the 7.1 minimum), and `@sveltejs/package` 3.0.3 still declares peer `typescript` `^6.0.0` because the TypeScript 7 package no longer ships the full compiler API that declaration emit needs. Moving TypeScript is rechecked when a stable 7.1 release and a compatible `@sveltejs/package` are available.
- Replaced the Pages only deploy workflow (`.github/workflows/deploy-pages.yml`) with the release workflow above, which covers the same Pages deployment and uses current major versions of the official GitHub Actions.
- Shortened the demo page copy throughout: hero, playground labels, example cards, API defaults, behavior notes, and FAQ answers are now one or two short sentences.
- Removed the highlights section, hero stats strip, and eyebrow label from the demo, replaced emoji icons and the text glyph logo with a plain inline SVG mark, and dropped the traffic-light decorations from code headers.
- Flattened the demo styling: solid header instead of a blurred one, smaller radii, subtler shadows, no hover lift transforms, no one-sided accent bars on headings and panels, and tighter hero and section spacing. No gradients were added.
- Replaced long dashes and ampersands in demo text, page titles, and generated documentation with plain words and punctuation. Table cells that showed a dash now read `required` or `none`.

### Fixed

- Regenerated `bun.lock` after the removal of `@sveltejs/adapter-auto`, so `bun install --frozen-lockfile` works again.
- Synced the version stated in `docs/index.md` with `package.json`.

## [1.1.2] - 2026-12-12

### Changed

- Cleaned up wording in `README.md`, `CHANGELOG.md`, and the `docs` folder so the documentation reads as regular user documentation throughout. Literal file names, script names, and command names for the generated documentation files are unchanged.
- Corrected inverted light and dark panel labels in the README theming example and on the demo site. The `light` theme is a dark panel for light pages, the `dark` theme is a light panel for dark pages, matching what the code has always done.
- Corrected the theme detection order in the README and the generated documentation: light classes are checked before `color-scheme`, in root-before-body order, and `color-scheme` only decides when it names exactly one scheme.
- Clarified that `aria-describedby` links the target only while the tooltip is open, that top layer rendering depends on Popover API support, and that the native anchor fallbacks use corner regions for the `shift` strategy rather than mirroring the JS engine exactly.
- The demo page version now comes from `package.json` instead of a hand copied value, the theme toggle writes the `data-theme` attribute from a single place, and the mobile navigation scrolls sideways instead of disappearing.
- The `BASE_PATH` build setting is now validated: a value without a leading slash fails the build with an explanation instead of breaking paths downstream, and the dev server is detected through the Vite command rather than argument matching.
- The docs generator now fails loudly when it cannot parse the FAQ block instead of writing empty generated documentation, resolves escaped characters in FAQ text, and accepts a double quoted description. The deploy workflow runs the type check before building, and the unused `@sveltejs/adapter-auto` dev dependency was removed.

### Fixed

- Fixed pen hover never hiding when the stylus left the target. The leave handler treated pen like touch, so a pen shown tooltip stayed open until click or Escape. Pen now behaves like the mouse in both directions.
- Fixed disabling a tooltip, or emptying its content, during the fade out stranding an invisible panel in the top layer with a live `aria-describedby` link and native anchor name.
- Fixed `onHide` firing twice for a single showing when a second hide arrived during the fade, and firing during `destroy()`. It now fires once per show to hide transition, destroy tears down silently, and panel removal is scheduled even if `onHide` throws.
- Fixed `Escape` during the show delay letting the tooltip pop up right afterwards. Escape now cancels a pending show as well.
- Fixed hover and focus dismissing each other early. Moving the mouse away from a focused target, or tabbing away from a hovered one, now keeps the tooltip open until both intents end. Tabbing away after `showOnFocus` was switched off mid-focus also hides correctly now.
- Fixed rich HTML content being reset whenever any options update arrived while visible, or whenever classes or attributes changed on `<html>` or `<body>`. The content DOM is now rewritten only when the content or its `html` mode actually changed.
- Fixed explicit `undefined` option values clobbering defaults, including a crash from `theme: undefined` and invalid durations from `animationDuration: undefined`. Undefined values are now ignored, non-finite timing values fall back to defaults, and unknown `placement`, `overflowBehavior`, or `touchBehavior` values fall back to the documented defaults instead of producing `NaNpx` positions.
- Fixed the legacy `flip` strategy leaving the arrow centered after clamping moved the panel. The arrow now re-aims at the target, like the `shift` strategy.
- Fixed the action overwriting a pre-existing inline `anchor-name` on the target element and deleting it on cleanup. Targets that already carry an anchor name now keep the JS positioning engine.
- Fixed native anchor mode leaving panels partially off-screen when every `position-try-fallbacks` option overflowed. The panel now hands back to the JS engine, which clamps it into the viewport.
- Fixed a second touch finger orphaning the first finger long press timer, a tap released after sliding off the target toggling the tooltip, and a stale click flag swallowing the next genuine click after a cancelled touch. Touch handling now tracks a single pointer and its start position for both tap and long press modes.
- Fixed `data-overflow` keeping its initial value when `overflowBehavior` changed while visible in JS mode.
- Fixed theme detection substring false positives: values such as `twilight`, `highlight`, and `darkness` no longer select a scheme, values naming both schemes fall through like the `color-scheme` branch, and class checks now use the same root-before-body priority as attribute checks.
- Fixed the checkmark in the Copied buttons on the demo site sitting too high. The tick is now a centered inline SVG icon in a flex layout, so its alignment no longer depends on font metrics.
- Fixed the demo playground generating broken code for content containing backslashes. The content is now emitted through `JSON.stringify`, so copied snippets always parse.
- Fixed demo copy buttons reporting success when the clipboard write failed or was unavailable. Success is now shown only after a confirmed copy, with a textarea fallback for insecure contexts.
- Fixed broken documentation links on GitHub. Docs pages are now plain Markdown files and internal links use `.md` file paths, which resolve in the repository and return the Markdown representation of the target page on Docs7. Extensionless links 404 on GitHub, and `.mdx` links 404 on Docs7.

## [1.1.1] - 2026-12-11

### Added

- Animated showcase GIF at the top of README.
- A `docs` folder with Markdown documentation pages: introduction, getting started, API reference, theming, placement and positioning, interaction behaviour, accessibility, examples, troubleshooting, FAQ, and a development guide. Every page carries frontmatter with a title and a description.
- Docs7 readiness through `docs/docs.json`: site name, primary colour, favicon, grouped navigation matching the documentation pages, sidebar filtering, page timestamps, Markdown instructions, setup prompts (Context7 library prompt and llms-full.txt link), and organisation structured data. Publishing a Docs7 site from the `docs` folder on the `master` branch builds on every push and refreshes the Context7 library after each successful build.
- A root `context7.json` that sets the Context7 project title and description, restricts parsing to the `docs` folder (the root README stays included), and records usage rules (action import form, placement as a preference, trusted markup only for `html: true`, and `aria-label` guidance for icon buttons).
- A GitHub Actions workflow (`.github/workflows/context7-refresh.yml`) that calls the Context7 refresh endpoint when documentation related files change on `master`. The step runs only when the `CONTEXT7_API_KEY` repository secret is set, so pushes stay green without it.
- The `docs` folder is included in the published npm tarball through the `files` field.

### Changed

- Added appropriate syntax highlighting to the demo code blocks.
- Upgraded dev dependencies to `@sveltejs/kit` 3.5.2, `@sveltejs/adapter-auto` 10.0.0, `@types/node` 26.6.12, and `vite` 8.4.2 (lockfiles regenerated for both npm and Bun). TypeScript remains on `^6.0.3`, the latest 6.x release: `svelte-check` 4.7.9 declares peer `typescript` `^5.0.0 || ^6.0.0` and `@sveltejs/package` 3.0.3 declares peer `^6.0.0`, and a prerelease TypeScript 7 build was verified to break `npm run check`. Recheck those peer ranges before moving TypeScript.
- The generated documentation files (`static/llms.txt` and `static/llms-full.txt`) now link the documentation folder and mention the Docs7 and Context7 configuration.
- Upgraded the local Bun toolchain from 1.4.4 to 1.4.5.

### Fixed

- Fixed the GitHub Pages deployment failing in `prepack` with `spawn bun ENOENT`. Committing `bun.lock` alongside `package-lock.json` made publint's auto-detection pick Bun for packing, but the deploy workflow installs dependencies with `npm ci` and has no Bun binary. Publint is now pinned to `publint --pack npm`, so packaging is deterministic in every environment.
- Synced the demo site version in `src/routes/seo.ts` with `package.json` (1.1.1).

## [1.1.0] - 2026-10-18

### Added

- Native CSS anchor positioning as a progressive enhancement. On Baseline 2026 browsers (Chrome/Edge 125+, Firefox 145+, Safari 27+) the tooltip target receives an inline `anchor-name` and the panel a matching `position-anchor`, so the browser performs the placement by itself.
- Per-placement `position-area` rules keyed off `data-anchor` / `data-overflow` / `data-placement`; the `offset` gap becomes a margin on the anchor edge (internal `--stt-offset` variable, default `8px`).
- `position-try-fallbacks` lists mirroring the JS engine semantics: `'shift'` tries the same side shifted toward the inline start / inline end corner regions, then the opposite side; `'flip'` tries the opposite side, then the perpendicular sides. If no option avoids overflow the browser applies the last option anyway.
- Post-layout measurement keeps the arrow aimed at the target and rewrites `data-placement` (arrow side and transform origin) when the browser picks a fallback. Viewport resizes and content resizes still re-measure.
- Targets inside an open popover, unsupported browsers, and panels whose native layout degenerates (e.g. a sticky or transformed ancestor shrinks the `position-area` region) automatically keep or switch to the built-in JS positioning engine. The public API is unchanged (no new options).
- New exported helper `anchorPositioningSupported()` in the internal positioning module.

### Changed

- Upgraded the showcase to SvelteKit 3: the config moved from `svelte.config.js` (removed) into the `sveltekit({...})` plugin options of `vite.config.ts`; `$lib` subpath imports moved to `#lib` through the package `imports` field; `tsconfig.json` now extends `$app/tsconfig`.
- Upgraded dev dependencies: `@sveltejs/kit` 2.70.3 → 3.1.0, `@sveltejs/vite-plugin-svelte` 7.3.0 → 7.3.1, `vite` 8.3.0 → 8.3.4, `svelte` 5.57.0 → 5.57.2, `svelte-check` 4.7.6 → 4.7.7, `publint` 0.3.24 → 0.3.25, plus `@sveltejs/package` 2.x → 3.0.1, `@sveltejs/adapter-static` 3.x → 4.0.0 and `@sveltejs/adapter-auto` 7.x → 8.0.0. TypeScript stays on the 6.x line (6.0.3, latest) because `svelte-check` and `svelte-package` do not yet support TypeScript 7 (see sveltejs/language-tools issue #3063).
- Docs, the generated documentation files (`llms.txt` and `llms-full.txt`) and structured data (FAQ, JSON-LD `featureList`) cover the native anchor positioning behavior.

## [1.0.5] - 2026-09-17

### Fixed

- Fixed pen hover being ignored (only true touch skips hover now).
- Fixed sticky tooltips on hybrid touchscreen laptops (click toggles only for real touch or pure touch devices).
- Fixed keyboard-activated clicks (`detail === 0`) wrongly toggling or dismissing focused tooltips.
- Fixed touch breaking keyboard focus permanently (focus works again after the post-touch window).
- Fixed container triggers missing child focus (now uses `focusin` / `focusout` with `relatedTarget` checks).
- Fixed long-press firing the OS context menu and a trailing click toggle.
- Fixed tooltip content growth (wrapping, images, theme changes) leaving stale positions (tooltip is now resize-observed).
- Fixed inner content scroll triggering useless repositions.
- Fixed untracked hide-removal timer leaking on rapid show/hide/destroy.
- Fixed `prefers-reduced-motion` still delaying tooltip removal.
- Fixed `window.matchMedia` crashes when `document` exists without `window` (Bun / Node / test shims).
- Fixed custom themes with explicit `undefined` values overwriting the base theme; numeric `maxWidth` now normalizes to `px`.
- Fixed tiny tooltips (< 24px) pushing the arrow outside the panel.
- Fixed non-finite `offset` values producing `NaNpx` positions.
- Fixed viewport measurement on mobile with keyboard / pinch-zoom (uses `visualViewport` with layout fallbacks).

### Changed

- Clarified `TooltipOverflowBehavior`: kept `'flip'` for backwards compatibility, documented `'shift'` as preferred.
- Clarified that `lightTheme` is a dark panel for light pages (and vice versa) for contrast.
- `package.json` exports now include `import` / `default` alongside `svelte` / `types` for Bun and Node resolvers; `sideEffects` set to `false` for better tree-shaking.
- Upgraded dev dependencies: `@sveltejs/kit` 2.70.1 → 2.70.3, `@sveltejs/vite-plugin-svelte` 7.2.0 → 7.3.0, `publint` 0.3.22 → 0.3.24, `svelte` 5.56.8 → 5.57.0, `svelte-check` 4.7.4 → 4.7.6, `vite` 8.1.5 → 8.3.0. TypeScript stays on the 6.x line (6.0.3, latest) because `svelte-check` does not yet support TypeScript 7 without experimental flags.
- `scripts/generate-ai-docs.mjs` no longer imports TypeScript directly; it parses `seo.ts` as text so it runs identically on Node.js and Bun.
- Removed redundant duplicate tooltip styles and the stale `flip` comment without changing public APIs.
- Docs footer and README now link the GitHub repository and the author website; no gradients used.

## [1.0.4] - 2026-08-17

### Changed

- Refreshed the docs with a responsive two-column hero, clearer navigation, accessible skip and focus states, and more focused playground, API, and example layouts.
- Improved tooltip viewport handling so fallback positions remain visible when neither the preferred nor opposite side has enough room.
- Constrained tooltip panels to the viewport and made long content scroll within the panel instead of escaping the screen.

### Fixed

- Prevented edge-case positioning from producing negative coordinates on very small viewports.

[1.2.0]: https://github.com/GABRYCA/svelte-tooltip-gca/releases/tag/v1.2.0
[1.1.2]: https://github.com/GABRYCA/svelte-tooltip-gca/releases/tag/v1.1.2
[1.1.1]: https://github.com/GABRYCA/svelte-tooltip-gca/releases/tag/v1.1.1
[1.1.0]: https://github.com/GABRYCA/svelte-tooltip-gca/releases/tag/v1.1.0
[1.0.5]: https://github.com/GABRYCA/svelte-tooltip-gca/releases/tag/v1.0.5
[1.0.4]: https://github.com/GABRYCA/svelte-tooltip-gca/releases/tag/v1.0.4
