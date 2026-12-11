---
title: Frequently asked questions
description: Short answers about installation, mobile support, theming, accessibility, clipping, anchor positioning, and dependencies.
---

Short answers. The linked pages carry the detail.

## What is svelte-tooltip-gca?

`svelte-tooltip-gca` is a modern, theme-aware tooltip library for Svelte 5. It ships as a single Svelte action (`use:tooltip`) with zero runtime dependencies, automatic light and dark themes, mobile touch support, and top-layer rendering through the native Popover API. See [Getting started](getting-started.md).

## How do I install svelte-tooltip-gca?

Run `npm install svelte-tooltip-gca` (or `bun add svelte-tooltip-gca`). The package requires Svelte 5 (`^5.0.0`) as a peer dependency and works in SvelteKit, Vite, and any Svelte 5 app.

## How do I add a tooltip to an element?

Import the `tooltip` action and attach it with `use:tooltip`. Pass a string (`use:tooltip={'Hello'}`) for the simplest case, or an options object (`use:tooltip={{ content: 'Hello', placement: 'right', delay: 200 }}`) for full control. See [Examples](examples.md).

## Does it work on mobile and touch devices?

Yes. On touch devices the default behaviour is tap to toggle, with an optional long press mode (`touchBehavior: 'longpress'`). Tapping outside dismisses the tooltip, and it auto-hides after `touchHideDelay` (default `3000` ms). See [Interaction behaviour](behavior.md).

## How do I theme the tooltip?

Use `theme: 'auto'` (default), `'light'`, or `'dark'`, or pass a custom `TooltipTheme` object with fields such as `background`, `color`, `borderRadius`, `padding`, `shadow`, and `maxWidth`. Remember that the built-in names describe the page: `lightTheme` is a dark panel for light pages. See [Theming](theming.md).

## Is the tooltip accessible?

Yes, with your help on naming and content. Tooltips render with `role="tooltip"`, connect to their target through `aria-describedby` while open, open on keyboard focus, dismiss with `Escape`, and respect `prefers-reduced-motion`. You still provide accessible names for icon controls and keep essential content out of the tooltip. See [Accessibility](accessibility.md).

## How does it avoid being clipped by overflow?

Tooltips render in the top layer through the native Popover API where supported, so they are not clipped by `overflow: hidden` containers and do not fight page stacking contexts. Older browsers use a fixed panel appended to the body. See [Placement and positioning](placement-and-positioning.md).

## Does it use CSS anchor positioning?

Yes. When the browser supports CSS anchor positioning (Baseline 2026: Chrome and Edge 125 and later, Firefox 145 and later, Safari 27 and later), the target and panel are tied together natively with `anchor-name` and `position-anchor`. The browser handles placement, viewport overflow fallbacks, and scroll tracking through `position-area` and `position-try-fallbacks`, with no JavaScript during scroll. Older browsers and degenerate ancestor layouts fall back to the built-in JS positioning engine. No configuration is required and the public API is unchanged.

## Does svelte-tooltip-gca have any dependencies?

No runtime dependencies. The only peer dependency is Svelte 5 (`^5.0.0`).

## Can the tooltip contain buttons or links?

No. The panel has `pointer-events: none` and is display only text (or trusted markup). Put actions in the page itself. See [Accessibility](accessibility.md).

## Can I show different text depending on state?

Yes. Bind reactive state in the options object. The action applies updates to a visible tooltip and repositions it. Empty content or `disabled: true` hides it. See [Getting started](getting-started.md).

## What happens during server rendering?

Nothing, safely. Without `document` or `window` the action returns a no-op, so SvelteKit prerendering and Bun or Node imports never crash. Tooltips attach in the browser after hydration.
