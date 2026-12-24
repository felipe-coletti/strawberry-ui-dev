import { FormElement } from './form-element.js'

// Base of the components around a text <input>.
// As in native inputs, the `value` attribute is only the initial value
export class TextInputElement extends FormElement {
	static get observedAttributes() {
		return [...super.observedAttributes, 'value']
	}

	constructor() {
		super()

		this._control.addEventListener('input', () => this._handleValueChange())
		this._control.addEventListener('change', () => this._emitChange())
		this._control.addEventListener('keydown', event => {
			if (event.key === 'Enter' && !event.isComposing) this._handleEnter()
		})
	}

	get value() { return this._control.value }
	set value(value) {
		this._control.value = value ?? ''
		this._handleValueChange()
	}

	attributeChangedCallback(name, oldValue, newValue) {
		if (name === 'value') this.value = newValue
		else super.attributeChangedCallback(name, oldValue, newValue)
	}

	formStateRestoreCallback(state) {
		this.value = state
	}

	_reset() { this.value = this.getAttribute('value') }

	_handleValueChange() { this._syncForm() }

	_handleEnter() { this._submitImplicitly() }
}
