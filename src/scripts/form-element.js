import { SbElement } from './element.js'

// Base of the components that take part in a <form>: value, validation, reset and <fieldset disabled>.
// The state lives in a native control inside the shadow root, returned by `_control`.
export class FormElement extends SbElement {
	static formAssociated = true
	static delegatesFocus = true
	static props = { name: '', disabled: false, required: false }

	get form() { return this._internals.form }
	get validity() { return this._internals.validity }
	get validationMessage() { return this._internals.validationMessage }
	get willValidate() { return this._internals.willValidate }

	checkValidity() { return this._internals.checkValidity() }
	reportValidity() { return this._internals.reportValidity() }

	setCustomValidity(message) {
		this._control.setCustomValidity(message)
		this._syncForm()
	}

	formDisabledCallback() {
		if (this._ready) this._update()
	}

	formResetCallback() {
		this._reset()
		this._syncForm()
	}

	get _control() { return this._find('input') }

	// Also true inside a <fieldset disabled>, unlike the `disabled` attribute
	get _isDisabled() { return this.matches(':disabled') }

	_reset() {}

	// What the form receives: a string, or null for nothing
	_formValue() { return this.value }

	_syncForm() {
		this._internals.setFormValue(this._formValue())
		this._syncValidity()
	}

	_syncValidity() {
		const { validity, validationMessage, willValidate } = this._control

		if (!willValidate || validity.valid) this._internals.setValidity({})
		else this._internals.setValidity(validity, validationMessage, this._control)
	}

	// What the browser does on Enter in a native text input
	_submitImplicitly() {
		if (!this.form) return

		const submitter = [...this.form.elements].find(element => element.type === 'submit')

		if (submitter) submitter.click()
		else this.form.requestSubmit()
	}

	// `change` is not composed: the native one stops at the shadow root
	_emitChange() {
		this.dispatchEvent(new Event('change', { bubbles: true }))
	}
}
