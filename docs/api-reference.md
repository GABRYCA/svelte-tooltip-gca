---
title: API reference
description: Every use:tooltip option with types and defaults, plus all exported types and theme helper functions.
---

The package entry point is `svelte-tooltip-gca`. It exports one action, four theme helpers, and a set of types. Everything in this file is public API. Internal modules such as the position engine and the style injector are not exported from the entry point and can change without notice.

## Action

```ts
import { tooltip } from 'svelte-tooltip-gca';
```

Attach it with `use:tooltip`. The parameter is `TooltipParams`, which is `string | TooltipOptions`. A string sets only `content`. An options object sets `content` plus any supported option below.

## Options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `content` | `string` | empty string | Tooltip text. Required in the object form. An empty value shows no tooltip. |
| `html` | `boolean` | `false` | Render `content` as HTML instead of text. Trusted content only. See the warning in [Examples](examples.md). |
| `placement` | `'top' \| 'bottom' \| 'left' \| 'right'` | `'top'` | Preferred side of the target. Viewport fit may choose another side. |
| `overflowBehavior` | `'shift' \| 'flip'` | `'shift'` | Viewport overflow strategy. `'shift'` keeps the preferred side and slides the panel. `'flip'` tries the opposite side, then the perpendicular sides. |
| `theme` | `'auto' \| 'light' \| 'dark' \| TooltipTheme` | `'auto'` | Theme mode, or a partial custom theme object merged over a built-in base. See [Theming](theming.md). |
| `offset` | `number` | `8` | Gap in pixels between the target and the panel. Non-finite values fall back to `8`. |
| `delay` | `number` | `120` | Milliseconds before the tooltip appears after the trigger. Values at or below `0` show immediately. Touch triggers bypass this delay. |
| `hideDelay` | `number` | `80` | Milliseconds before the tooltip hides after the trigger ends. Values at or below `0` hide immediately. |
| `arrow` | `boolean` | `true` | Show the small rotated square that points at the target. |
| `animation` | `boolean` | `true` | Enable the enter and leave transition. Reduced motion preferences disable it automatically. |
| `animationDuration` | `number` | `160` | Transition duration in milliseconds. Values at or below `0` remove the panel immediately on hide. |
| `disabled` | `boolean` | `false` | Disable the tooltip. A visible tooltip hides immediately when this becomes `true`. |
| `class` | `string` | `''` | One or more extra CSS classes added to the panel element. Space separated. |
| `maxWidth` | `number \| string` | theme value | Panel max width override. Numbers become pixels. When omitted, the theme value applies. |
| `touchBehavior` | `'tap' \| 'longpress'` | `'tap'` | How touch input opens the tooltip. First tap toggles in tap mode. Press and hold opens it in long press mode. |
| `longPressDuration` | `number` | `400` | Milliseconds a touch must be held before the tooltip opens in long press mode. |
| `touchHideDelay` | `number` | `3000` | Milliseconds after a touch opens the tooltip before it auto-hides. `0` turns auto-hide off. |
| `showOnFocus` | `boolean` | `true` | Open the tooltip when the target or a descendant receives keyboard focus. |
| `onShow` | `() => void` | undefined | Called each time the tooltip becomes visible. |
| `onHide` | `() => void` | undefined | Called each time hiding begins, before the leave animation finishes. |

## Types

```ts
import type {
	TooltipParams,
	TooltipOptions,
	TooltipPlacement,
	TooltipTheme,
	TooltipThemeMode,
	TooltipOverflowBehavior,
	ResolvedTooltipOptions
} from 'svelte-tooltip-gca';
```

Definitions in brief:

* `TooltipPlacement`: `'top' | 'bottom' | 'left' | 'right'`.
* `TooltipOverflowBehavior`: `'shift' | 'flip'`.
* `TooltipThemeMode`: `'auto' | 'light' | 'dark'`.
* `TooltipTheme`: partial object with the fields listed in [Theming](theming.md). Every field is optional.
* `TooltipOptions`: the full options object. Only `content` is required.
* `TooltipParams`: `string | TooltipOptions`.
* `ResolvedTooltipOptions`: the options object after defaults are applied. Exported for library authors and tests. Most applications never need it.

## Theme helpers

```ts
import { lightTheme, darkTheme, detectDarkMode, resolveTheme } from 'svelte-tooltip-gca';
```

* `lightTheme`: complete theme object for light pages. Its panel is dark coloured for contrast. Type `Required<TooltipTheme>`.
* `darkTheme`: complete theme object for dark pages. Its panel is light coloured for contrast. Type `Required<TooltipTheme>`.
* `detectDarkMode(): boolean`: reports whether the current page counts as dark, using the detection order in [Theming](theming.md). Returns `false` outside a browser.
* `resolveTheme(theme: TooltipThemeMode | TooltipTheme): Required<TooltipTheme>`: resolves a mode or a partial custom object into a complete theme. Custom objects merge over the base chosen by `detectDarkMode()`. Explicit `undefined` values in a custom object are ignored. Numeric `arrowSize` and `maxWidth` values become pixel strings.

## Lifecycle

The action follows the standard Svelte action contract:

* Setup runs in the browser only. Without `document` or `window`, setup returns a no-op `update` and `destroy`.
* `update(newParams)` replaces the options. A visible tooltip receives the new content, theme, arrow state, classes, and position.
* `destroy()` clears timers and observers, removes the panel without firing `onHide`, removes the `aria-describedby` link, removes a native anchor name if one was set, and detaches every listener. Hiding a tooltip also removes its `aria-describedby` link when the hide begins.

## Panel DOM and CSS hooks

The panel is created imperatively and appended to `document.body`. It is not a Svelte component, so there is no snippet or slot API. The hooks available for styling are:

* Panel class: `svelte-tooltip-gca`, plus any classes from the `class` option.
* Content class: `svelte-tooltip-gca__content`.
* Arrow class: `svelte-tooltip-gca__arrow`.
* Attributes on the panel: `data-show`, `data-placement`, `data-overflow`, and `data-animation`, plus `data-anchor` while native anchor positioning is active for that panel.
* CSS variables: the `--stt-*` variables listed in [Theming](theming.md).

See [Theming](theming.md) for how the built-in stylesheet and custom CSS interact.
