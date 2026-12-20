---
title: Troubleshooting
description: Symptom first fixes for tooltips that never appear, vanish early, clip, flip sides, theme incorrectly, or fight with clicks and touch.
---

Find the symptom, then check the cause in the same row. Behaviour details behind these answers live in [Interaction behaviour](behavior.md) and [Placement and positioning](placement-and-positioning.md).

## The tooltip never appears

| Check | Detail |
| --- | --- |
| Content | An empty `content` string shows nothing. In the object form, `content` is required. |
| Disabled state | `disabled: true` suppresses the tooltip, including when bound to a state variable stuck at `true`. |
| Import and attachment | `tooltip` must be imported and attached to the element with `{@attach tooltip(...)}` (or the legacy `use:tooltip={...}` on Svelte versions before 5.29). A missing import or a typo silently does nothing. |
| Server rendering | The attachment is a no-op until hydration. Preview the hydrated page, not prerendered HTML. |
| Show delay | A large `delay` looks like absence on quick hovers. The default is `120` ms. |
| Touch input | Touch never opens through hover. Tap the target, or set `touchBehavior: 'longpress'` and hold. |
| Just after a touch | Mouse hover and synthetic focus are ignored for 700 ms after a touch, so a tap on a touchscreen laptop does not instantly reopen or refire the tooltip. |
| Disabled control | A disabled button swallows pointer events in most browsers. Put the attachment on a wrapper instead. See [Examples](examples.md). |
| Focus only target | A plain `div` or `span` can show on hover and tap, but keyboard focus opens it only when the element is focusable. Add `tabindex="0"` when needed. |

## The tooltip appears, then vanishes at once

* Pointer left the target (or a container target lost focus to an outside element). Raise `hideDelay` from the default `80` ms when hovers feel twitchy.
* Touch opened it and the tap already counted as the dismissing second tap, or a tap outside landed right after. In tap mode the first tap opens and the next tap anywhere outside closes.
* `touchHideDelay` fired. It defaults to `3000` ms after a touch opens the tooltip. Set it to `0` to disable auto-hide.
* The content became empty or `disabled` flipped to `true` while the tooltip was visible. Both hide it immediately.

## The tooltip is clipped or hidden behind other content

In browsers with the Popover API the panel renders in the top layer, so clipping and stacking conflicts should not occur. If clipping still happens, check whether the browser lacks Popover support. Without the top layer the panel is a fixed element under `document.body`, and the theme `zIndex` (default `9999`) plus a custom `class` are the available levers.

## It shows on the wrong side

`placement` is a preference. Near a viewport edge the engine shifts the panel sideways, and it switches sides only when the preferred side has no room on the primary axis (strategy `'shift'`, the default). With `overflowBehavior: 'flip'` it moves to the opposite side first, then to perpendicular sides. Read `data-placement` on the panel to learn which side was actually used. See [Placement and positioning](placement-and-positioning.md).

## The arrow points at the panel centre, not at my target

That is the designed behaviour of `overflowBehavior: 'flip'`, where the arrow stays centred. The default `'shift'` strategy aims the arrow at the target centre. If you need aiming with side flipping, keep `'shift'`.

## The theme does not match my page

Work through the detection order in [Theming](theming.md):

1. `data-theme`, `data-color-scheme`, or `data-bs-theme` on `<html>` or `<body>` wins over everything else. Values are matched by whole token, so `data-theme="brand-dark"` counts as dark, while `data-theme="twilight"` decides nothing.
2. Classes `dark` and `theme-dark` (or `light` and `theme-light`) on `<html>` or `<body>` come next.
3. CSS `color-scheme` decides only when it names one scheme alone. `color-scheme: light dark` falls through to the media query, which surprises people. Set the attribute or a class when you need a definite answer.
4. `prefers-color-scheme` is the last signal.

Also remember the inverted panels: `theme: 'light'` gives a dark panel, because the name refers to the page. Use a custom theme when you want a genuinely light panel. A forced `theme: 'light'` or `'dark'` ignores page detection on purpose.

## My markup shows as literal text

`html` defaults to `false`, so tags render as text. Set `html: true` only for fully trusted strings. Never feed user input into `html: true`. See the warning in [Examples](examples.md).

## The tooltip inside a modal or popover behaves differently

A target inside an open popover uses the JS positioning engine, because a native anchor cannot reach from below the top layer into the popover. Visible behaviour (triggers, themes, timing) is the same, and positioning still has the shift and flip strategies. No setting changes this.

## The tooltip drifts away from its target in a sticky or transformed header

Native anchor positioning detects a degenerate layout (for example when an ancestor shrinks the anchor area below the panel size) and hands that instance back to the JS engine automatically. If drift persists, capture the browser and ancestor structure in a bug report with a minimal reproduction.

## Clicking my target also dismisses or toggles oddly

* Mouse click on a visible tooltip hides it immediately. This is intentional, for example after activating the control.
* In tap mode on touch devices, the first tap opens and a tap on the target again closes. The pointer path and the click path are de-duplicated internally, so one tap does not toggle twice.
* Keyboard Enter or Space clicks are ignored by the click handler. Focus behaviour alone governs those cases, so a focused tooltip stays put while the control activates.

## Long press opens the operating system menu next to the tooltip

The library prevents the context menu while a long press is pending or a touch opened tooltip is visible. If a custom `touchBehavior` setup still shows the menu, report the browser and your options (touch behaviour and durations).

## My app warns that actions are deprecated

Recent Svelte versions warn at every `use:` directive. The library function itself is not the problem: `tooltip` works as both a legacy action and an attachment factory. Migrate the call site to the attachment form, which needs Svelte 5.29 or newer in your app:

```svelte
<!-- before -->
<button use:tooltip={'Saved!'}>Save</button>

<!-- after -->
<button {@attach tooltip('Saved!')}>Save</button>
```

For reactive params that should update a visible tooltip in place, use the getter form `{@attach tooltip(() => options)}`. See [Getting started](getting-started.md) and the [API reference](api-reference.md). Staying on the legacy form keeps working on every Svelte 5 version, warnings included, so there is no rush to migrate if your app cannot move to Svelte 5.29 yet.

## TypeScript or build errors in my app

The package peer requirement is `svelte` `^5.0.0`. Attachment syntax in your own components additionally needs Svelte `^5.29.0`, because the `{@attach ...}` tag did not exist before that release. Consumers do not need a specific TypeScript version from this package. If your own toolchain complains, check your Svelte version first. Maintainers of this repository should read the TypeScript constraint in [Development](development.md) before changing dev dependencies here.
