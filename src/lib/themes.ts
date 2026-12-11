import type { TooltipTheme, TooltipThemeMode } from './types.js';

/** Modern light theme (default when the page is light). */
export const lightTheme: Required<TooltipTheme> = Object.freeze({
	background: '#1f2937',
	color: '#f9fafb',
	border: 'transparent',
	shadow: '0 10px 25px -5px rgba(0, 0, 0, 0.25), 0 8px 10px -6px rgba(0, 0, 0, 0.15)',
	borderRadius: '8px',
	fontSize: '13px',
	fontFamily:
		'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
	fontWeight: '500',
	padding: '6px 10px',
	maxWidth: '260px',
	arrowSize: '6px',
	zIndex: 9999
});

/**
 * Modern dark theme for dark pages.
 * Slightly lighter panel so it lifts off dark backgrounds.
 */
export const darkTheme: Required<TooltipTheme> = Object.freeze({
	background: '#f3f4f6',
	color: '#111827',
	border: 'transparent',
	shadow: '0 10px 25px -5px rgba(0, 0, 0, 0.45), 0 8px 10px -6px rgba(0, 0, 0, 0.3)',
	borderRadius: '8px',
	fontSize: '13px',
	fontFamily:
		'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
	fontWeight: '500',
	padding: '6px 10px',
	maxWidth: '260px',
	arrowSize: '6px',
	zIndex: 9999
});

/**
 * Detect whether the current page is in dark mode.
 * Checks, in order:
 * 1. `data-theme` / `data-color-scheme` / `data-bs-theme` on `<html>` or `<body>`
 * 2. `.dark` / `.theme-dark` class on `<html>` or `<body>`
 * 3. `color-scheme` CSS property on the root
 * 4. `prefers-color-scheme: dark` media query
 */
/**
 * Decide dark/light from a value tokenised on non-alphanumerics. Exact token
 * matching avoids false positives from substring checks (`twilight` and
 * `highlight` are not light themes, `darkness` is not a dark theme). A value
 * naming both schemes (`dark-light`) decides nothing and falls through.
 */
function schemeFromTokens(value: string | null | undefined): boolean | null {
	if (!value) return null;
	const tokens = value.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
	const dark = tokens.includes('dark');
	const light = tokens.includes('light');
	if (dark && !light) return true;
	if (light && !dark) return false;
	return null;
}

function schemeFromClasses(el: Element | null | undefined): boolean | null {
	if (!el) return null;
	const dark = el.classList.contains('dark') || el.classList.contains('theme-dark');
	const light = el.classList.contains('light') || el.classList.contains('theme-light');
	if (dark && !light) return true;
	if (light && !dark) return false;
	return null;
}

export function detectDarkMode(): boolean {
	if (typeof document === 'undefined') return false;

	const root = document.documentElement;
	const body = document.body;

	// Attributes first, root element before body (each of the three
	// attributes in turn), then classes with the same per-element priority.
	const attrCandidates = [
		root.getAttribute('data-theme'),
		root.getAttribute('data-color-scheme'),
		root.getAttribute('data-bs-theme'),
		body?.getAttribute('data-theme'),
		body?.getAttribute('data-color-scheme'),
		body?.getAttribute('data-bs-theme')
	];

	for (const value of attrCandidates) {
		const scheme = schemeFromTokens(value);
		if (scheme !== null) return scheme;
	}

	for (const el of [root, body]) {
		const scheme = schemeFromClasses(el);
		if (scheme !== null) return scheme;
	}

	try {
		const scheme = getComputedStyle(root).colorScheme;
		if (scheme.includes('dark') && !scheme.includes('light')) return true;
		if (scheme.includes('light') && !scheme.includes('dark')) return false;
	} catch {
		// ignore
	}

	if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
		try {
			return window.matchMedia('(prefers-color-scheme: dark)').matches ?? false;
		} catch {
			return false;
		}
	}
	return false;
}

/**
 * Resolve a theme mode or partial custom theme into a complete theme object.
 *
 * Note: `lightTheme` is a dark panel designed for light pages (and vice
 * versa) so the tooltip contrasts its surroundings. Explicit `undefined`
 * values in a custom theme are ignored to preserve the base theme.
 */
export function resolveTheme(theme: TooltipThemeMode | TooltipTheme): Required<TooltipTheme> {
	if (theme === 'light') return { ...lightTheme };
	if (theme === 'dark') return { ...darkTheme };

	// Missing or unknown theme values (JS consumers, conditional props)
	// degrade to auto instead of throwing on Object.entries.
	if (theme == null || typeof theme !== 'object') {
		return detectDarkMode() ? { ...darkTheme } : { ...lightTheme };
	}

	const base = detectDarkMode() ? darkTheme : lightTheme;
	const overrides: TooltipTheme = {};
	for (const [key, value] of Object.entries(theme)) {
		if (value !== undefined) (overrides as Record<string, unknown>)[key] = value;
	}
	const merged = { ...base, ...overrides };
	if (typeof merged.arrowSize === 'number') merged.arrowSize = `${merged.arrowSize}px`;
	if (typeof merged.maxWidth === 'number') {
		merged.maxWidth = `${merged.maxWidth}px` as unknown as string;
	} else if (merged.maxWidth !== undefined) {
		merged.maxWidth = String(merged.maxWidth);
	}
	return merged;
}

/**
 * Apply a resolved theme as CSS custom properties on an element.
 */
export function applyThemeVars(el: HTMLElement, theme: Required<TooltipTheme>): void {
	const arrow =
		typeof theme.arrowSize === 'number' ? `${theme.arrowSize}px` : String(theme.arrowSize);

	el.style.setProperty('--stt-bg', theme.background);
	el.style.setProperty('--stt-color', theme.color);
	el.style.setProperty('--stt-border', theme.border);
	el.style.setProperty('--stt-shadow', theme.shadow);
	el.style.setProperty('--stt-radius', theme.borderRadius);
	el.style.setProperty('--stt-font-size', theme.fontSize);
	el.style.setProperty('--stt-font-family', theme.fontFamily);
	el.style.setProperty('--stt-font-weight', theme.fontWeight);
	el.style.setProperty('--stt-padding', theme.padding);
	el.style.setProperty(
		'--stt-max-width',
		typeof theme.maxWidth === 'number' ? `${theme.maxWidth}px` : String(theme.maxWidth)
	);
	el.style.setProperty('--stt-arrow-size', arrow);
	el.style.setProperty('--stt-z-index', String(theme.zIndex));
}
