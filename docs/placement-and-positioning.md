---
title: Placement and positioning
description: placement, offset, and overflowBehavior shift and flip strategies, plus Popover API top layer rendering and native CSS anchor positioning.
---

`placement` names the preferred side of the target: `'top'` (default), `'bottom'`, `'left'`, or `'right'`. It is a preference. The engine keeps the panel inside the viewport and may choose another side, shift the panel sideways, or both. The final side is exposed as `data-placement` on the panel.

## Offset

`offset` is the gap in pixels between the target and the panel. The default is `8`. Non-finite values are treated as `8`, so a bad numeric binding cannot produce invalid positions.

```svelte
<button {@attach tooltip({ content: 'Eight pixels away', offset: 8 })}>Default gap</button>
<button {@attach tooltip({ content: 'Tight to the target', offset: 2 })}>Tight gap</button>
```

## Overflow behaviour: `shift`

`'shift'` is the default and the recommended strategy. The algorithm is:

1. Place the panel on the preferred side.
2. If the panel does not fit on the primary axis (the axis pointing away from the target), try the opposite side. Switch only when the opposite side fits on that axis.
3. Slide the panel along the cross axis until it sits inside the viewport, keeping 8 pixels of padding from the edges.
4. Clamp the result into the viewport. On very small viewports the panel is centred as far as space allows.
5. Aim the arrow at the centre of the target, clamped to stay at least 12 pixels from the panel corners.

Result: the tooltip stays on the side you asked for in most cases, moves sideways near screen edges, and the arrow still points at the target even when the panel is off-centre.

## Overflow behaviour: `flip`

`'flip'` is the legacy strategy, kept for backwards compatibility. It tries sides in a fixed order and uses the first side where the panel fits completely inside the viewport:

| Preferred | Fallback order |
| --- | --- |
| `top` | `bottom`, then `right`, then `left` |
| `bottom` | `top`, then `right`, then `left` |
| `left` | `right`, then `top`, then `bottom` |
| `right` | `left`, then `top`, then `bottom` |

In flip mode the arrow stays centred on the panel (50 percent) instead of aiming at the target. If no side fits, the preferred side is used and clamped into the viewport.

Choose `'flip'` only for edge cases where staying on the preferred side looks wrong, such as very wide tooltips in narrow viewports.

```svelte
<button
	{@attach tooltip({
		content: 'Stays on top and slides sideways',
		placement: 'top',
		overflowBehavior: 'shift'
	})}
>
	Shift (default)
</button>

<button
	{@attach tooltip({
		content: 'Moves to another side when space runs out',
		placement: 'top',
		overflowBehavior: 'flip'
	})}
>
	Flip (legacy)
</button>
```

## Top layer rendering

When the browser supports the Popover API, the panel is a manual popover appended to `document.body`. It renders in the top layer, above normal stacking contexts. Consequences:

* `overflow: hidden` ancestors cannot clip the tooltip.
* Z-index wars with page content do not hide the tooltip.
* The panel follows the target even when the target sits inside a transformed or scrolling container, as long as the target itself stays visible.

In browsers without the Popover API the panel is still appended to `document.body` and positioned with fixed coordinates, but top layer guarantees do not apply. The `zIndex` theme value (default `9999`) helps there.

## Native anchor positioning

On browsers that support the CSS anchor positioning module, placement is handed to the browser. Support requires the Popover API plus `position-area`, `anchor-name`, `position-anchor`, and `position-try-fallbacks`, checked at runtime with `CSS.supports`. Baseline 2026 support means Chrome and Edge 125 and later, Firefox 145 and later, and Safari 27 and later.

How it works:

* The target receives an inline `anchor-name` tied to the panel id. The panel receives a matching `position-anchor`.
* `position-area` selects the side named by `placement`.
* `position-try-fallbacks` implements the chosen `overflowBehavior` fallback order. For `shift`, the browser tries the same side aligned to the inline start corner, then the inline end corner, then the opposite side (whereas the JS engine slides continuously and only flips when the preferred side has no room on the primary axis). For `flip`, it tries the opposite side, then the perpendicular sides. If no option avoids overflow, the browser applies the last option.
* The `offset` gap becomes a margin on the anchor edge through the `--stt-offset` variable.
* Scrolling keeps the panel glued to the target with no JavaScript at all. JavaScript still measures the rendered result after show and on resize to aim the arrow and to correct `data-placement` when the browser picked a fallback side.

No option enables or disables this. The public API is unchanged by native anchoring.

Automatic fallbacks keep older browsers and odd layouts correct:

* Browsers without anchor positioning use the built-in JS engine with the same semantics.
* A target inside an open popover cannot anchor an element below it in the top layer, so that instance uses the JS engine.
* If the native layout degenerates (for example a sticky or transformed ancestor shrinks the available area below the panel size, or the panel lands far from its target), that instance hands position control back to the JS engine at runtime.

## Repositioning during page changes

* Scroll: the JS engine listens for scroll in capture phase and repositions on the next animation frame. Scrolling inside the tooltip content itself does not trigger repositioning. Native anchor mode needs no scroll handler.
* Resize: viewport resizes reposition in JS mode and trigger a re-measure in native anchor mode.
* Content resize: a `ResizeObserver` watches the target and the panel, so wrapping text, late images, and theme changes move the panel when its size changes.
* Mobile viewport: measurements prefer `visualViewport` with layout fallbacks, so an open keyboard or pinch zoom does not push the panel off screen. The effective viewport is clamped to the layout viewport so scrollbars never push the tip out.
