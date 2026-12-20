---
title: Theming
description: Automatic light and dark theme detection, forced light or dark panels, custom TooltipTheme objects, CSS variables, and the class option.
---

Tooltips follow the page theme by default. You can force a light or dark panel, or pass a custom theme object with any subset of fields. The panel styles are injected once by the attachment, so there is no stylesheet to import and no build step to configure.

## Modes

| Value | Result |
| --- | --- |
| `'auto'` (default) | Detect the page theme each time a tooltip is shown, and again when the page theme signals change. |
| `'light'` | Always use `lightTheme`: a dark panel with light text, designed for light pages. |
| `'dark'` | Always use `darkTheme`: a light panel with dark text, designed for dark pages. |
| Custom object | Merge the object over the built-in base that matches the detected page theme. |

The naming is deliberate and worth stating plainly. The theme name describes the page it suits, not the panel colour. A dark panel on a light page and a light panel on a dark page keep the tooltip readable against its surroundings. If you expect `theme: 'light'` to produce a white panel, set a custom theme instead.

```svelte
<button {@attach tooltip({ content: 'Panel for a light page', theme: 'light' })}>Light</button>
<button {@attach tooltip({ content: 'Panel for a dark page', theme: 'dark' })}>Dark</button>
<button {@attach tooltip({ content: 'Follows the page', theme: 'auto' })}>Auto</button>
```

## Automatic detection order

In `auto` mode, and for the base of a custom theme, detection checks these signals in order and stops at the first match:

1. `data-theme`, `data-color-scheme`, or `data-bs-theme` attributes on `<html>` or `<body>`. Any value containing `dark` selects dark. Any value containing `light` selects light. Matching is case-insensitive.
2. The classes `dark` or `theme-dark` on `<html>` or `<body>` select dark. The classes `light` or `theme-light` select light.
3. The CSS `color-scheme` value on the root element. It decides only when it names exactly one of `dark` or `light`. A value such as `light dark` falls through to the next signal.
4. The `(prefers-color-scheme: dark)` media query.

Signals are read when the tooltip is applied, and the library also watches for changes. Attribute changes on `<html>` and `<body>` (class, `data-theme`, `data-color-scheme`, `data-bs-theme`, style), plus media query changes, cause a visible tooltip to re-theme and reposition.

## Custom theme

Pass a partial `TooltipTheme`. Only the fields you set override the base. Explicit `undefined` values are ignored, so spreading a partially filled settings object is safe.

```svelte
<script>
	import { tooltip } from 'svelte-tooltip-gca';
	import type { TooltipTheme } from 'svelte-tooltip-gca';

	const brand = {
		background: '#ff3e00',
		color: '#1b1f24',
		borderRadius: '10px',
		shadow: '0 12px 28px -8px rgba(255, 62, 0, 0.35)',
		padding: '8px 12px'
	} satisfies TooltipTheme;
</script>

<button {@attach tooltip({ content: 'Brand tip', theme: brand })}>Custom</button>
```

### Theme fields and built-in defaults

| Field | Type | `lightTheme` | `darkTheme` | Used for |
| --- | --- | --- | --- | --- |
| `background` | `string` | `#1f2937` | `#f3f4f6` | Panel and arrow background |
| `color` | `string` | `#f9fafb` | `#111827` | Panel text |
| `border` | `string` | `transparent` | `transparent` | Panel and arrow border |
| `shadow` | `string` | `0 10px 25px -5px rgba(0, 0, 0, 0.25), 0 8px 10px -6px rgba(0, 0, 0, 0.15)` | `0 10px 25px -5px rgba(0, 0, 0, 0.45), 0 8px 10px -6px rgba(0, 0, 0, 0.3)` | `box-shadow` |
| `borderRadius` | `string` | `8px` | `8px` | Corner radius |
| `fontSize` | `string` | `13px` | `13px` | Text size |
| `fontFamily` | `string` | system sans stack | system sans stack | Text font stack |
| `fontWeight` | `string` | `500` | `500` | Text weight |
| `padding` | `string` | `6px 10px` | `6px 10px` | Inner spacing |
| `maxWidth` | `string \| number` | `260px` | `260px` | Panel max width. Numbers become pixels. |
| `arrowSize` | `string \| number` | `6px` | `6px` | Arrow square size. Numbers become pixels. |
| `zIndex` | `number \| string` | `9999` | `9999` | Panel stacking order where the top layer is unavailable |

The `maxWidth` option on the tooltip itself overrides `theme.maxWidth` when both are set. See the [API reference](api-reference.md).

## CSS variables

Resolved theme values are written as CSS custom properties on the panel element:

`--stt-bg`, `--stt-color`, `--stt-border`, `--stt-shadow`, `--stt-radius`, `--stt-font-size`, `--stt-font-family`, `--stt-font-weight`, `--stt-padding`, `--stt-max-width`, `--stt-arrow-size`, and `--stt-z-index`.

The library also sets `--stt-duration` from `animationDuration`. In native anchor mode it sets `--stt-offset` from `offset`. Arrow aiming uses `--stt-arrow-x` and `--stt-arrow-y` when the arrow is off-centre.

## Styling with the `class` option

The `class` option adds classes to the panel. Use it for one-off overrides that a theme object cannot express, such as a different line height for long text.

```svelte
<style>
	.prose-tip {
		line-height: 1.6;
		letter-spacing: 0.02em;
	}
</style>

<p {@attach tooltip({ content: 'Longer explanatory text.', class: 'prose-tip' })}>
	Help text
</p>
```

Practical notes:

* Theme variables are set inline on the panel, so they win over stylesheet declarations of equal or lower specificity. To override a themed value from CSS, target the variable itself with `!important`, for example `.prose-tip { --stt-bg: #111827 !important; }`, because an inline style beats a normal stylesheet declaration regardless of specificity.
* In browsers with the Popover API the panel renders in the top layer, so `zIndex` rarely matters there. It still applies to the positioned panel in older engines.
* Contrast is your responsibility in a custom theme. Keep text and background comfortably apart, on light and dark pages alike.
