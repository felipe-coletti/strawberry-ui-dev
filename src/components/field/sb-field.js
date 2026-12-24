import { css } from '../../styles/base.js'
import { SbElement, define } from '../../scripts/element.js'

const styles = css(`
	:host {
		display: block;
	}

	:host([full-width]) {
		width: 100%;
	}

	.container.decorated {
		display: flex;
		flex-direction: column;
		gap: var(--sb-space-xsmall);
	}

	.label {
		color: var(--sb-color-text-default);
		font-size: var(--sb-font-size-medium);
	}

	.required, .error {
		color: var(--sb-color-negative);
	}

	.helper {
		color: var(--sb-color-text-muted);
	}

	.helper, .error {
		font-size: var(--sb-font-size-small);
	}
`)

const CONTROLS = 'input, select, textarea, button'

// Labels and messages can't be linked by id from here to a control outside this shadow root,
// so the field writes them as aria attributes on the control it receives
export class Field extends SbElement {
	static props = {
		label: '',
		required: false,
		helperText: '',
		error: false,
		errorMessage: '',
		fullWidth: false
	}
	static styles = [styles]
	static template = `
		<div class="container" part="container">
			<label class="label" part="label"><span></span> <span class="required" aria-hidden="true">*</span></label>
			<slot></slot>
			<span class="helper" part="helper"></span>
			<span class="error" part="error" role="alert"></span>
		</div>
	`

	constructor() {
		super()

		this._applied = new Map()
		this._slot = this._find('slot')
		this._slot.addEventListener('slotchange', () => this._update())
		this._find('.label').addEventListener('click', () => this._field?.focus())
	}

	// The control can be the slotted element itself or be wrapped by it
	get _field() {
		const element = this._slot.assignedElements({ flatten: true })[0]
		return element?.querySelector(CONTROLS) ?? element
	}

	_update() {
		const label = this._find('.label')
		const helper = this._find('.helper')
		const error = this._find('.error')

		label.hidden = !this.label
		label.firstElementChild.textContent = this.label
		label.lastElementChild.hidden = !this.required

		helper.hidden = this.error || !this.helperText
		helper.textContent = this.helperText

		error.hidden = !this.error || !this.errorMessage
		error.textContent = error.hidden ? '' : this.errorMessage

		const decorated = !label.hidden || !helper.hidden || !error.hidden
		this._find('.container').classList.toggle('decorated', decorated)

		this._describe('aria-label', this.label)
		this._describe('aria-description', this.error ? this.errorMessage : this.helperText)
		this._describe('aria-invalid', this.error ? 'true' : '')
	}

	// Never overwrites an attribute that the page wrote itself
	_describe(name, value) {
		const field = this._field
		if (!field || field.getAttribute(name) === value) return

		if (field.hasAttribute(name) && this._applied.get(name) !== field) return

		if (value) {
			field.setAttribute(name, value)
			this._applied.set(name, field)
		} else {
			field.removeAttribute(name)
			this._applied.delete(name)
		}
	}
}

define('sb-field', Field)
