---
title: Examples
description: Copy ready Svelte 5 patterns for icon buttons, form help, disabled controls, reactive content, trusted markup, custom themes, long press, and wrapper components.
---

Copy ready patterns. Every snippet assumes Svelte 5. Options are explained in the [API reference](api-reference.md).

## Icon button with an accessible name

```svelte
<script>
	import { tooltip } from 'svelte-tooltip-gca';
</script>

<button aria-label="Delete draft" {@attach tooltip('Delete draft permanently')}>
	<svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16">
		<path d="M4 7h16M9 7V4h6v3m-8 0l1 13h8l1-13" fill="none" stroke="currentColor" stroke-width="2" />
	</svg>
</button>
```

## Form help text

```svelte
<script>
	import { tooltip } from 'svelte-tooltip-gca';
</script>

<label>
	API key
	<input
		type="password"
		autocomplete="off"
		{@attach tooltip({
			content: 'Stored encrypted. Regenerating invalidates the previous key.',
			placement: 'bottom',
			maxWidth: 280
		})}
	/>
</label>
```

## Tooltip on a disabled control

Disabled buttons do not receive pointer events in most browsers, so the tooltip never triggers on the button itself. Put the attachment on a wrapper element instead. Keyboard focus will not reach the control while it is disabled, which matches the disabled state.

```svelte
<script>
	import { tooltip } from 'svelte-tooltip-gca';
</script>

<span {@attach tooltip('This action is unavailable for archived items')}>
	<button disabled>Archive removed</button>
</span>
```

## Reactive content and conditional disabling

```svelte
<script>
	import { tooltip } from 'svelte-tooltip-gca';

	let saved = $state(false);
	let busy = $state(false);
</script>

<button
	{@attach tooltip(() => ({
		content: busy ? 'Saving...' : saved ? 'Saved just now' : 'Save changes',
		disabled: busy,
		theme: saved ? 'dark' : 'auto'
	}))}
	onclick={() => {
		busy = true;
		setTimeout(() => {
			busy = false;
			saved = true;
		}, 800);
	}}
>
	{busy ? 'Saving' : saved ? 'Saved' : 'Save'}
</button>
```

Setting `disabled` to `true` or `content` to an empty string hides a visible tooltip at once. The getter form is what makes these reactive updates apply in place. With a plain value form, a change to `busy` or `saved` would recreate the attachment instead.

## Instant and quiet variants

```svelte
<button {@attach tooltip({ content: 'No fade, no wait', animation: false, delay: 0, arrow: false })}>
	Instant, arrowless
</button>

<button {@attach tooltip({ content: 'Slow fade', animationDuration: 400 })}>Slow fade</button>
```

## Trusted markup with `html: true`

```svelte
<button
	{@attach tooltip({
		content: '<strong>Shortcut:</strong> press <code>Ctrl+S</code> to save.',
		html: true,
		maxWidth: 240
	})}
>
	Shortcuts
</button>
```

Warning: with `html: true` the string is assigned as markup. Never pass untrusted or user supplied text in this mode. If markup must ever contain outside data, sanitize it first with a sanitizer you trust, keep the allowed tags minimal, and still prefer plain text. This package ships no sanitizer.

## Brand and status themes

```svelte
<script>
	import { tooltip } from 'svelte-tooltip-gca';
	import type { TooltipTheme } from 'svelte-tooltip-gca';

	const brand: TooltipTheme = {
		background: '#ff3e00',
		color: '#ffffff',
		borderRadius: '10px',
		shadow: '0 12px 28px -8px rgba(255, 62, 0, 0.35)',
		padding: '8px 12px'
	};

	const success: TooltipTheme = {
		background: '#059669',
		color: '#ecfdf5',
		borderRadius: '999px',
		fontSize: '12px',
		padding: '6px 14px'
	};
</script>

<button {@attach tooltip({ content: 'Brand styled tip', theme: brand })}>Brand</button>
<button {@attach tooltip({ content: 'All good', theme: success, arrow: false })}>Success pill</button>
```

More theme fields and defaults live in [Theming](theming.md).

## Long press on touch devices

```svelte
<button
	{@attach tooltip({
		content: 'Hold to reveal the serial number',
		touchBehavior: 'longpress',
		longPressDuration: 500,
		touchHideDelay: 5000
	})}
>
	Serial number
</button>
```

## Analytics callbacks

```svelte
<script>
	import { tooltip } from 'svelte-tooltip-gca';

	function trackTipShow() {
		// Send a lightweight beacon here.
	}
</script>

<button {@attach tooltip({ content: 'Hint shown', onShow: trackTipShow })}>Help</button>
```

Keep callbacks cheap. They run on the interaction path.

## Reusable wrapper component

A thin Svelte 5 component that forwards tooltip options and renders its children inside a button:

```svelte
<!-- TipButton.svelte -->
<script lang="ts">
	import { tooltip } from 'svelte-tooltip-gca';
	import type { TooltipOptions } from 'svelte-tooltip-gca';
	import type { Snippet } from 'svelte';

	interface Props extends Omit<TooltipOptions, 'content'> {
		content: string;
		label: string;
		children: Snippet;
	}

	let { content, label, children, ...rest }: Props = $props();
</script>

<button aria-label={label} {@attach tooltip(() => ({ content, ...rest }))}>
	{@render children()}
</button>
```

Usage:

```svelte
<script>
	import TipButton from './TipButton.svelte';
</script>

<TipButton content="Remove this row" label="Remove row" placement="left">
	<svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16">
		<path d="M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="2" fill="none" />
	</svg>
</TipButton>
```

## Edge placement

```svelte
<button
	{@attach tooltip({
		content: 'Near the left edge. The panel shifts and the arrow still aims at the button.',
		placement: 'bottom'
	})}
>
	Left edge
</button>
```

For the mechanics behind edge behaviour, see [Placement and positioning](placement-and-positioning.md).
