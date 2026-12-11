---
title: Getting started
description: Install svelte-tooltip-gca and show a first tooltip with the use:tooltip action, in string form or options object form.
---

Install `svelte-tooltip-gca`, import one action, and attach it to an element. That is the whole setup. No plugin, no wrapper component, and no CSS import are required because the action injects its panel styles once at runtime.

## Requirements

* Svelte `^5.0.0` as a peer dependency in your application.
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

<button use:tooltip={'Saved!'}>Save</button>
```

Object form. Use it for placement, delay, theme, touch behaviour, and every other option:

```svelte
<script>
	import { tooltip } from 'svelte-tooltip-gca';
</script>

<button
	use:tooltip={{
		content: 'Delete permanently',
		placement: 'right',
		delay: 200
	}}
>
	Delete
</button>
```

In plain words: the string form is exactly the object form with only `content` set. Every default in the [API reference](api-reference.md) applies.

## Where it works

* SvelteKit applications, including prerendered pages. The action detects the missing browser globals during prerendering and returns a no-op with `update` and `destroy` functions, so builds never crash. Tooltips attach after hydration in the browser.
* Vite and plain Svelte 5 applications with no framework.
* Any element type. Buttons, links, inputs, spans, icons wrapped in a button, and plain text elements all accept the action.
* Desktop and touch devices. Hover and focus open the tooltip on desktop. Tap or long press opens it on touch. Detail lives in [Interaction behaviour](behavior.md).

## Dynamic content

Pass reactive state and the tooltip follows it. Updates to content, theme, placement, or any other option are applied to a visible tooltip, and the panel is repositioned after the change.

```svelte
<script>
	import { tooltip } from 'svelte-tooltip-gca';

	let saved = $state(false);
	let busy = $state(false);
</script>

<button
	use:tooltip={{
		content: busy ? 'Saving...' : saved ? 'Saved' : 'Save changes',
		disabled: busy
	}}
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

`TooltipParams` is the union accepted by the action: `string | TooltipOptions`. Full definitions are in the [API reference](api-reference.md).

## Next steps

* Need a recipe for an icon button, a disabled control, or trusted markup? See [Examples](examples.md).
* Need colours or fonts to match a brand? See [Theming](theming.md).
* Tooltip appears on the wrong side near a screen edge? See [Placement and positioning](placement-and-positioning.md).
