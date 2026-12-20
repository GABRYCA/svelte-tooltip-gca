---
title: Getting started
description: Install svelte-tooltip-gca and show a first tooltip with the tooltip attachment, in string form, options object form, or getter form.
---

Install `svelte-tooltip-gca`, import one function, and attach it to an element. That is the whole setup. No plugin, no wrapper component, and no CSS import are required because the attachment injects its panel styles once at runtime.

## Requirements

* Svelte `^5.0.0` as a peer dependency in your application. The attachment syntax shown on this page (`{@attach ...}`) needs Svelte `^5.29.0` in your application. On older Svelte 5 versions, the legacy `use:tooltip={...}` form keeps working with this package.
* A browser DOM for the tooltip itself. Server rendering is safe and does nothing, as explained below.
* No runtime dependencies are added by this package.

The toolchain in this repository is validated with Node.js and npm, and with Bun 1.4.5. Consumers can install with either tool.

## Install

With npm:

```sh
npm install svelte-tooltip-gca
```

With Bun:

```sh
bun add svelte-tooltip-gca
```

## Show a tooltip

String form. Use it for plain text with default settings:

```svelte
<script>
	import { tooltip } from 'svelte-tooltip-gca';
</script>

<button {@attach tooltip('Saved!')}>Save</button>
```

Object form. Use it for placement, delay, theme, touch behaviour, and every other option:

```svelte
<script>
	import { tooltip } from 'svelte-tooltip-gca';
</script>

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

In plain words: the string form is exactly the object form with only `content` set. Every default in the [API reference](api-reference.md) applies.

## Where it works

* SvelteKit applications, including prerendered pages. The attachment detects the missing browser globals and does nothing during prerendering, so builds never crash. Tooltips attach after hydration in the browser.
* Vite and plain Svelte 5 applications with no framework.
* Any element type. Buttons, links, inputs, spans, icons wrapped in a button, and plain text elements all accept the attachment.
* Desktop and touch devices. Hover and focus open the tooltip on desktop. Tap or long press opens it on touch. Detail lives in [Interaction behaviour](behavior.md).

## Dynamic content

Pass reactive state through a getter and the tooltip follows it. Updates to content, theme, placement, or any other option are applied to a visible tooltip in place, and the panel is repositioned after the change. The tooltip instance is not recreated.

```svelte
<script>
	import { tooltip } from 'svelte-tooltip-gca';

	let saved = $state(false);
	let busy = $state(false);
</script>

<button
	{@attach tooltip(() => ({
		content: busy ? 'Saving...' : saved ? 'Saved' : 'Save changes',
		disabled: busy
	}))}
	onclick={() => {
		busy = true;
		setTimeout(() => {
			busy = false;
			saved = true;
		}, 800);
	}}
>
	Save
</button>
```

A plain value form works too: `{@attach tooltip({ content: label })}`. With that form, standard Svelte attachment semantics apply. When reactive state read in the expression changes, Svelte tears the attachment down and recreates it, so a currently visible tooltip closes and the next trigger shows the new options. Use the getter form when in-place updates matter, for example for tooltips already visible over a changing control.

## Migrating from the legacy action form

Versions before 1.2.0 only offered the action form. It still works in 1.2.0 on every Svelte 5 version, because the same exported function serves both forms. Recent Svelte releases print a deprecation warning for every `use:` directive, so migrate call sites when you can. The change is syntax only, with the same import and the same params:

```svelte
<!-- before -->
<button use:tooltip={'Saved!'}>Save</button>

<!-- after, needs Svelte 5.29 or newer in your app -->
<button {@attach tooltip('Saved!')}>Save</button>
```

Two cases hide the tooltip immediately:

* `content` becomes an empty string.
* `disabled` becomes `true`.

Then showing the tooltip again resumes normal behaviour once content is non-empty and `disabled` is false.

## TypeScript

Import types from the same package entry point:

```ts
import { tooltip } from 'svelte-tooltip-gca';
import type { TooltipOptions, TooltipParams, TooltipTheme } from 'svelte-tooltip-gca';

const options: TooltipOptions = {
	content: 'Helpful hint',
	placement: 'bottom',
	delay: 200
};
```

`TooltipParams` is the union accepted by `tooltip`: `string | TooltipOptions`. `TooltipParamsSource` additionally allows a getter function returning `TooltipParams`. Full definitions are in the [API reference](api-reference.md).

## Next steps

* Need a recipe for an icon button, a disabled control, or trusted markup? See [Examples](examples.md).
* Need colours or fonts to match a brand? See [Theming](theming.md).
* Tooltip appears on the wrong side near a screen edge? See [Placement and positioning](placement-and-positioning.md).
