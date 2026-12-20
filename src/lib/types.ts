/**
 * Preferred placement of the tooltip relative to the target element.
 * When space is insufficient, the tooltip automatically flips to the opposite side.
 */
export type TooltipPlacement = 'top' | 'bottom' | 'left' | 'right';

/**
 * How the tooltip behaves when it overflows the viewport.
 * - `'shift'`: stay on the preferred side when it fits on the primary axis,
 *   slide along the cross-axis, and re-aim the arrow at the target; only
 *   when the preferred side has no room does it move to the opposite side
 *   (default).
 * - `'flip'`: legacy strategy, try the opposite side, then perpendicular
 *   sides. Kept for backwards compatibility; prefer `'shift'`.
 */
export type TooltipOverflowBehavior = 'shift' | 'flip';

/**
 * Built-in theme modes.
 */
export type TooltipThemeMode = 'auto' | 'light' | 'dark';

/**
 * CSS variable values that define a tooltip theme.
 */
export interface TooltipTheme {
	background?: string;
	color?: string;
	border?: string;
	shadow?: string;
	borderRadius?: string;
	fontSize?: string;
	fontFamily?: string;
	fontWeight?: string;
	padding?: string;
	maxWidth?: string | number;
	arrowSize?: string | number;
	zIndex?: number | string;
}

/**
 * Full configuration object accepted by the `tooltip` attachment and the
 * legacy `use:tooltip` action.
 */
export interface TooltipOptions {
	content: string;
	html?: boolean;
	placement?: TooltipPlacement;
	theme?: TooltipThemeMode | TooltipTheme;
	offset?: number;
	delay?: number;
	hideDelay?: number;
	arrow?: boolean;
	animation?: boolean;
	animationDuration?: number;
	disabled?: boolean;
	class?: string;
	maxWidth?: number | string;
	touchBehavior?: 'tap' | 'longpress';
	longPressDuration?: number;
	touchHideDelay?: number;
	showOnFocus?: boolean;
	onShow?: () => void;
	onHide?: () => void;

	/**
	 * Viewport-overflow strategy.
	 *
	 * - `'shift'` **(default)**: the tooltip stays on its preferred side when
	 *   it fits on the primary axis and slides along the cross-axis so it
	 *   remains fully visible. The arrow re-aims at the target element even
	 *   when the panel is off-centre. Only when the preferred side has no
	 *   room at all does it move to the opposite side.
	 * - `'flip'`: legacy behaviour, the tooltip tries the opposite side, then
	 *   perpendicular sides. Useful in edge-cases where shifting would look odd
	 *   (e.g. very wide tooltips in narrow viewports).
	 *
	 * @default 'shift'
	 */
	overflowBehavior?: TooltipOverflowBehavior;
}

/**
 * Parameters accepted by `tooltip`: a plain text string, or a full options
 * object. The same value works with the attachment factory
 * (`{@attach tooltip(...)}`, Svelte 5.29 and newer) and with the legacy
 * action (`use:tooltip={...}`, all Svelte 5 versions).
 */
export type TooltipParams = string | TooltipOptions;

/**
 * Accepted input for the `tooltip` attachment factory: either a fixed
 * `TooltipParams` value, or a getter function that returns the current
 * params. The getter form is recommended for reactive params because updates
 * are applied in place (like the legacy action `update` call) instead of
 * recreating the tooltip instance on every change.
 */
export type TooltipParamsSource = TooltipParams | (() => TooltipParams | undefined);

/**
 * Attachment returned by the `tooltip` factory. Structurally identical to
 * `Attachment<HTMLElement>` from `svelte/attachments` (Svelte 5.29 and
 * newer), defined locally so this package's types also resolve against
 * earlier Svelte 5 versions that only have the legacy action form.
 */
export interface TooltipAttachment {
	(node: HTMLElement): void | (() => void);
}

/** Resolved options after defaults are applied. */
export interface ResolvedTooltipOptions {
	content: string;
	html: boolean;
	placement: TooltipPlacement;
	theme: TooltipThemeMode | TooltipTheme;
	offset: number;
	delay: number;
	hideDelay: number;
	arrow: boolean;
	animation: boolean;
	animationDuration: number;
	disabled: boolean;
	class: string;
	maxWidth: number | string | undefined;
	touchBehavior: 'tap' | 'longpress';
	longPressDuration: number;
	touchHideDelay: number;
	showOnFocus: boolean;
	overflowBehavior: TooltipOverflowBehavior;
	onShow?: () => void;
	onHide?: () => void;
}