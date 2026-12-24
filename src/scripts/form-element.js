import { SbElement } from './element.js'

// Text of a label, without what is inside the field, such as the options of a select
function textAround(label, field) {
	const walker = document.createTreeWalker(label, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, node => {
		if (node === field || node.ariaHidden === 'true' || node.hidden) return NodeFilter.FILTER_REJECT
		return node.nodeType === Node.TEXT_NODE ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP
	})
	let text = ''

	while (walker.nextNode()) text += walker.currentNode.data

	return text.replace(/\s+/g, ' ').trim()
}

// Base of the components that take part in a <form>: value, validation, reset and <fieldset disabled>.
// The state lives in a native control inside the shadow root, returned by `_control`.
export class FormElement extends SbElement {
	static formAssociated = true
	static delegatesFocus = true
	static props = { name: '', disabled: false, required: false }

	constructor() {
		super()

		// As in native inputs, once the user or the page sets the state, the attribute with the
		// initial one is ignored until the form is reset
		this._isDirty = false

		this._outerLabel = ''
		this._labelObserver = new MutationObserver(() => this._syncOuterLabel())
		this.addEventListener('focusin', () => this._syncOuterLabel())
	}

	connectedCallback() {
		this._syncOuterLabel()
		super.connectedCallback()

		// The label can be added right after the field
		queueMicrotask(() => this._syncOuterLabel())
	}

	disconnectedCallback() {
		this._labelObserver.disconnect()
	}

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

	// The text of the <label> elements of the page, which don't name what is inside the shadow root.
	// Nothing tells when a label is linked to the field later, so it is also checked on focus
	_syncOuterLabel() {
		const labels = this.isConnected ? [...this._internals.labels] : []
		const text = labels.map(label => textAround(label, this)).join(' ').trim()

		this._labelObserver.disconnect()
		for (const label of labels) {
			this._labelObserver.observe(label, { characterData: true, childList: true, subtree: true })
		}

		if (text === this._outerLabel) return

		this._outerLabel = text
		if (this._ready) this._update()
	}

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
