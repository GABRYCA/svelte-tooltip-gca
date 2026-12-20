/**
 * svelte-tooltip-gca
 *
 * A modern, theme-aware tooltip attachment for Svelte 5.
 *
 * @example
 * ```svelte
 * <script>
 *   import { tooltip } from 'svelte-tooltip-gca';
 * </script>
 *
 * <button {@attach tooltip('Hello world')}>Hover me</button>
 * ```
 *
 * The legacy action form `use:tooltip={...}` keeps working on all Svelte 5
 * versions, but `use:` actions are deprecated in recent Svelte releases, so
 * the attachment form above is recommended. Attachment syntax requires
 * Svelte 5.29 or newer.
 */

export { tooltip } from './tooltip.svelte.js';
export { lightTheme, darkTheme, detectDarkMode, resolveTheme } from './themes.js';

export type {
	TooltipParams,
	TooltipParamsSource,
	TooltipAttachment,
	TooltipOptions,
	TooltipPlacement,
	TooltipTheme,
	TooltipThemeMode,
	TooltipOverflowBehavior,
	ResolvedTooltipOptions
} from './types.js';