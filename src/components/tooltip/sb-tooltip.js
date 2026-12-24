import { css } from '../../styles/base.js'
import { describe } from '../../scripts/describe.js'
import { SbElement, define } from '../../scripts/element.js'

const styles = css(`
	:host {
		display: inline-block;
		position: relative;
	}

	/* The default placement, bottom, is the base of the others */
	.tooltip {
		background-color: var(--sb-color-text-default);
		border-radius: var(--sb-radius-xsmall);
		color: var(--sb-color-surface-default);
		font-size: var(--sb-font-size-xsmall);
		left: 50%;
		margin-top: var(--sb-space-small);
		opacity: 0;
		padding: var(--sb-space-small);
		pointer-events: none;
		position: absolute;
		top: 100%;
		transform: translateX(-50%);
		transition: opacity 0.3s ease, visibility 0s linear 0.3s;
		visibility: hidden;
		white-space: nowrap;
		z-index: 10;
	}

	.tooltip.visible {
		opacity: 1;
		pointer-events: auto;
		visibility: visible;
	}

	/* Fills the gap up to the element, so that the pointer can cross it */
	.tooltip::before {
		content: '';
		inset: calc(-1 * var(--sb-space-small)) 0;
		position: absolute;
	}

	.tooltip:is(.left, .right)::before {
		inset: 0 calc(-1 * var(--sb-space-small));
	}

	.tooltip.top {
		bottom: 100%;
		margin-bottom: var(--sb-space-small);
		margin-top: 0;
		top: auto;
	}

	.tooltip:is(.left, .right) {
		margin-top: 0;
		top: 50%;
		transform: translateY(-50%);
	}

	.tooltip.right {
		left: 100%;
		margin-left: var(--sb-space-small);
	}

	.tooltip.left {
		left: auto;
		margin-right: var(--sb-space-small);
		right: 100%;
	}
`)

// The text also goes to the first element inside, as its description: linking them by id
// would not cross the shadow root
export class Tooltip extends SbElement {
	static props = { text: '', placement: ['bottom', 'top', 'right', 'left'] }
	static styles = [styles]
	static template = `
		<slot></slot>
		<div class="tooltip" part="tooltip" role="tooltip"></div>
	`

	constructor() {
		super()

		this._visible = false
		this._hovered = false
		this._focused = false
		this._handleKeyDown = event => this._dismiss(event)

		this._find('slot').addEventListener('slotchange', () => this._update())

		this.addEventListener('mouseenter', () => this._handleReach({ hovered: true }))
		this.addEventListener('mouseleave', () => this._handleReach({ hovered: false }))
		this.addEventListener('focusin', () => this._handleReach({ focused: true }))
		this.addEventListener('focusout', () => this._handleReach({ focused: false }))
	}

	disconnectedCallback() {
		this._handleReach({ hovered: false, focused: false })
	}

	// Stays while either the pointer or the focus is here
	_handleReach({ hovered = this._hovered, focused = this._focused }) {
		this._hovered = hovered
		this._focused = focused
		this._toggle(hovered || focused)
	}

	// Hides it without moving the pointer or the focus, until one of them comes back.
	// Preventing the default keeps the same Escape from also closing a modal around it
	_dismiss(event) {
		if (event.key !== 'Escape') return

		event.preventDefault()
		this._handleReach({ hovered: false, focused: false })
	}

	_toggle(visible) {
		if (visible === this._visible) return

		this._visible = visible

		// On the document, because with the pointer the focus can be anywhere
		if (visible) document.addEventListener('keydown', this._handleKeyDown, true)
		else document.removeEventListener('keydown', this._handleKeyDown, true)

		this._update()
		this.dispatchEvent(new Event(visible ? 'show' : 'hide'))
	}

	_update() {
		const tooltip = this._find('.tooltip')

		tooltip.className = `tooltip ${this.placement}`
		tooltip.classList.toggle('visible', this._visible)
		tooltip.textContent = this.text

		const [described] = this._find('slot').assignedElements({ flatten: true })
		if (described) describe(described, { 'aria-description': this.text })
	}
}

define('sb-tooltip', Tooltip)
