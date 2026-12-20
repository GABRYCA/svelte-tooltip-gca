---
title: Introduction
description: Documentation for the svelte-tooltip-gca Svelte 5 tooltip attachment. Installation, API reference, theming, placement, touch behaviour, accessibility, examples, and troubleshooting.
---

Documentation for `svelte-tooltip-gca` version 1.2.0. The package is a tooltip attachment for Svelte 5. You attach it to any element with `{@attach tooltip(...)}` and pass either a string, an options object, or a getter that returns the current params. The legacy `use:tooltip={...}` action form also keeps working on every Svelte 5 version.

## Start here

1. [Getting started](getting-started.md): install the package and show a first tooltip.
2. [API reference](api-reference.md): every option, type, export, and default value.
3. [Examples](examples.md): copy ready recipes for common jobs.
4. [Theming](theming.md): automatic light and dark behaviour plus custom themes.
5. [Placement and positioning](placement-and-positioning.md): sides, offsets, overflow strategies, native anchor positioning, and the Popover API top layer.
6. [Interaction behaviour](behavior.md): hover, focus, tap, long press, delays, animation, and callbacks.
7. [Accessibility](accessibility.md): ARIA wiring and practical guidance for authors.
8. [Troubleshooting](troubleshooting.md): symptom first fixes for the problems people hit most.
9. [FAQ](faq.md): short answers to the frequent questions.
10. [Development](development.md): how this repository is built, checked, and published. Maintainers and contributors only.

## Quick reference

Read this section first, then open only the file you need.

Canonical facts:

* Package name: `svelte-tooltip-gca`
* Current version in this tree: `1.2.0`
* Runtime dependencies: none
* Peer dependency: `svelte` `^5.0.0` (attachment syntax in your code needs `^5.29.0`. The legacy `use:tooltip` form works on all Svelte 5 versions)
* Main export: the `tooltip` attachment factory, imported from `svelte-tooltip-gca`. The same function also works as the legacy action
* Works with: SvelteKit, Vite, and plain Svelte 5 applications
* Supported consumer runtimes: Node.js through npm, and Bun
* Licence: MIT

Minimal correct usage:

```svelte
<script>
	import { tooltip } from 'svelte-tooltip-gca';
</script>

<button {@attach tooltip('Hello world')}>Hover me</button>
```

Options object form (use this form for anything beyond plain text):

```svelte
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

Rules that prevent most mistakes:

* `content` is required in the object form. An empty string or `disabled: true` means no tooltip is shown.
* `placement` is a preference, not a guarantee. Viewport fit can move the panel to another side.
* `html: true` inserts raw markup. Use it only for trusted strings that contain no user input.
* The panel is non-interactive. It has `pointer-events: none`, so users cannot hover, click, or select text inside it.
* Light and dark theme names describe the page they suit. The `lightTheme` panel is dark, and the `darkTheme` panel is light, so the tooltip contrasts its surroundings. See [Theming](theming.md).
* The attachment is a safe no-op during server rendering. It attaches only in the browser.
* For reactive params that may change while a tooltip is open, pass a getter: `{@attach tooltip(() => options)}`. Updates are applied in place instead of recreating the tooltip. See [Getting started](getting-started.md).
* The legacy `use:tooltip={...}` form still works on every Svelte 5 version, but recent Svelte releases warn that `use:` actions are deprecated. Migrate call sites to `{@attach tooltip(...)}` when you upgrade Svelte in your own app. No library change is needed for the migration.

Where each question is answered:

| Question | File |
| --- | --- |
| How do I install and use it? | [Getting started](getting-started.md) |
| What options exist and what are the defaults? | [API reference](api-reference.md) |
| How do I style colours, radius, or padding? | [Theming](theming.md) |
| Why did the tooltip flip or shift sideways? | [Placement and positioning](placement-and-positioning.md) |
| Why does tap behave differently from hover? | [Interaction behaviour](behavior.md) |
| Is it accessible and what must I still provide? | [Accessibility](accessibility.md) |
| Can I copy a pattern for icon buttons or dynamic text? | [Examples](examples.md) |
| Something is wrong. What do I check first? | [Troubleshooting](troubleshooting.md) |
| How is this repository built and released? | [Development](development.md) |

## Other sources

The same facts also appear in a few generated or demo surfaces. Treat `docs/` as the readable source and regenerate the generated files instead of editing them by hand.

* Repository root [README](https://github.com/GABRYCA/svelte-tooltip-gca/blob/master/README.md): short introduction and release notes.
* Live demo site: https://gabryca.github.io/svelte-tooltip-gca/
* `static/llms-full.txt`: complete documentation collected in one file. Generated by `scripts/generate-ai-docs.mjs`. Run `npm run generate:ai-docs` after changing package metadata, the FAQ, or the API tables in that script.
* `static/llms.txt`: short index of documentation links. Generated by the same script.

## Maintenance rule

When you change an option, a default, an export, or visible behaviour, update the matching file here, the README tables, and the tables inside `scripts/generate-ai-docs.mjs` in the same change. Then regenerate the files in `static` with `npm run generate:ai-docs`. See [Development](development.md).
