import '../text/sb-text.js'
import { css } from '../../styles/base.js'
import { SbElement, define } from '../../scripts/element.js'

const styles = css(`
	:host {
		--_color: var(--sb-color-accent);

		display: block;
	}

	:host([tone='positive']) { --_color: var(--sb-color-positive); }
	:host([tone='warning']) { --_color: var(--sb-color-warning); }
	:host([tone='negative']) { --_color: var(--sb-color-negative); }

	.linear {
		align-items: center;
		display: flex;
		gap: var(--sb-space-xsmall);
	}

	.linear .track {
		background-color: var(--sb-color-surface-muted);
		border-radius: var(--sb-radius-full);
		height: 8px;
		max-width: var(--sb-size-large);
		overflow: hidden;
		width: 100%;
	}

	.linear .bar {
		background-color: var(--_color);
		border-radius: var(--sb-radius-full);
		display: block;
		height: 100%;
		transition: width 0.3s;
		width: var(--_value);
	}

	:host([full-width]) .track {
		border-radius: 0;
		max-width: none;
	}

	:host([full-width]) .bar {
		border-radius: 0;
	}

	.linear.indeterminate .bar {
		animation: slide 1s linear infinite;
	}

	.circular {
		align-items: center;
		aspect-ratio: 1 / 1;
		background: conic-gradient(var(--_color) var(--_value), var(--sb-color-surface-muted) 0deg);
		border-radius: 50%;
		display: flex;
		justify-content: center;
		position: relative;
		width: var(--sb-size-medium);
	}

	.circular::before {
		background-color: var(--sb-color-surface-default);
		border-radius: 50%;
		content: '';
		height: 85%;
		position: absolute;
		width: 85%;
	}

	.circular .track {
		display: none;
	}

	.circular .value {
		position: relative;
	}

	.circular.indeterminate {
		animation: spin 1s linear infinite;
	}

	@media (prefers-reduced-motion: reduce) {
		.linear.indeterminate .bar, .circular.indeterminate {
			animation: pulse 1s ease-in-out infinite alternate;
		}
	}

	@keyframes slide {
		from { transform: translateX(-50%); }
		to { transform: translateX(200%); }
	}

	@keyframes spin {
		from { transform: rotate(0deg); }
		to { transform: rotate(360deg); }
	}
`)

// As in the native <progress>, no value means indeterminate
export class Progress extends SbElement {
	static props = {
		variant: ['linear', 'circular'],
		tone: ['accent', 'positive', 'warning', 'negative'],
		value: null,
		showLabel: false,
		fullWidth: false
	}
	static styles = [styles]
	static template = `
		<div part="progress">
			<div class="track" part="track"><span class="bar" part="bar"></span></div>
			<sb-text class="value" part="value"></sb-text>
		</div>
	`

	get value() {
		const value = Number.parseFloat(this.getAttribute('value'))
		return Number.isFinite(value) ? Math.min(Math.max(value, 0), 100) : null
	}

	set value(value) {
		if (value === null || value === undefined) this.removeAttribute('value')
		else this.setAttribute('value', value)
	}

	_update() {
		const root = this._find('[part=progress]')
		const label = this._find('.value')
		const { value } = this
		const indeterminate = value === null

		root.className = this.variant
		root.classList.toggle('indeterminate', indeterminate)
		root.style.setProperty('--_value', `${value ?? 50}%`)

		label.textContent = `${value}%`
		label.hidden = !this.showLabel || indeterminate

		this._internals.role = 'progressbar'
		this._internals.ariaValueMin = '0'
		this._internals.ariaValueMax = '100'
		this._internals.ariaValueNow = indeterminate ? null : String(value)
	}
}

define('sb-progress', Progress)
