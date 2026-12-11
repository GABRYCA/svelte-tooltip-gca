/**
 * Preferred placement of the tooltip relative to the target element.
 * When space is insufficient, the tooltip automatically flips to the opposite side.
 */
export type TooltipPlacement = 'top' | 'bottom' | 'left' | 'right';

/**
 * How the tooltip behaves when it overflows the viewport.
 * - `'shift'` — stay on the preferred side when it fits on the primary axis,
 *   slide along the cross-axis, and re-aim the arrow at the target; only
 *   when the preferred side has no room does it move to the opposite side
 *   (default).
 * - `'flip'` — legacy strategy: try the opposite side, then perpendicular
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
 * Full configuration object accepted by `use:tooltip`.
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
	 * - `'shift'` **(default)** — the tooltip stays on its preferred side when
	 *   it fits on the primary axis and slides along the cross-axis so it
	 *   remains fully visible. The arrow re-aims at the target element even
	 *   when the panel is off-centre. Only when the preferred side has no
	 *   room at all does it move to the opposite side.
	 * - `'flip'` — legacy behaviour: the tooltip tries the opposite side, then
	 *   perpendicular sides. Useful in edge-cases where shifting would look odd
	 *   (e.g. very wide tooltips in narrow viewports).
	 *
	 * @default 'shift'
	 */
	overflowBehavior?: TooltipOverflowBehavior;
}

/**
 * Parameters accepted by the `tooltip` action.
 */
export type TooltipParams = string | TooltipOptions;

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