// Creates a stylesheet to be shared by shadow roots.
// Constructable stylesheets don't exist on the server; there, importing a component must not throw
export function css(text) {
	if (typeof CSSStyleSheet === 'undefined') return null

	const sheet = new CSSStyleSheet()
	sheet.replaceSync(text)
	return sheet
}

// Global CSS doesn't cross the shadow root, so every component adopts this reset.
// Page rules win over `:host`, so padding and margin always go on an inner element.
export const baseStyles = css(`
	*, *::before, *::after {
		box-sizing: border-box;
		font-family: var(--sb-font-family-base);
		margin: 0;
		padding: 0;
	}

	:host {
		box-sizing: border-box;
		font-family: var(--sb-font-family-base);
	}

	:host([hidden]), [hidden] {
		display: none !important;
	}

	:is(a, button):focus-visible {
		outline: 2px solid var(--sb-color-accent);
		outline-offset: 2px;
	}

	/* For the animations that show progress, which can't just stop when less motion is asked for */
	@keyframes pulse {
		from { opacity: 1; }
		to { opacity: 0.4; }
	}

	@media (prefers-reduced-motion: reduce) {
		*, *::before, *::after {
			transition: none !important;
		}
	}
`)
