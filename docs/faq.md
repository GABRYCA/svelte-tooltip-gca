---
title: Frequently asked questions
description: Short answers about installation, attachment and legacy action syntax, mobile support, theming, accessibility, clipping, anchor positioning, and dependencies.
---

Short answers. The linked pages carry the detail.

## What is svelte-tooltip-gca?

`svelte-tooltip-gca` is a modern, theme-aware tooltip library for Svelte 5. It ships as a single attachment factory (`{@attach tooltip(...)}`), with the legacy `use:tooltip` action form kept for backwards compatibility. Zero runtime dependencies, automatic light and dark themes, mobile touch support, and top-layer rendering through the native Popover API are built in. See [Getting started](getting-started.md).

## How do I install svelte-tooltip-gca?

Run `npm install svelte-tooltip-gca` (or `bun add svelte-tooltip-gca`). The package requires Svelte 5 (`^5.0.0`) as a peer dependency and works in SvelteKit, Vite, and any Svelte 5 app. The `{@attach ...}` syntax itself needs Svelte `^5.29.0` in your app. On older Svelte 5 versions use the legacy `use:tooltip={...}` form, which this package still supports.

## How do I add a tooltip to an element?

Import `tooltip` and attach it with `{@attach tooltip(...)}`. Pass a string (`{@attach tooltip('Hello')}`) for the simplest case, or an options object (`{@attach tooltip({ content: 'Hello', placement: 'right', delay: 200 })}`) for full control. See [Examples](examples.md).

## My Svelte version warns that actions are deprecated. What do I do?

Migrate the call site to the attachment form shown above. The import, the params, and the behaviour stay the same, so it is a one-line syntax change per tooltip. For reactive params that should update a visible tooltip in place, pass a getter: `{@attach tooltip(() => options)}`. The legacy `use:tooltip` form keeps working on every Svelte 5 version if you cannot upgrade yet.

## Does it work on mobile and touch devices?

Yes. On touch devices the default behaviour is tap to toggle, with an optional long press mode (`touchBehavior: 'longpress'`). Tapping outside dismisses the tooltip, and it auto-hides after `touchHideDelay` (default `3000` ms). See [Interaction behaviour](behavior.md).

## How do I theme the tooltip?

Use `theme: 'auto'` (default), `'light'`, or `'dark'`, or pass a custom `TooltipTheme` object with fields such as `background`, `color`, `borderRadius`, `padding`, `shadow`, and `maxWidth`. Remember that the built-in names describe the page: `lightTheme` is a dark panel for light pages. See [Theming](theming.md).

## Is the tooltip accessible?

Yes, with your help on naming and content. Tooltips render with `role="tooltip"`, connect to their target through `aria-describedby` while open, open on keyboard focus, dismiss with `Escape`, and respect `prefers-reduced-motion`. You still provide accessible names for icon controls and keep essential content out of the tooltip. See [Accessibility](accessibility.md).

## How does it avoid being clipped by overflow?

Tooltips render in the top layer through the native Popover API where supported, so they are not clipped by `overflow: hidden` containers and do not fight page stacking contexts. Older browsers use a fixed panel appended to the body. See [Placement and positioning](placement-and-positioning.md).

## Does it use CSS anchor positioning?

Yes, where supported (Baseline 2026: Chrome and Edge 125 and later, Firefox 145 and later, Safari 27 and later). The browser places the panel and tracks scroll natively through `position-area` and `position-try-fallbacks`. Older browsers use the built-in JS engine. No configuration is required.

## Does svelte-tooltip-gca have any dependencies?

No runtime dependencies. The only peer dependency is Svelte 5 (`^5.0.0`).

## Can the tooltip contain buttons or links?

No. The panel has `pointer-events: none` and is display only text (or trusted markup). Put actions in the page itself. See [Accessibility](accessibility.md).

## Can I show different text depending on state?

Yes. Pass reactive state through a getter, `{@attach tooltip(() => options)}`, and updates are applied to a visible tooltip in place. Empty content or `disabled: true` hides it. See [Getting started](getting-started.md).

## What happens during server rendering?

Nothing, safely. Without `document` or `window` the attachment does nothing (and the legacy action returns a no-op), so SvelteKit prerendering and Bun or Node imports never crash. Tooltips attach in the browser after hydration.
