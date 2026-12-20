---
title: Interaction behaviour
description: How hover, focus, tap, long press, Escape, clicks, delays, animation, reduced motion, and callbacks open and close tooltips.
---

This page describes what opens the tooltip, what closes it, and the timing behind each path. Options referenced here are defined in the [API reference](api-reference.md).

## Triggers by input type

| Input | Opens | Closes |
| --- | --- | --- |
| Mouse hover | After `delay` when the pointer enters the target | After `hideDelay` when the pointer leaves the target (unless keyboard focus is still on the target) |
| Pen hover | Behaves like mouse hover for opening | After `hideDelay` when the pen leaves the target, like mouse hover |
| Keyboard focus | After `delay` when the target receives focus, if `showOnFocus` is true | After `hideDelay` when focus leaves (unless the pointer still hovers the target) |
| Touch, tap mode | On pointer up, immediately, with no show delay | Second tap on the target, tap outside the target, or after `touchHideDelay` |
| Touch, long press mode | After holding for `longPressDuration` | Tap outside the target, or after `touchHideDelay` |
| Mouse click on a visible tooltip | No action | Hides immediately |

## Hover

Pointer entry schedules the tooltip after `delay` milliseconds. Pointer exit schedules a hide after `hideDelay` milliseconds. Moving back onto the target before the hide fires cancels the hide, which prevents flicker when crossing element edges.

The panel itself has `pointer-events: none`. You cannot move the pointer from the target onto the panel to keep it open, and the content cannot be clicked, selected, or scrolled by pointing at it. Design content as read-only text.

Pen pointers open the tooltip like a mouse. True touch pointers never open it through hover handlers.

## Focus

Focus uses `focusin` and `focusout` on the target element. Consequences:

* A button, link, or input wrapped with the tooltip opens its tooltip when focused by keyboard.
* A container target opens when any descendant receives focus, and stays open while focus moves between its descendants.
* `showOnFocus: false` turns this path off while hover and touch keep working.

Two guard rails stop focus and touch from fighting each other. A synthetic focus event that follows a touch is ignored for 700 milliseconds, and mouse hover is ignored during the same window. Focus works normally again after that window. Keyboard activated clicks (Enter or Space, reported with `detail` 0) are ignored by the click handler, so a focused tooltip is not toggled or dismissed by the same key press that activated the control.

## Touch

### Tap mode (default)

`touchBehavior: 'tap'` is the default. The first tap shows the tooltip immediately. A second tap on the same target hides it. A tap anywhere outside the target and the panel hides it. The tooltip also auto-hides after `touchHideDelay` milliseconds (default `3000`, and `0` disables the timer).

### Long press mode

`touchBehavior: 'longpress'` opens the tooltip after the finger stays down for `longPressDuration` milliseconds (default `400`). Movement cancels the pending open: once the touch point moves more than 10 pixels in total from its start, the timer is cancelled, so a scroll gesture does not summon a tooltip. Lifting the finger or a pointer cancellation before the threshold also cancels. While a long press is active or a touch opened tooltip is visible, the context menu is prevented, so the operating system text selection menu does not appear beside the tooltip.

```svelte
<button {@attach tooltip({ content: 'Tap to toggle', touchBehavior: 'tap', touchHideDelay: 4000 })}>
	Tap mode
</button>

<button {@attach tooltip({ content: 'Press and hold', touchBehavior: 'longpress', longPressDuration: 400 })}>
	Long press mode
</button>
```

Hybrid devices with both mouse and touch (touchscreen laptops) are handled specially. Click toggling in tap mode applies only to real touch input or to devices that report no hover capability with a coarse pointer, so ordinary mouse clicks keep their simple behaviour: a click dismisses a visible tooltip.

## Delays at a glance

| Option | Default | Meaning |
| --- | --- | --- |
| `delay` | `120` ms | Hover and focus show delay. Touch shows bypass it. |
| `hideDelay` | `80` ms | Hover and focus hide delay. Dismiss actions bypass it. |
| `touchHideDelay` | `3000` ms | Auto-hide timer after a touch opens the tooltip. `0` disables it. |
| `longPressDuration` | `400` ms | Hold time required in long press mode. |
| `animationDuration` | `160` ms | Enter and leave transition length when `animation` is true. |

## Dismissal paths

* `Escape` hides a visible tooltip immediately and cancels a pending show, from any trigger. The listener sits on `window` without capture; only an instance whose tooltip is visible, or whose show is still pending, reacts.
* A mouse click on the target hides a visible tooltip immediately. This helps when the tooltip would otherwise linger over a control the user just activated.
* Tap outside hides a touch opened tooltip immediately.
* `disabled: true` or empty `content` hides a visible tooltip immediately.
* Component destruction removes the panel and every listener.

## Animation and reduced motion

By default the panel fades and scales in from the side it sits on, and reverses on hide. `animation: false` removes the transition. `animationDuration` sets its length. When the user prefers reduced motion, the stylesheet disables transitions and the hide path removes the panel without waiting, regardless of the options.

## Callbacks

* `onShow` runs when the tooltip becomes visible, after the panel is shown.
* `onHide` runs when hiding begins. The leave animation may still be playing at that moment.

Use callbacks for lightweight side effects such as analytics beacons. Keep them synchronous and cheap, because they run on the interaction path.
