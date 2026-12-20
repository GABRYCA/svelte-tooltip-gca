import { untrack } from 'svelte';
import { applyThemeVars, resolveTheme } from './themes.js';
import {
	aimArrow,
	anchorPositioningSupported,
	computePosition,
	derivePlacement
} from './position.js';
import { ensureStyles } from './styles.js';
import type {
	ResolvedTooltipOptions,
	TooltipAttachment,
	TooltipOptions,
	TooltipParams,
	TooltipParamsSource
} from './types.js';

interface TooltipActionReturn {
	update(newParams: TooltipParams | undefined): void;
	destroy(): void;
}

/* ------------------------------------------------------------------ */
/*  Defaults                                                           */
/* ------------------------------------------------------------------ */

const DEFAULTS: Omit<ResolvedTooltipOptions, 'content' | 'onShow' | 'onHide'> = {
	html: false,
	placement: 'top',
	theme: 'auto',
	offset: 8,
	delay: 120,
	hideDelay: 80,
	arrow: true,
	animation: true,
	animationDuration: 160,
	disabled: false,
	class: '',
	maxWidth: undefined,
	touchBehavior: 'tap',
	longPressDuration: 400,
	touchHideDelay: 3000,
	showOnFocus: true,
	overflowBehavior: 'shift'
};

function finiteOr(value: unknown, fallback: number): number {
	return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function resolveParams(params: TooltipParams | undefined | null): ResolvedTooltipOptions {
	if (params == null || params === '') return { ...DEFAULTS, content: '' };
	if (typeof params === 'string') return { ...DEFAULTS, content: params };
	if (typeof params !== 'object') return { ...DEFAULTS, content: '' };

	// Explicit `undefined` values must not clobber defaults: conditional props
	// (e.g. `delay: cond ? 200 : undefined`) are common in component APIs.
	const out: ResolvedTooltipOptions = { ...DEFAULTS, content: params.content ?? '' };
	const source = params as unknown as Record<string, unknown>;
	const target = out as unknown as Record<string, unknown>;
	for (const key of Object.keys(source)) {
		const value = source[key];
		if (value !== undefined) target[key] = value;
	}

	// Sanitize numeric timing/geometry options so NaN/Infinity/strings from
	// JS consumers cannot produce invalid CSS times or broken timers.
	out.content = typeof params.content === 'string' ? params.content : String(params.content ?? '');
	out.offset = finiteOr(params.offset, DEFAULTS.offset);
	out.delay = Math.max(0, finiteOr(params.delay, DEFAULTS.delay));
	out.hideDelay = Math.max(0, finiteOr(params.hideDelay, DEFAULTS.hideDelay));
	out.animationDuration = Math.max(0, finiteOr(params.animationDuration, DEFAULTS.animationDuration));
	out.longPressDuration = finiteOr(params.longPressDuration, DEFAULTS.longPressDuration);
	out.touchHideDelay = finiteOr(params.touchHideDelay, DEFAULTS.touchHideDelay);

	const placements = ['top', 'bottom', 'left', 'right'];
	if (!placements.includes(out.placement)) out.placement = 'top';
	if (out.overflowBehavior !== 'shift' && out.overflowBehavior !== 'flip') out.overflowBehavior = 'shift';
	if (out.touchBehavior !== 'tap' && out.touchBehavior !== 'longpress') out.touchBehavior = 'tap';
	if (out.theme == null) out.theme = 'auto';
	return out;
}

function isTouchPointer(type: string): boolean {
	return type === 'touch';
}

/** Lazy Popover API detection (SSR / Bun safe, no module-eval caching). */
function supportsPopover(): boolean {
	return (
		typeof HTMLElement !== 'undefined' &&
		typeof (HTMLElement.prototype as unknown as Record<string, unknown>).showPopover ===
			'function'
	);
}

let tooltipIdCounter = 0;

function nextTooltipId(): string {
	tooltipIdCounter += 1;
	// Always include the monotonic counter so ids stay unique within the page
	// even when the random part collides or crypto is unavailable.
	let suffix = '';
	try {
		if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
			suffix = crypto.randomUUID().slice(0, 8);
		}
	} catch {
		// ignore — counter alone is sufficient
	}
	if (!suffix) {
		suffix = Math.random().toString(36).slice(2, 6);
	}
	return `svelte-tooltip-gca-${Date.now().toString(36)}-${tooltipIdCounter.toString(36)}-${suffix}`;
}

function prefersReducedMotion(): boolean {
	return (
		typeof window !== 'undefined' &&
		typeof window.matchMedia === 'function' &&
		window.matchMedia('(prefers-reduced-motion: reduce)').matches
	);
}

function isPureTouchDevice(): boolean {
	if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
	try {
		return window.matchMedia('(hover: none) and (pointer: coarse)').matches;
	} catch {
		return false;
	}
}

/**
 * Extra edge distance tolerated between the panel and its target before the
 * panel counts as dislocated (which hands the instance over to the JS engine).
 */
const ANCHOR_GAP_SLACK = 24;

/* ------------------------------------------------------------------ */
/*  Action                                                             */
/* ------------------------------------------------------------------ */

function tooltipAction(node: HTMLElement, params: TooltipParams | undefined): TooltipActionReturn {
	// SSR / non-DOM runtimes (Bun tests, prerender): no-op action, still reactive-safe.
	if (typeof document === 'undefined' || typeof window === 'undefined') {
		return {
			update() {
				// noop on the server — actions only hydrate in the browser
			},
			destroy() {
				// noop
			}
		};
	}

	let options = $state(resolveParams(params));
	let destroyed = false;

	/* ---- imperative internals ---------------------------------------- */
	let tooltipEl: HTMLElement | null = null;
	let arrowEl: HTMLElement | null = null;
	let visible = false;
	let showTimer: ReturnType<typeof setTimeout> | null = null;
	let hideTimer: ReturnType<typeof setTimeout> | null = null;
	let touchHideTimer: ReturnType<typeof setTimeout> | null = null;
	let longPressTimer: ReturnType<typeof setTimeout> | null = null;
	let removeTimer: ReturnType<typeof setTimeout> | null = null;
	let isTouch = false;
	let touchOpened = false;
	let ignoreMouseUntil = 0;
	let tapHandledByPointer = false;
	let resizeObserver: ResizeObserver | null = null;
	let mediaQuery: MediaQueryList | null = null;
	let mutationObserver: MutationObserver | null = null;
	let rafId: number | null = null;
	let showRaf: number | null = null;
	let anchorResyncTimer: ReturnType<typeof setTimeout> | null = null;
	let longPressActive = false;
	let longPressStartX = 0;
	let longPressStartY = 0;
	let touchPointerId: number | null = null;
	// Hover/focus intent: the tooltip stays up while either is active.
	let hovered = false;
	let focused = false;
	// Last content actually written to the panel, to avoid resetting the
	// content DOM (losing state inside rich HTML) on unrelated updates.
	let lastContent: string | null = null;
	let lastHtml: boolean | null = null;
	let bodyObserved = false;

	/**
	 * Native CSS anchor positioning mode: when the browser supports the
	 * anchor-positioning module alongside the Popover API, the panel is glued
	 * to the target by the browser itself (`position-anchor` + `position-area`
	 * + `position-try-fallbacks`) and the JS position engine only computes the
	 * arrow offset. Scroll repositioning then costs zero JavaScript.
	 */
	const anchorMode = supportsPopover() && anchorPositioningSupported();
	/** Per-instance: anchor mode with an in-flow target (anchors cannot reach
	 * into an open popover from below the top layer). */
	let anchorActive = false;
	let anchorSyncRaf: number | null = null;

	$effect(() => {
		const opts = options;

		if (destroyed) return;

		if (opts.disabled || !opts.content) {
			clearTimers();
			hovered = false;
			focused = false;
			if (visible) hide(true);
			// A fade-out removal timer was just cleared above: if the panel is
			// mid-fade (already hidden), remove it now instead of stranding an
			// invisible popover element.
			else if (tooltipEl) removeTooltipNow();
			return;
		}

		if (visible && tooltipEl) {
			applyContentAndTheme();
			if (anchorActive) {
				// The position-area stylesheet rules key off data-placement; the
				// follow-up sync measurement corrects it to the side CSS chose.
				tooltipEl.setAttribute('data-placement', opts.placement);
				scheduleAnchorSync();
			} else {
				positionTooltip();
			}
		}
	});

	/* ---- timers ------------------------------------------------------ */

	function clearTimers() {
		if (showTimer) { clearTimeout(showTimer); showTimer = null; }
		if (hideTimer) { clearTimeout(hideTimer); hideTimer = null; }
		if (touchHideTimer) { clearTimeout(touchHideTimer); touchHideTimer = null; }
		if (longPressTimer) { clearTimeout(longPressTimer); longPressTimer = null; }
		if (removeTimer) { clearTimeout(removeTimer); removeTimer = null; }
		if (anchorResyncTimer) { clearTimeout(anchorResyncTimer); anchorResyncTimer = null; }
		if (showRaf !== null) { cancelAnimationFrame(showRaf); showRaf = null; }
	}

	/** Remove the panel immediately, without firing lifecycle callbacks. */
	function removeTooltipNow() {
		if (!tooltipEl) {
			visible = false;
			touchOpened = false;
			return;
		}
		visible = false;
		touchOpened = false;
		closePopover();
		destroyTooltipEl();
	}

	/** Keep the target's aria-describedby in sync with the panel's lifetime. */
	function syncDescribedBy(present: boolean) {
		if (!tooltipEl) return;
		const id = tooltipEl.id;
		const current = node.getAttribute('aria-describedby');
		const tokens = current ? current.split(/\s+/).filter((x) => x && x !== id) : [];
		if (present) tokens.push(id);
		if (tokens.length > 0) node.setAttribute('aria-describedby', tokens.join(' '));
		else node.removeAttribute('aria-describedby');
	}

	function observeBody() {
		if (bodyObserved || !mutationObserver || !document.body) return;
		try {
			mutationObserver.observe(document.body, {
				attributes: true,
				attributeFilter: ['class', 'data-theme', 'data-color-scheme', 'data-bs-theme', 'style']
			});
			bodyObserved = true;
		} catch { /* noop */ }
	}

	/* ---- DOM creation / destruction ---------------------------------- */

	function createTooltip() {
		if (tooltipEl || typeof document === 'undefined') return;

		ensureStyles();

		tooltipEl = document.createElement('div');
		tooltipEl.className = 'svelte-tooltip-gca';
		tooltipEl.setAttribute('role', 'tooltip');
		tooltipEl.setAttribute('data-show', 'false');
		tooltipEl.setAttribute('aria-hidden', 'true');
		tooltipEl.id = nextTooltipId();

		// Initial side hint (corrected by measurement afterwards).
		tooltipEl.setAttribute('data-placement', options.placement);
		tooltipEl.setAttribute('data-overflow', options.overflowBehavior);

		// Popover API → renders in the top-layer (above all stacking contexts)
		if (supportsPopover()) {
			tooltipEl.setAttribute('popover', 'manual');
		}

		if (options.arrow) {
			arrowEl = document.createElement('div');
			arrowEl.className = 'svelte-tooltip-gca__arrow';
			arrowEl.setAttribute('aria-hidden', 'true');
			tooltipEl.appendChild(arrowEl);
		}

		const contentEl = document.createElement('div');
		contentEl.className = 'svelte-tooltip-gca__content';
		tooltipEl.appendChild(contentEl);

		(document.body ?? document.documentElement).appendChild(tooltipEl);

		// Native anchoring claims the target's inline `anchor-name`. Never
		// clobber one the host element already carries (another tooltip, an
		// onboarding spotlight, ...): those targets keep the JS engine.
		// Negative offsets overlap the target, which anchor geometry reads as
		// degenerate, so they also stay on the JS engine.
		const userAnchorName = node.style.getPropertyValue('anchor-name');
		const negativeOffset = Number.isFinite(options.offset) && options.offset < 0;
		if (anchorMode && !userAnchorName && !negativeOffset && !node.closest(':popover-open')) {
			// Tie panel and target together natively. An element already running
			// inside an open popover cannot serve as a DOM anchor for an element
			// below it in the top layer — those targets keep the JS engine.
			anchorActive = true;
			tooltipEl.setAttribute('data-anchor', 'true');
			tooltipEl.style.setProperty('position-anchor', `--${tooltipEl.id}`);
			node.style.setProperty('anchor-name', `--${tooltipEl.id}`);
		}

		if (resizeObserver && tooltipEl) {
			try { resizeObserver.observe(tooltipEl); } catch { /* noop */ }
		}

		observeBody();
		syncDescribedBy(true);
		lastContent = null;
		lastHtml = null;

		applyContentAndTheme();
	}

	function destroyTooltipEl() {
		if (!tooltipEl) return;

		try { resizeObserver?.unobserve(tooltipEl); } catch { /* noop */ }

		const id = tooltipEl.id;

		// Detach the native anchor tie-up when it was set.
		if (node.style.getPropertyValue('anchor-name') === `--${id}`) {
			node.style.removeProperty('anchor-name');
		}

		syncDescribedBy(false);

		// Close the popover before removing from DOM
		if (supportsPopover() && tooltipEl.matches(':popover-open')) {
			try { tooltipEl.hidePopover(); } catch { /* noop */ }
		}

		tooltipEl.remove();
		tooltipEl = null;
		arrowEl = null;
		lastContent = null;
		lastHtml = null;
	}

	/* ---- popover show / hide helpers --------------------------------- */

	function openPopover() {
		if (!tooltipEl || !supportsPopover()) return;
		if (!tooltipEl.matches(':popover-open')) {
			try { tooltipEl.showPopover(); } catch { /* already open */ }
		}
	}

	function closePopover() {
		if (!tooltipEl || !supportsPopover()) return;
		if (tooltipEl.matches(':popover-open')) {
			try { tooltipEl.hidePopover(); } catch { /* already closed */ }
		}
	}

	/* ---- content / theme --------------------------------------------- */

	function applyContentAndTheme() {
		if (!tooltipEl) return;

		const contentEl =
			tooltipEl.querySelector<HTMLElement>('.svelte-tooltip-gca__content') ?? tooltipEl;

		// Only rewrite the content DOM when the content (or its mode) actually
		// changed. Theme/placement updates must not reset rich HTML content,
		// which would drop state such as media playback, inputs, or focus.
		if (options.content !== lastContent || options.html !== lastHtml) {
			if (options.html) {
				contentEl.innerHTML = options.content;
			} else {
				contentEl.textContent = options.content;
			}
			lastContent = options.content;
			lastHtml = options.html;
		}

		const theme = resolveTheme(options.theme);
		if (options.maxWidth !== undefined) {
			theme.maxWidth =
				typeof options.maxWidth === 'number' ? `${options.maxWidth}px` : options.maxWidth;
		}
		applyThemeVars(tooltipEl, theme);

		tooltipEl.setAttribute('data-overflow', options.overflowBehavior);

		if (anchorActive) {
			// The gap from the target is expressed as a margin next to the anchor
			// edge (position-area positioning), not as an inset offset.
			const offset = Number.isFinite(options.offset) ? options.offset : 8;
			tooltipEl.style.setProperty('--stt-offset', `${offset}px`);
		}

		tooltipEl.style.setProperty('--stt-duration', `${options.animationDuration}ms`);
		tooltipEl.setAttribute('data-animation', options.animation ? 'true' : 'false');

		tooltipEl.className = 'svelte-tooltip-gca';
		if (options.class) {
			for (const cls of options.class.split(/\s+/).filter(Boolean)) {
				tooltipEl.classList.add(cls);
			}
		}

		// Arrow presence
		if (options.arrow && !arrowEl) {
			arrowEl = document.createElement('div');
			arrowEl.className = 'svelte-tooltip-gca__arrow';
			arrowEl.setAttribute('aria-hidden', 'true');
			tooltipEl.insertBefore(arrowEl, tooltipEl.firstChild);
		} else if (!options.arrow && arrowEl) {
			arrowEl.remove();
			arrowEl = null;
		}
	}

	/* ---- positioning ------------------------------------------------- */

	/**
	 * CSS anchor-positioning mode: the browser owns the panel position
	 * (`position-area` + `position-try-fallbacks`). JS only measures the
	 * post-layout result once per frame to keep `data-placement` (arrow side +
	 * transform-origin) and the arrow offset pointing at the target.
	 */
	function syncAnchorPosition() {
		if (anchorSyncRaf !== null) {
			cancelAnimationFrame(anchorSyncRaf);
			anchorSyncRaf = null;
		}
		if (!anchorActive || !visible || !tooltipEl) return;

		const targetRect = node.getBoundingClientRect();
		const tipRect = tooltipEl.getBoundingClientRect();
		if (!tipRect.width || !tipRect.height) return;

		const measured = derivePlacement(targetRect, tipRect);
		const offset = Number.isFinite(options.offset) ? (options.offset as number) : 8;

		// Native fallbacks are discrete areas: if none fits, the browser
		// applies the last one anyway and the panel can hang off-screen with a
		// perfectly good anchor gap. The JS engine clamps into the viewport.
		const vw = window.visualViewport?.width ?? window.innerWidth;
		const vh = window.visualViewport?.height ?? window.innerHeight;
		const outOfViewport =
			tipRect.left < -1 || tipRect.top < -1 || tipRect.right > vw + 1 || tipRect.bottom > vh + 1;

		if (measured === null || measured.gap > offset + ANCHOR_GAP_SLACK || outOfViewport) {
			// Overlapping / degenerate / far-flung layout: the browser's anchor
			// positioning produced nothing usable here (e.g. a sticky or transformed
			// ancestor shrinks the position-area region below the panel size) — hand
			// this instance over to the JS engine.
			disableAnchorMode();
			positionTooltip();
			return;
		}

		if (tooltipEl.getAttribute('data-placement') !== measured.placement) {
			tooltipEl.setAttribute('data-placement', measured.placement);
		}
		applyArrowOffset(
			measured.placement,
			aimArrow(targetRect, tipRect, tipRect, measured.placement)
		);
	}

	/** Give up on native anchoring for this instance and restore JS positioning. */
	function disableAnchorMode() {
		if (!anchorActive) return;
		anchorActive = false;
		if (!tooltipEl) return;
		tooltipEl.removeAttribute('data-anchor');
		tooltipEl.style.removeProperty('position-anchor');
		const id = tooltipEl.id;
		if (node.style.getPropertyValue('anchor-name') === `--${id}`) {
			node.style.removeProperty('anchor-name');
		}
	}

	function scheduleAnchorSync() {
		if (anchorSyncRaf !== null) cancelAnimationFrame(anchorSyncRaf);
		anchorSyncRaf = requestAnimationFrame(syncAnchorPosition);
	}

	function positionTooltip() {
		if (!tooltipEl) return;
		if (!node.isConnected) return;
		if (anchorActive) {
			scheduleAnchorSync();
			return;
		}

		const targetRect = node.getBoundingClientRect();
		const tipWidth = tooltipEl.offsetWidth;
		const tipHeight = tooltipEl.offsetHeight;

		const tipRect = {
			width: tipWidth,
			height: tipHeight,
			top: 0, left: 0,
			bottom: tipHeight, right: tipWidth,
			x: 0, y: 0,
			toJSON: () => ({})
		} as DOMRect;

		const { top, left, placement, arrowOffset } = computePosition(
			targetRect,
			tipRect,
			options.placement,
			options.offset,
			options.overflowBehavior
		);

		const nextTop = `${Math.round(top)}px`;
		const nextLeft = `${Math.round(left)}px`;
		const prevPlacement = tooltipEl.getAttribute('data-placement');

		if (visible && prevPlacement && prevPlacement !== placement) {
			const prev = tooltipEl.style.transition;
			tooltipEl.style.transition = 'none';
			tooltipEl.style.top = nextTop;
			tooltipEl.style.left = nextLeft;
			tooltipEl.setAttribute('data-placement', placement);
			applyArrowOffset(placement, arrowOffset);
			void tooltipEl.offsetWidth;
			tooltipEl.style.transition = prev;
			return;
		}

		tooltipEl.style.top = nextTop;
		tooltipEl.style.left = nextLeft;
		tooltipEl.setAttribute('data-placement', placement);
		applyArrowOffset(placement, arrowOffset);
	}

	function applyArrowOffset(placement: string, arrowOffset: number) {
		if (!tooltipEl) return;
		if (arrowOffset < 0) {
			tooltipEl.style.removeProperty('--stt-arrow-x');
			tooltipEl.style.removeProperty('--stt-arrow-y');
			return;
		}
		const px = `${Math.round(arrowOffset)}px`;
		if (placement === 'top' || placement === 'bottom') {
			tooltipEl.style.setProperty('--stt-arrow-x', px);
			tooltipEl.style.removeProperty('--stt-arrow-y');
		} else {
			tooltipEl.style.setProperty('--stt-arrow-y', px);
			tooltipEl.style.removeProperty('--stt-arrow-x');
		}
	}

	/* ---- show / hide ------------------------------------------------- */

	function show(immediate = false) {
		if (options.disabled || !options.content) return;
		if (!node.isConnected) return;

		if (visible && tooltipEl) {
			clearTimers();
			applyContentAndTheme();
			positionTooltip();
			return;
		}

		clearTimers();

		const doShow = () => {
			createTooltip();
			if (!tooltipEl) return;

			applyContentAndTheme();
			// Re-assert the a11y link: the element may have been reused across
			// a hide (still fading) whose teardown already dropped it.
			syncDescribedBy(true);

			openPopover();
			positionTooltip();

			void tooltipEl.offsetWidth;

			tooltipEl.setAttribute('data-show', 'true');
			tooltipEl.setAttribute('aria-hidden', 'false');
			visible = true;
			try {
				options.onShow?.();
			} finally {
				showRaf = requestAnimationFrame(() => {
					showRaf = null;
					if (!visible) return;
					if (anchorActive) {
						syncAnchorPosition();
						// The enter scale transition shrinks the measured rect;
						// re-measure once it settles so the arrow aim is final.
						if (options.animation && options.animationDuration > 0) {
							anchorResyncTimer = setTimeout(() => {
								anchorResyncTimer = null;
								if (visible && anchorActive) syncAnchorPosition();
							}, options.animationDuration + 30);
						}
					} else {
						positionTooltip();
					}
				});
			}
		};

		if (immediate || options.delay <= 0) doShow();
		else showTimer = setTimeout(doShow, options.delay);
	}

	function hide(immediate = false) {
		clearTimers();

		const doHide = () => {
			if (!tooltipEl) {
				visible = false;
				touchOpened = false;
				return;
			}

			const wasVisible = visible;
			tooltipEl.setAttribute('data-show', 'false');
			tooltipEl.setAttribute('aria-hidden', 'true');
			visible = false;
			touchOpened = false;
			// The panel is hidden from this moment on: stop pointing
			// aria-describedby at an aria-hidden element during the fade.
			syncDescribedBy(false);

			const remove = () => {
				removeTimer = null;
				if (tooltipEl && tooltipEl.getAttribute('data-show') === 'false') {
					closePopover();
					destroyTooltipEl();
				}
			};

			// Fire onHide once per show-to-hide transition (never for a repeat
			// hide during the fade), and schedule removal even if the
			// callback throws.
			try {
				if (wasVisible) options.onHide?.();
			} finally {
				if (!options.animation || options.animationDuration <= 0 || immediate || prefersReducedMotion()) {
					remove();
				} else {
					removeTimer = setTimeout(remove, options.animationDuration + 20);
				}
			}
		};

		if (immediate || options.hideDelay <= 0) doHide();
		else hideTimer = setTimeout(doHide, options.hideDelay);
	}

	/* ---- touch helpers ----------------------------------------------- */

	function scheduleTouchHide() {
		if (options.touchHideDelay <= 0) return;
		if (touchHideTimer) clearTimeout(touchHideTimer);
		touchHideTimer = setTimeout(() => hide(true), options.touchHideDelay);
	}

	function markTouch() {
		isTouch = true;
		ignoreMouseUntil = Date.now() + 700;
	}

	function toggleTap() {
		if (options.disabled || !options.content) return;
		if (visible && touchOpened) { hide(true); return; }
		show(true);
		touchOpened = true;
		scheduleTouchHide();
	}

	/* ---- event handlers ---------------------------------------------- */

	function onPointerEnter(e: PointerEvent) {
		// Pen hover behaves like a mouse; only true touch skips hover.
		if (isTouchPointer(e.pointerType)) { markTouch(); return; }
		if (Date.now() < ignoreMouseUntil) return;
		hovered = true;
		if (touchOpened) return;
		isTouch = false;
		show();
	}

	function onPointerLeave(e: PointerEvent) {
		// Mirror enter: only true touch has no hover-leave semantics. Pen
		// hover must hide on leave exactly like the mouse.
		if (isTouchPointer(e.pointerType)) {
			cancelLongPress();
			return;
		}
		hovered = false;
		if (Date.now() < ignoreMouseUntil) return;
		if (touchOpened) return;
		// Still focused (e.g. tabbed to, then mouse moved away): stay open.
		if (focused) return;
		hide();
	}

	function onFocusIn(e: FocusEvent) {
		if (e.relatedTarget && node.contains(e.relatedTarget as Node)) return;
		focused = options.showOnFocus;
		if (!options.showOnFocus) return;
		// Suppress the synthetic focus that follows a touch, but don't latch
		// forever — keyboard focus must keep working afterwards.
		if (Date.now() < ignoreMouseUntil) return;
		if (touchOpened) return;
		show();
	}

	function onFocusOut(e: FocusEvent) {
		if (e.relatedTarget && node.contains(e.relatedTarget as Node)) return;
		focused = false;
		if (Date.now() < ignoreMouseUntil) return;
		if (touchOpened) return;
		// Still hovered (e.g. focused, then tabbed away with the mouse over
		// the target): stay open.
		if (hovered) return;
		hide();
	}

	function onPointerDown(e: PointerEvent) {
		if (!isTouchPointer(e.pointerType)) return;
		markTouch();
		tapHandledByPointer = false;
		// Track one touch pointer: a second finger must not orphan the first
		// finger's long-press timer, and release handling must ignore it.
		cancelLongPress();
		touchPointerId = e.pointerId;
		longPressStartX = e.clientX;
		longPressStartY = e.clientY;
		if (options.touchBehavior === 'longpress') {
			longPressActive = true;
			const duration =
				Number.isFinite(options.longPressDuration) && options.longPressDuration >= 0
					? options.longPressDuration
					: 400;
			longPressTimer = setTimeout(() => {
				longPressActive = false;
				tapHandledByPointer = true;
				show(true);
				touchOpened = true;
				scheduleTouchHide();
			}, duration);
		}
	}

	function onPointerMove(e: PointerEvent) {
		if (!isTouchPointer(e.pointerType)) return;
		if (touchPointerId !== null && e.pointerId !== touchPointerId) return;
		if (!longPressActive) return;
		const dx = Math.abs(e.clientX - longPressStartX);
		const dy = Math.abs(e.clientY - longPressStartY);
		if (dx + dy > 10) cancelLongPress();
	}

	function cancelLongPress() {
		longPressActive = false;
		if (longPressTimer) { clearTimeout(longPressTimer); longPressTimer = null; }
	}

	function onPointerUp(e: PointerEvent) {
		if (!isTouchPointer(e.pointerType)) return;
		if (touchPointerId !== null && e.pointerId !== touchPointerId) return;
		markTouch();
		const moved =
			Math.abs(e.clientX - longPressStartX) + Math.abs(e.clientY - longPressStartY) > 10;
		cancelLongPress();
		touchPointerId = null;
		if (options.touchBehavior === 'tap' && !moved) {
			// A release after sliding off was a scroll attempt, not a tap:
			// touch pointers have implicit capture, so pointerup still lands
			// here even when the finger left the element.
			tapHandledByPointer = true;
			toggleTap();
		}
	}

	function onPointerCancel(e: PointerEvent) {
		if (touchPointerId !== null && e.pointerId !== touchPointerId) return;
		cancelLongPress();
		touchPointerId = null;
		tapHandledByPointer = false;
	}

	function onClick(e: MouseEvent) {
		if (tapHandledByPointer) { tapHandledByPointer = false; return; }
		// Keyboard-activated clicks (Enter/Space) carry detail === 0;
		// focus handlers own those — don't toggle or dismiss here.
		if (e.detail === 0) return;
		if (Date.now() < ignoreMouseUntil) return;

		if (options.touchBehavior === 'tap' && (isTouch || isPureTouchDevice())) {
			toggleTap();
			return;
		}
		if (visible) hide(true);
	}

	function onContextMenu(e: Event) {
		// A long-press otherwise summons the OS context menu / text selection
		// alongside the tooltip on mobile.
		if (longPressActive || (touchOpened && visible)) e.preventDefault();
	}

	function onDocumentPointerDown(e: Event) {
		if (!visible || !touchOpened) return;
		const target = e.target as Node | null;
		if (target && (node.contains(target) || tooltipEl?.contains(target))) return;
		hide(true);
	}

	function onScrollOrResize(e: Event) {
		if (!visible) return;
		// Inner content scroll (overflow-y: auto) must not reposition.
		if (tooltipEl && e.target instanceof Node && tooltipEl.contains(e.target)) return;
		if (anchorActive) {
			// Scroll keeps the panel glued to the anchor natively; only viewport
			// resizes can change the layout enough to warrant re-measuring.
			if (e.type !== 'resize') return;
			scheduleAnchorSync();
			return;
		}
		if (rafId !== null) return;
		rafId = requestAnimationFrame(() => {
			rafId = null;
			if (visible) positionTooltip();
		});
	}

	function onKeyDown(e: KeyboardEvent) {
		if (e.key !== 'Escape') return;
		if (e.defaultPrevented) return;
		// Cancel a pending show too: without this, pressing Escape during the
		// show delay still pops the tooltip up right after.
		if (visible) hide(true);
		else if (showTimer) hide(true);
	}

	let themeRaf: number | null = null;

	function onThemeChange() {
		if (themeRaf !== null) return;
		themeRaf = requestAnimationFrame(() => {
			themeRaf = null;
			if (visible && tooltipEl) {
				applyContentAndTheme();
				positionTooltip();
			}
		});
	}

	/* ---- attach listeners -------------------------------------------- */

	node.addEventListener('pointerenter', onPointerEnter);
	node.addEventListener('pointerleave', onPointerLeave);
	node.addEventListener('pointerdown', onPointerDown);
	node.addEventListener('pointermove', onPointerMove);
	node.addEventListener('pointerup', onPointerUp);
	node.addEventListener('pointercancel', onPointerCancel);
	node.addEventListener('focusin', onFocusIn);
	node.addEventListener('focusout', onFocusOut);
	node.addEventListener('click', onClick);
	node.addEventListener('contextmenu', onContextMenu);

	document.addEventListener('pointerdown', onDocumentPointerDown, true);
	window.addEventListener('scroll', onScrollOrResize, true);
	window.addEventListener('resize', onScrollOrResize);
	window.addEventListener('keydown', onKeyDown);
	// Pinch-zoom, mobile keyboards, and dynamic toolbars resize the visual
	// viewport without firing window resize/scroll in every engine.
	if (window.visualViewport?.addEventListener) {
		window.visualViewport.addEventListener('resize', onScrollOrResize);
		window.visualViewport.addEventListener('scroll', onScrollOrResize);
	}

	if (typeof ResizeObserver !== 'undefined') {
		resizeObserver = new ResizeObserver(() => { if (visible) positionTooltip(); });
		resizeObserver.observe(node);
	}

	if (typeof window !== 'undefined' && window.matchMedia) {
		mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
		mediaQuery.addEventListener?.('change', onThemeChange);
	}

	if (typeof MutationObserver !== 'undefined' && typeof document !== 'undefined') {
		mutationObserver = new MutationObserver(onThemeChange);
		mutationObserver.observe(document.documentElement, {
			attributes: true,
			attributeFilter: ['class', 'data-theme', 'data-color-scheme', 'data-bs-theme', 'style']
		});
		// <body> may not exist yet for early mounts; observeBody() retries
		// when the panel is first created.
		observeBody();
	}

	/* ---- action contract --------------------------------------------- */

	return {
		update(newParams: TooltipParams | undefined) {
			options = resolveParams(newParams);
		},

		destroy() {
			destroyed = true;
			clearTimers();
			cancelLongPress();
			if (rafId !== null) { cancelAnimationFrame(rafId); rafId = null; }
			if (anchorSyncRaf !== null) { cancelAnimationFrame(anchorSyncRaf); anchorSyncRaf = null; }
			if (themeRaf !== null) { cancelAnimationFrame(themeRaf); themeRaf = null; }
			// Silent teardown: unmounting must not fire user callbacks
			// (onHide) that could touch already-destroyed component state.
			removeTooltipNow();

			node.removeEventListener('pointerenter', onPointerEnter);
			node.removeEventListener('pointerleave', onPointerLeave);
			node.removeEventListener('pointerdown', onPointerDown);
			node.removeEventListener('pointermove', onPointerMove);
			node.removeEventListener('pointerup', onPointerUp);
			node.removeEventListener('pointercancel', onPointerCancel);
			node.removeEventListener('focusin', onFocusIn);
			node.removeEventListener('focusout', onFocusOut);
			node.removeEventListener('click', onClick);
			node.removeEventListener('contextmenu', onContextMenu);

			document.removeEventListener('pointerdown', onDocumentPointerDown, true);
			window.removeEventListener('scroll', onScrollOrResize, true);
			window.removeEventListener('resize', onScrollOrResize);
			window.removeEventListener('keydown', onKeyDown);
			if (window.visualViewport?.removeEventListener) {
				window.visualViewport.removeEventListener('resize', onScrollOrResize);
				window.visualViewport.removeEventListener('scroll', onScrollOrResize);
			}

			resizeObserver?.disconnect();
			mutationObserver?.disconnect();
			mediaQuery?.removeEventListener?.('change', onThemeChange);
		}
	};
}

/** Distinguish a DOM node from params, a getter, or undefined. */
function isTooltipTarget(value: unknown): value is HTMLElement {
	if (value === null || typeof value !== 'object') return false;
	const candidate = value as { nodeType?: unknown; addEventListener?: unknown };
	if (candidate.nodeType !== 1) return false;
	return typeof candidate.addEventListener === 'function';
}

/**
 * Tooltip entry point with two forms.
 * Attachment form (recommended on Svelte 5.29 and later): `tooltip(params)` or
 * `tooltip(() => params)` returns an attachment. A getter keeps updates live
 * without recreating the tooltip. Action form: `tooltip(node, params)` returns
 * update and destroy handlers and is kept for backwards compatibility so
 * existing `use:tooltip` code keeps working unchanged.
 */
export function tooltip(params?: TooltipParamsSource): TooltipAttachment;
export function tooltip(node: HTMLElement, params?: TooltipParams | undefined): TooltipActionReturn;
export function tooltip(
	first?: TooltipParamsSource | HTMLElement,
	second?: TooltipParams | undefined
): TooltipAttachment | TooltipActionReturn {
	if (isTooltipTarget(first)) {
		return tooltipAction(first, second);
	}
	const source = first as TooltipParamsSource | undefined;
	return (node: HTMLElement) => {
		if (typeof source === 'function') {
			const getParams = source;
			const instance = tooltipAction(node, untrack(() => getParams()));
			let firstRun = true;
			$effect(() => {
				const nextParams = getParams();
				if (firstRun) {
					firstRun = false;
					return;
				}
				instance.update(nextParams);
			});
			return () => instance.destroy();
		}
		const instance = tooltipAction(node, source);
		return () => instance.destroy();
	};
}

export type { TooltipParams, TooltipOptions };