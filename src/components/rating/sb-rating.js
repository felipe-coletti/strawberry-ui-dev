import '../icon/sb-icon.js'
import { css } from '../../styles/base.js'
import { define, setOptionalAttribute } from '../../scripts/element.js'
import { FormElement } from '../../scripts/form-element.js'
import { hiddenInputStyles } from '../../scripts/checkable-element.js'

const MAX = 5

const styles = css(`
	:host {
		display: inline-block;
		vertical-align: middle;
	}

	.stars {
		display: flex;
		width: fit-content;
	}

	.star {
		padding-inline: calc(var(--sb-space-xsmall) / 2);
		position: relative;
	}

	/* Over the star: the whole one takes all of it, and the half, when there is one, the first part */
	label {
		cursor: pointer;
		inset: 0;
		position: absolute;
		z-index: 1;
	}

	.half {
		right: 50%;
		z-index: 2;
	}

	.star:has(input:focus-visible) .box {
		outline: 2px solid var(--sb-color-accent);
		outline-offset: 2px;
	}

	.box {
		border-radius: var(--sb-radius-xsmall);
		color: var(--sb-color-control);
		display: flex;
		font-size: var(--sb-size-xxsmall);
		position: relative;
	}

	/* The filled star is over the empty one, and its width is how much of it counts */
	.fill {
		color: var(--sb-color-rating);
		display: flex;
		inset: 0 auto 0 0;
		overflow: hidden;
		position: absolute;
		width: var(--_fill);
	}

	.fill sb-icon {
		flex-shrink: 0;
	}

	/* Yellow alone would disappear on a light background */
	.outline {
		color: var(--sb-color-rating-outline);
		margin-left: -1em;
	}

	/* The preview of what a click would choose */
	@media (hover: hover) {
		.stars:hover .fill {
			width: 0;
		}

		.stars .star:is(:hover, :has(~ .star:hover)) .fill {
			width: 100%;
		}

		.stars .star:has(.half:hover) .fill {
			width: 50%;
		}
	}

	/* What is around it, such as a link, still receives the clicks */
	.readonly {
		pointer-events: none;
	}

	.disabled {
		opacity: 0.5;
	}

	.disabled label {
		cursor: not-allowed;
	}

	.disabled .fill {
		color: var(--sb-color-control);
		width: var(--_fill) !important;
	}

	.disabled .outline {
		color: inherit;
	}
`)

const star = value => `
	<span class="star">
		<label class="half"><input type="radio" name="star" value="${value - 0.5}" aria-label="${value - 0.5}"></label>
		<label><input type="radio" name="star" value="${value}" aria-label="${value}"></label>
		<span class="box">
			<sb-icon name="star"></sb-icon>
			<span class="fill">
				<sb-icon name="star-filled"></sb-icon>
				<sb-icon class="outline" name="star"></sb-icon>
			</span>
		</span>
	</span>
`

// From 1 to 5 stars, or 0 for none. With `step` as 0.5, halves can also be chosen.
// With `readonly` it only shows the value, which can have any decimals.
// As in native inputs, the `value` attribute is only the initial value
export class Rating extends FormElement {
	static props = { ...FormElement.props, readonly: false, step: 1 }
	static styles = [hiddenInputStyles, styles]
	static template = `
		<div class="stars" part="stars">${Array.from({ length: MAX }, (_, index) => star(index + 1)).join('')}</div>
	`

	static get observedAttributes() {
		return [...super.observedAttributes, 'value']
	}

	constructor() {
		super()

		this._value = 0
		this._stars = this._find('.stars')
		this._inputs = [...this._stars.querySelectorAll('input')]
		this._blockDisabledClicks()

		// Choosing the current star again clears the rating, which native radio buttons don't do
		this._stars.addEventListener('click', event => {
			if (Number(event.target.value) === this.value) this._clear()
		})
		this._stars.addEventListener('keydown', event => {
			if (event.key === 'Delete' || event.key === 'Backspace') this._clear()
		})
		this._stars.addEventListener('input', event => this._choose(event.target.value))
		this._stars.addEventListener('change', () => this._emitChange())

		// From a <label> of the page
		this.addEventListener('click', event => {
			if (event.composedPath()[0] === this) this.focus()
		})
	}

	// Only whole stars or halves
	get step() { return Number(this.getAttribute('step')) === 0.5 ? 0.5 : 1 }
	set step(step) { setOptionalAttribute(this, 'step', step) }

	get value() { return this.readonly ? this._value : Math.round(this._value / this.step) * this.step }
	set value(value) { this._choose(value) }

	attributeChangedCallback(name, oldValue, newValue) {
		if (name !== 'value') super.attributeChangedCallback(name, oldValue, newValue)
		else if (!this._isDirty) this._setValue(newValue)
	}

	formStateRestoreCallback(state) {
		this.value = state
	}

	// By default it would go to the first star, and not to the chosen one
	focus(options) {
		const input = this._inputs.find(input => input.checked) ?? this._inputs.find(input => !input.disabled)
		input?.focus(options)
	}

	// The first whole star, since the halves are disabled without the step
	get _control() { return this._find('label:not(.half) input') }

	get _clickTarget() { return this._isDisabled ? this._control : null }

	_reset() {
		this._isDirty = false
		this._setValue(this.getAttribute('value'))
	}

	_choose(value) {
		this._isDirty = true
		this._setValue(value)
	}

	_clear() {
		if (this.required || !this.value) return

		this._choose(0)
		this.dispatchEvent(new Event('input', { bubbles: true, composed: true }))
		this._emitChange()
	}

	_setValue(value) {
		this._value = Math.min(Math.max(Number(value) || 0, 0), MAX)
		if (this._ready) this._update()
	}

	_formValue() { return this.value ? String(this.value) : null }

	_update() {
		const { value, readonly, required } = this
		const name = this.getAttribute('aria-label') || this._outerLabel || 'Rating'

		this._stars.classList.toggle('readonly', readonly)
		this._stars.classList.toggle('disabled', this._isDisabled)
		this._stars.setAttribute('role', readonly ? 'img' : 'radiogroup')
		this._forwardAria(this._stars)
		this._stars.setAttribute('aria-label', readonly ? `${name}: ${value} / ${MAX}` : name)

		for (const input of this._inputs) {
			const label = input.parentElement

			label.hidden = label.classList.contains('half') && this.step === 1
			input.checked = value === Number(input.value)
			input.disabled = readonly || this._isDisabled || label.hidden
			input.required = required
		}

		Array.from(this._stars.children).forEach((star, index) => {
			star.style.setProperty('--_fill', `${Math.min(Math.max(value - index, 0), 1) * 100}%`)
		})

		this._syncForm()
	}
}

define('sb-rating', Rating)
