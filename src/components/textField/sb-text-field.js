import '../field/sb-field.js'
import { css } from '../../styles/base.js'
import { define, setOptionalAttribute } from '../../scripts/element.js'
import { FormElement } from '../../scripts/form-element.js'
import { TextInputElement } from '../../scripts/text-input-element.js'

const styles = css(`
	:host {
		display: block;
	}

	:host([full-width]), :host([full-width]) input {
		width: 100%;
	}

	input {
		background-color: transparent;
		border: var(--sb-border-width-thin) solid var(--sb-color-control);
		border-radius: var(--sb-radius-full);
		color: var(--sb-color-text-default);
		display: flex;
		font-size: var(--sb-font-size-small);
		outline-color: var(--sb-color-accent);
		padding-block: var(--sb-space-medium);
		padding-inline: var(--sb-space-xlarge);
	}

	input::placeholder {
		color: var(--sb-color-text-placeholder);
		opacity: 1;
	}

	:host([error]) input {
		border-color: var(--sb-color-negative);
	}

	input:disabled {
		border-color: var(--sb-color-surface-disabled);
		color: var(--sb-color-text-disabled);
		cursor: not-allowed;
		opacity: 0.5;
	}
`)

const FORWARDED = [
	'type', 'placeholder', 'autocomplete', 'inputmode', 'pattern', 'minlength', 'maxlength', 'min', 'max', 'step'
]

export class TextField extends TextInputElement {
	static props = {
		...FormElement.props,
		label: '',
		helperText: '',
		error: false,
		errorMessage: '',
		fullWidth: false,
		readonly: false,
		...Object.fromEntries(FORWARDED.map(name => [name, null])),
		type: 'text',
		placeholder: ''
	}
	static styles = [styles]
	static template = '<sb-field exportparts="label, helper, error"><input part="input"></sb-field>'

	_update() {
		const field = this._find('sb-field')

		for (const name of FORWARDED) setOptionalAttribute(this._control, name, this[name])

		this._control.disabled = this._isDisabled
		this._control.required = this.required
		this._control.readOnly = this.readonly

		this._forwardAria(this._control, {
			label: this.label || this.getAttribute('aria-label') || this._outerLabel,
			description: this.error ? this.errorMessage : this.helperText
		})

		field.label = this.label
		field.required = this.required
		field.helperText = this.helperText
		field.error = this.error
		field.errorMessage = this.errorMessage
		field.fullWidth = this.fullWidth

		this._syncForm()
	}
}

define('sb-text-field', TextField)
