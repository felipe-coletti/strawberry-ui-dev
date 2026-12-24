import { css } from '../../styles/base.js'
import { SbElement, define } from '../../scripts/element.js'

const styles = css(`
	:host {
		display: block;
		width: fit-content;
	}

	.spinner {
		--_color: var(--sb-spinner-color, var(--sb-color-accent));

		animation: spin 1s linear infinite;
		border: var(--sb-border-width-medium) solid var(--_color);
		border-bottom-color: transparent;
		border-radius: 50%;
		display: flex;
		height: var(--sb-size-xxsmall);
		width: var(--sb-size-xxsmall);
	}

	:host([size='small']) .spinner {
		height: var(--sb-size-xxxsmall);
		width: var(--sb-size-xxxsmall);
	}

	:host([size='large']) .spinner {
		height: var(--sb-size-xsmall);
		width: var(--sb-size-xsmall);
	}

	:host([size='xlarge']) .spinner {
		height: var(--sb-size-small);
		width: var(--sb-size-small);
	}

	@media (prefers-reduced-motion: reduce) {
		.spinner {
			animation: pulse 1s ease-in-out infinite alternate;
		}
	}

	@keyframes spin {
		from { transform: rotate(0deg); }
		to { transform: rotate(360deg); }
	}
`)

export class Spinner extends SbElement {
	static props = { size: ['medium', 'small', 'large', 'xlarge'], color: null }
	static styles = [styles]
	static template = '<span class="spinner" part="spinner"></span>'

	_update() {
		this._internals.role = 'progressbar'
		// Only the default: an aria-label on the host wins
		this._internals.ariaLabel = 'Loading'

		if (this.color) this._find('.spinner').style.setProperty('--sb-spinner-color', this.color)
		else this._find('.spinner').style.removeProperty('--sb-spinner-color')
	}
}

define('sb-spinner', Spinner)
