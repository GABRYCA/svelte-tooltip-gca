---
title: Development
description: Repository layout, commands, toolchain constraints, documentation maintenance rules, and the release checklist for svelte-tooltip-gca.
---

For maintainers and contributors working in this repository. End users need [Getting started](getting-started.md) instead. The short rules in the repository `AGENTS.md` file win when they conflict with this page.

## Repository layout

| Path | Purpose |
| --- | --- |
| `src/lib` | Published npm package. The `tooltip` attachment factory (with the legacy action form) and its helpers. Changes here ship to npm. |
| `src/routes` | Prerendered SvelteKit demo and documentation site. Deployed to GitHub Pages. Changes here affect only the demo. |
| `scripts/generate-ai-docs.mjs` | Generates `static/llms.txt` and `static/llms-full.txt` from `package.json`, `src/routes/seo.ts`, and tables maintained in the script. |
| `static` | Demo assets plus generated documentation files. Do not hand-edit the generated `.txt` files. Regenerate them. |
| `docs` | Markdown documentation, with `docs/docs.json` for Docs7. Shipped in the npm tarball through the `files` field. |
| `context7.json` | Root Context7 config. Restricts parsing to `docs` (the root README stays included), and sets the project title, description, and usage rules. |
| `.github/workflows/context7-refresh.yml` | Refreshes the Context7 library (`/gabryca/svelte-tooltip-gca`) when documentation files change on `master`. Runs only when the `CONTEXT7_API_KEY` secret is set. |
| `.github/workflows/release.yml` | On pushes to `master` and manual dispatch, type-checks, verifies the generated documentation, builds the npm tarball artifact, deploys the Pages demo, and creates the version tag and GitHub release when they are missing. |
| `.github/workflows/ci.yml` | On pull requests and manual dispatch, runs the Node type-check and full build plus a Bun compatibility check. |
| `dist`, `build`, `.svelte-kit` | Build output. Gitignored. Never edit by hand. |

## Commands

There is no test suite and no test script. Verification means type checking, building, and trying the demo.

| Command | Result |
| --- | --- |
| `npm run check` | `svelte-kit sync` plus `svelte-check`. Run before every build. |
| `npm run build` | Regenerates the documentation files in `static`, builds the demo, then runs `prepack`. This is the full verification. |
| `npm run generate:ai-docs` | Regenerates only `static/llms.txt` and `static/llms-full.txt`. |
| `npm run dev` | Local demo server. |
| `npm run preview` | Preview the production demo build. |
| `npm run prepack` | `svelte-kit sync`, `svelte-package`, and `publint --pack npm`. Publint validates the publishable package. |
| `npm pack` | Inspect the tarball that would be published, including `dist` and `docs`. |

Prefer npm. Continuous integration installs with `npm ci` from `package-lock.json` on Node 25. The pull request Bun job installs with `bun install --frozen-lockfile` on Bun 1.4.5, so keep `bun.lock` in sync with `package.json` whenever dependencies change. Packaging is pinned to npm inside `prepack` (`publint --pack npm`) so available binaries on the machine cannot change what gets packed.

## Toolchain constraints

* SvelteKit 3 configuration lives on the `sveltekit({...})` Vite plugin in `vite.config.ts`. There is intentionally no `svelte.config.js`.
* Runes are forced for all non-`node_modules` files. `src/lib/tooltip.svelte.ts` is a runes module (the attachment factory and legacy action core), not a component. Keep the filename.
* Internal imports in `src/lib` use relative `.js` extensions for NodeNext module resolution. Do not rewrite them to `.ts` specifiers. Demo code in `src/routes` imports the library through the `#lib` package import instead.
* `tsconfig.json` extends `$app/tsconfig`, so `svelte-kit sync` must run first. Every script above already does this.
* TypeScript stays on the stable 6.x line (`^6.0.3`). SvelteKit 3.5 and later can generate route types and validate `tsconfig.json` with TypeScript 6, with TypeScript 7.1 or later, or with `tsrs`, and `svelte-check` 4.8.1 accepts those versions too (the TypeScript 7 checker mode is experimental and runs through `--tsgo` plus `@sveltejs/ts-content-mapper`). Two blockers keep this repository on stable TypeScript 6 for now: TypeScript 7.1 has no stable release yet (the latest stable is 7.0.2, below the required 7.1 minimum, and `tsrs` is published as `7.1.0-rc.5`), and `@sveltejs/package` 3.0.3 declares peer `typescript` `^6.0.0` and uses the full compiler API for declaration emit, which the TypeScript 7 package no longer ships. The experimental `tsrs` wiring was verified locally (the check passes, and a deliberate type error in a `.svelte` file is reported) but was removed again to stay on stable releases only. Recheck the TypeScript 7.1 stable release and the `@sveltejs/package` peer range before moving TypeScript.
* `base` is empty in dev. Production builds read `BASE_PATH` from the environment and it must start with `/`. CI sets `/svelte-tooltip-gca`.
* The library keeps zero runtime dependencies, peer `svelte` `^5.0.0`, and `sideEffects: false`. Do not add runtime dependencies for the published package. The peer range stays at `^5.0.0` because the library runtime does not need attachment-only APIs: the factory is a plain function returning a teardown, and the `TooltipAttachment` type is defined locally in `src/lib/types.ts`. Attachment syntax in consumer code is gated by the consumer Svelte version (5.29 and newer), while the legacy `use:tooltip` form keeps working on every Svelte 5 version. Do not add a `use:` directive anywhere in this repository, and use `class` objects instead of `class:` directives, so `npm run check` stays free of deprecation warnings.

## Behaviour to preserve

* The attachment and legacy action are SSR-safe no-ops without `document` or `window`, with lazy feature detection. Prerendering and Bun or Node imports must never crash. In getter form the initial params are read with `untrack` and later changes flow through a nested `$effect` into the same internal update path, so attachments must not be recreated just because reactive params changed.
* Keep both public forms working when touching `tooltip.svelte.ts`: `tooltip(params)` and `tooltip(() => params)` return an attachment, while `tooltip(node, params)` remains the legacy action signature. The overloads are told apart by checking whether the first argument is a DOM element.
* CSS is injected once through `ensureStyles()` in `src/lib/styles.ts`. The panel DOM is imperative, not Svelte components.
* Native CSS anchor positioning is a progressive enhancement over the JS engine in `src/lib/position.ts`. Native mode hands control back to JS when layout degenerates. Keep that handback intact when touching positioning code.
* The published entry point is `src/lib/index.ts`. New runtime exports change the public API and require documentation plus changelog updates in the same change.
* The demo version needs no manual sync. `src/routes/seo.ts` reads `version` from `package.json`, and the documentation generator uses `package.json` directly.

## Documentation maintenance

* `docs/` is the readable source for user documentation. Update the matching file in the same change as any API or behaviour change.
* `README.md` carries the short introduction, the options table, and release notes. Update its tables when options or defaults change.
* `scripts/generate-ai-docs.mjs` carries copies of the API tables for the generated documentation files. Update them in the same change, then run `npm run generate:ai-docs`.
* The script parses `seo.ts` as text with no TypeScript loader, so it runs identically on Node and Bun. Keep `siteUrl`, `description`, and `faqItems` in their current literal `question` and `answer` shape or values silently fall back to package defaults.

## Context7 and Docs7

Two configuration files feed the Context7 ecosystem from this repository:

* `context7.json` (repository root) controls how the Context7 library `/gabryca/svelte-tooltip-gca` is parsed. The `folders` field limits scanning to `docs`, and the root README remains included by Context7 rules. Default exclusions still apply, so `CHANGELOG.md` stays out. Keep `projectTitle`, `description`, and `rules` factual and free of promotional language, because Context7 validates new values before applying them. If a rule set is rejected, no rules apply until it is fixed.
* `docs/docs.json` is the Docs7 site config for the `docs` folder. It declares the site name, primary colour, favicon, grouped navigation, sidebar filtering, Markdown instructions, setup prompts, and organisation structured data. Every page in `docs` is a Markdown file with frontmatter `title` and `description`, and every navigation entry must match a page file. Internal links between pages use `.md` file paths. That form resolves on GitHub and returns the Markdown representation of the target page on Docs7, while the Docs7 sidebar links use clean routes. Extensionless links would 404 on GitHub, and `.mdx` links would 404 on Docs7, so keep the `.md` form when editing page links.

Publishing the Docs7 site is a dashboard step, not a code step. After pushing to GitHub, open the Docs7 page or the library Docs7 tab in Library Owners, choose **Add new repository**, select this repository and the `master` production branch, and set the docs path to `docs`. Each successful production build refreshes the Context7 library, and pull requests that touch `docs` receive preview builds.

Local preview of the Docs7 site uses the Docs7 CLI (Node.js 20.19 or newer):

```sh
npx @upstash/docs7 dev docs
```

The server prints a local address (typically `http://localhost:3000`). Check that every navigation page renders, links between pages resolve, and code samples display. The CLI is intentionally not a project dependency.

The refresh workflow keys off changes to `docs`, `README.md`, `context7.json`, `package.json`, `src/lib`, and the generated documentation files. Set the `CONTEXT7_API_KEY` repository secret from the Context7 dashboard to activate it. Without the secret the step is skipped and pushes stay green.

## GitHub automation

Three workflows live in `.github/workflows`.

The release workflow (`.github/workflows/release.yml`) runs on every push to `master` and on manual dispatch, with `contents: read` by default so each job opts into only the scopes it needs:

1. The meta job reads `version` from `package.json` and checks for the matching `v<version>` tag and GitHub release.
2. The verify job installs with `npm ci` on Node 25, runs `npm run check`, regenerates the AI documentation, and fails when the committed `static/llms.txt` or `static/llms-full.txt` files are out of date.
3. The package job runs `prepack` and packs the publishable tarball with `npm pack --ignore-scripts`, then uploads `svelte-tooltip-gca-<version>.tgz` as a workflow artifact kept for 14 days.
4. The pages job builds the static demo with `npm run build`, uploads the Pages artifact and a downloadable `svelte-tooltip-gca-static-demo` artifact, then deploys GitHub Pages.
5. The release job runs only when the tag or the release is missing. It creates an annotated tag on the pushed commit, downloads the tarball artifact, and publishes a GitHub release with generated notes.

A version bump is the release switch. Bump `version` in `package.json` and update `CHANGELOG.md` in the same pull request, merge to `master`, and the tag and release are created automatically. A push without a version bump still deploys the demo and refreshes the artifacts, but it does not create a duplicate tag or release. When no tag or release exists yet for the current version, the first push after this setup creates it. The workflow does not publish to npm, so publishing stays a manual `npm publish` step from the release checklist.

To enable Pages deployment, open repository Settings, then Pages, and set the source to GitHub Actions. Optionally set the repository variable `BASE_PATH` for a custom domain or user site. When it is empty the workflow uses the `base_path` output from `actions/configure-pages`. Confirm the repository allows the workflow token to write contents. Only the release job requests `contents: write`, for the tag push and the GitHub release.

The pull request workflow (`.github/workflows/ci.yml`) runs on pull requests and manual dispatch. The Node job type-checks, verifies the generated documentation, and runs the full build with `BASE_PATH` set to `/svelte-tooltip-gca`. The Bun job installs with the frozen lockfile on Bun 1.4.5, type-checks, and runs the documentation generator directly with Bun. There is no test suite, so these builds are the verification.

## Release checklist

1. Update `CHANGELOG.md`. Move finished work out of `Unreleased` under the new version heading with the release date. Follow Keep a Changelog format.
2. Bump `version` in `package.json`. The demo version in `src/routes/seo.ts` is read from `package.json`, so it follows automatically. Merging the bump to `master` makes the release workflow create the matching `v<version>` tag and GitHub release.
3. Update `README.md` release notes and any changed tables.
4. Run `npm run generate:ai-docs` and confirm the diff only contains intended changes.
5. Run `npm run check`. It must pass with zero errors.
6. Run `npm run build`. The build includes `prepack` and `publint`.
7. Run `npm pack` and inspect the tarball contents (`dist`, `docs`, `README.md`, `LICENSE`, `package.json`).
8. Run `npm outdated` (or `bun outdated`) and confirm every remaining entry is intentional. A TypeScript entry held back by the constraints above is expected. Document intentional holds in the changelog.
9. Try the demo locally (`npm run dev`) across hover, focus, tap emulation, and custom themes.
10. Confirm `context7.json` still describes the library accurately, and that `docs/docs.json` navigation matches the files in `docs`. Optionally preview with `npx @upstash/docs7 dev docs`.
11. Publish with `npm publish` when ready. Pushing to `master` runs `.github/workflows/release.yml`, which deploys the demo to GitHub Pages, uploads the tarball and demo artifacts, and creates the version tag and GitHub release when they are missing, rebuilds the Docs7 site when one is connected, and triggers the Context7 refresh workflow when documentation files changed. The workflow does not publish to npm.
