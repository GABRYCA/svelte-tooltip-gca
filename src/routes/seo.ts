/**
 * Centralized SEO, structured-data definitions.
 *
 */

export const siteUrl = 'https://gabryca.github.io/svelte-tooltip-gca/';
export const ogImageUrl = `${siteUrl}og-image.png`;

export const title = 'svelte-tooltip-gca: Tooltips for Svelte 5, docs and demo';

// Single source of truth: package.json (kept in sync by simply not copying).
import pkg from '../../package.json' with { type: 'json' };
export const version = pkg.version;

export const description =
	'Theme-aware tooltip attachment for Svelte 5: auto light and dark themes, touch support, Popover API, native anchor positioning, zero dependencies.';

export interface FaqItem {
	question: string;
	answer: string;
}

export const faqItems: FaqItem[] = [
	{
		question: 'What is svelte-tooltip-gca?',
		answer:
			'A tooltip library for Svelte 5 shipped as a single attachment factory, {@attach tooltip(...)}. The legacy use:tooltip action form also works for backwards compatibility. Zero runtime dependencies, automatic light and dark themes, touch support, and top layer rendering through the Popover API are built in.'
	},
	{
		question: 'How do I install svelte-tooltip-gca?',
		answer:
			"Run npm install svelte-tooltip-gca. Svelte 5 (^5.0.0) is the only peer dependency. The {@attach ...} syntax needs Svelte ^5.29.0 in your app, and the legacy use:tooltip form works on older Svelte 5 versions. It works in SvelteKit, Vite, and any Svelte 5 app."
	},
	{
		question: 'How do I add a tooltip to an element?',
		answer:
			"Import tooltip and attach it with {@attach tooltip(...)}. Pass a string ({@attach tooltip('Hello')}) for plain text, or an options object for placement, theme, delay, and more. For reactive params, pass a getter ({@attach tooltip(() => options)}) so a visible tooltip updates in place."
	},
	{
		question: 'Does it work on mobile and touch devices?',
		answer:
			"Yes. Tap toggles the tooltip by default. Long-press is optional with touchBehavior: 'longpress'. Tapping outside dismisses it, and it auto-hides after touchHideDelay (default 3000ms)."
	},
	{
		question: 'How do I theme the tooltip?',
		answer:
			"Use theme: 'auto' (default), 'light', or 'dark', or pass a custom TooltipTheme object. The built-in names describe the page: 'light' gives a dark panel for light pages."
	},
	{
		question: 'Is the tooltip accessible?',
		answer:
			'Yes. Tooltips use role="tooltip" and link to their target with aria-describedby while open. They open on keyboard focus, close with Escape, and respect prefers-reduced-motion.'
	},
	{
		question: 'How does it avoid being clipped by overflow?',
		answer:
			'Where supported, the Popover API renders tooltips in the top layer, clear of overflow: hidden containers and stacking conflicts. Older browsers get a fixed panel instead.'
	},
	{
		question: 'Does it use CSS anchor positioning?',
		answer:
			'Yes, where supported. The browser places the panel and tracks scroll natively. Older browsers fall back to the built-in JS engine. No setup is required.'
	},
	{
		question: 'Does svelte-tooltip-gca have any dependencies?',
		answer:
			'None at runtime. The only peer dependency is Svelte 5 (^5.0.0). Attachment syntax in your own components needs Svelte ^5.29.0 or newer.'
	}
];

export const webSiteSchema = JSON.stringify({
	'@context': 'https://schema.org',
	'@type': 'WebSite',
	name: 'svelte-tooltip-gca: Docs and demo',
	url: siteUrl,
	description,
	inLanguage: 'en'
});

export const softwareSchema = JSON.stringify({
	'@context': 'https://schema.org',
	'@type': 'SoftwareApplication',
	name: 'svelte-tooltip-gca',
	alternateName: 'svelte tooltip gca',
	description,
	applicationCategory: 'DeveloperApplication',
	operatingSystem: 'Any',
	url: siteUrl,
	installUrl: 'https://www.npmjs.com/package/svelte-tooltip-gca',
	downloadUrl: 'https://www.npmjs.com/package/svelte-tooltip-gca',
	softwareVersion: version,
	license: 'https://opensource.org/licenses/MIT',
	offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
	author: { '@type': 'Person', name: 'AnonymousGCA', url: 'https://anonymousgca.eu' },
	publisher: { '@type': 'Organization', name: 'GABRYCA', url: 'https://github.com/GABRYCA' },
	programmingLanguage: 'JavaScript',
	softwareRequirements: 'Svelte ^5.0.0',
	featureList:
		'Auto light/dark theme, mobile touch support, Popover API top-layer, CSS anchor positioning with JS engine fallback, keyboard accessible, zero dependencies'
});

export const faqSchema = JSON.stringify({
	'@context': 'https://schema.org',
	'@type': 'FAQPage',
	mainEntity: faqItems.map(({ question, answer }) => ({
		'@type': 'Question',
		name: question,
		acceptedAnswer: { '@type': 'Answer', text: answer }
	}))
});

/**
 * The three schema blocks joined as ready-to-inline <script type="application/ld+json"> tags.
 * Rendered via a single {@html} block in the layout <svelte:head>, which avoids Svelte's
 * hydration comment markers inside the JSON body.
 */
export const jsonLdBlocks = [webSiteSchema, softwareSchema, faqSchema]
	// Escape "<" so FAQ or description text can never break out of the script tag.
	.map((schema) => `<script type="application/ld+json">${schema.replace(/</g, '\\u003c')}</script>`)
	.join('\n');
