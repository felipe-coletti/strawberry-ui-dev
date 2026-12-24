import { css } from '../styles/base.js'
import { setOptionalAttribute } from './element.js'
import { FormElement } from './form-element.js'

export const checkableStyles = css(`
	:host {
		display: block;
	}

	.label {
		align-items: center;
		color: var(--sb-color-text-default);
		cursor: pointer;
		display: flex;
		font-size: var(--sb-font-size-small);
		gap: var(--sb-space-xsmall);
		position: relative;
	}

	.label.disabled {
		color: var(--sb-color-text-disabled);
		cursor: not-allowed;
		opacity: 0.5;
	}
`)

// The native input stays invisible over the drawn one: unlike with display: none,
// it can still receive focus and show the validation message in the right place.
// The <label> around it handles the pointer, so it doesn't take the hover away from what is below
export const hiddenInputStyles = css(`
	input {
		height: 100%;
		inset: 0;
		opacity: 0;
		pointer-events: none;
		position: absolute;
		width: 100%;
	}

	input:focus-visible + .box {
		outline: 2px solid var(--sb-color-accent);
		outline-offset: 2px;
	}
`)

// Base of checkbox, switch, radio button and filter chip.
// As in native inputs, the `checked` attribute is only the initial state
export class CheckableElement extends FormElement {
	static props = { ...FormElement.props, value: 'on', label: '' }

	static get observedAttributes() {
		return [...super.observedAttributes, 'checked']
	}

	constructor() {
		super()

		this._blockDisabledClicks()
		this._delegateClicks()
		this._control.addEventListener('change', () => {
			this._handleCheckedChange()
			this._emitChange()
		})
	}

	get checked() { return this._control.checked }
	set checked(checked) {
		this._control.checked = Boolean(checked)
		this._handleCheckedChange()
	}

	attributeChangedCallback(name, oldValue, newValue) {
		if (name === 'checked') this.checked = newValue !== null
		else super.attributeChangedCallback(name, oldValue, newValue)
	}

	formStateRestoreCallback(state) {
		this.checked = state === 'checked'
	}

	_reset() { this.checked = this.hasAttribute('checked') }

	_formValue() { return this.checked ? this.value : null }

	_syncForm() {
		this._internals.setFormValue(this._formValue(), this.checked ? 'checked' : 'unchecked')
		this._syncValidity()
	}

	_handleCheckedChange() { this._syncForm() }

	_update() {
		this._control.disabled = this._isDisabled
		this._control.required = this.required
		setOptionalAttribute(this._control, 'aria-label', this.getAttribute('aria-label'))
		this._find('.label').classList.toggle('disabled', this._isDisabled)
		this._find('.text').textContent = this.label
		this._syncForm()
	}
}
