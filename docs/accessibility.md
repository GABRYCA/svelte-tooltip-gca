---
title: Accessibility
description: ARIA wiring provided by the tooltip attachment, plus what authors must still provide for names, focus, content, and contrast.
---

The attachment wires the tooltip into the accessibility tree and supports keyboard users. It cannot decide what belongs in the tooltip, so this page separates what the library does from what you, the author, still provide.

## What the library does

* The panel has `role="tooltip"`.
* The target gains an `aria-describedby` reference to the panel id while the panel is shown. Existing `aria-describedby` values are preserved and the panel id is appended. When hiding begins, only the panel id is removed again; an emptied attribute is removed entirely.
* Panel ids are generated per tooltip instance and per showing, using a time based prefix plus a random suffix, so two tooltips never share an id.
* The panel carries `aria-hidden="true"` outside the visible state and `aria-hidden="false"` while shown. The arrow is always `aria-hidden="true"`.
* Keyboard focus on the target (or a descendant of a container target) opens the tooltip when `showOnFocus` is true (the default).
* `Escape` dismisses a visible tooltip immediately.
* Animations are disabled when the user sets `prefers-reduced-motion: reduce`. The stylesheet removes transitions and the hide path skips the removal wait.

## What you provide

* An accessible name for icon only controls. A tooltip is a supplement, not a label. Give the button `aria-label` and let the tooltip add detail.

```svelte
<button aria-label="Delete draft" {@attach tooltip('Delete draft permanently')}>
	<svg aria-hidden="true"><!-- icon glyph --></svg>
</button>
```

* A focusable target when the tooltip content matters to keyboard users. Links, buttons, and inputs are focusable by nature. A plain `div` or `span` is not, so add `tabindex="0"` when a non interactive element must receive focus, as in this text example.

```svelte
<span tabindex="0" {@attach tooltip('Billing runs on the first of the month')}>Billing date</span>
```

* Short, supplementary text. Tooltips are poor carriers for essential instructions, error recovery steps, or legal wording. Put essential content in visible page text.
* The same information by another route for touch and keyboard users. Hover only platforms lose information that exists only inside a hover tooltip. Tap, focus, and `Escape` paths exist in this library precisely to avoid that trap. Keep the tooltip a hint, and keep the job doable without it.
* Contrast in custom themes. Check text against background for both the light page panel and the dark page panel.

## Content guidance

* Prefer plain text. It reads predictably through `aria-describedby`.
* Keep `html: true` content simple and trusted. Rich markup inside a tooltip adds reading complexity and, when built from untrusted input, a security risk. See [Examples](examples.md).
* The panel is non-interactive (`pointer-events: none`), so never place links, buttons, or form controls in tooltip content. They cannot be operated.
* Long content wraps inside `maxWidth` and scrolls within the panel on very tall viewports. Length still costs reading time. Split long explanations into a help page or an expandable section instead.
