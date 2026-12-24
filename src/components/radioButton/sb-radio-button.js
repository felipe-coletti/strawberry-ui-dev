import { css } from '../../styles/base.js'
import { define } from '../../scripts/element.js'
import { CheckableElement, checkableStyles } from '../../scripts/checkable-element.js'

const styles = css(`
	input {
		appearance: none;
		background-color: transparent;
		border: var(--sb-border-width-thin) solid var(--sb-color-control);
		border-radius: var(--sb-radius-full);
		cursor: inherit;
		display: flex;
		flex-shrink: 0;
		height: var(--sb-size-xxxsmall);
		position: relative;
		transition: background-color 0.3s ease, border 0.3s ease;
		width: var(--sb-size-xxxsmall);
	}

	input:focus-visible {
		outline: 2px solid var(--sb-color-accent);
		outline-offset: 2px;
	}

	input:disabled {
		border-color: var(--sb-color-surface-disabled);
	}

	input:checked {
		border-color: var(--sb-color-accent);
	}

	input:checked::after {
		background-color: var(--sb-color-accent);
		border-radius: var(--sb-radius-full);
		content: '';
		height: 65%;
		left: 50%;
		position: absolute;
		top: 50%;
		transform: translate(-50%, -50%);
		width: 65%;
	}

	input:checked:disabled::after {
		background-color: var(--sb-color-surface-disabled);
	}
`)

const STEPS = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }

// Native radios only form a group within the same shadow root, and here each input has its own.
// So the group (same name, same form) is kept by hand: exclusivity, arrow keys, Tab and `required`
export class RadioButton extends CheckableElement {
	static styles = [checkableStyles, styles]
	static template = `
		<label class="label" part="label">
			<input type="radio" name="radio" part="box">
			<span class="text"></span>
			<slot></slot>
		</label>
	`

	constructor() {
		super()
		this._control.addEventListener('keydown', event => this._handleKeyDown(event))
	}

	get _group() {
		if (!this.name || !this.isConnected) return [this]

		return [...this.getRootNode().querySelectorAll(this.localName)]
			.filter(radio => radio._ready && radio.name === this.name && radio.form === this.form)
	}

	_handleCheckedChange() {
		if (this.checked) {
			for (const radio of this._group) {
				if (radio !== this) radio._control.checked = false
			}
		}

		this._syncForm()
	}

	_syncForm() {
		const group = this._group
		const current = group.find(radio => radio.checked) ?? group.find(radio => !radio._isDisabled)
		const required = group.some(radio => radio.required)

		for (const radio of group) {
			radio._control.tabIndex = radio === current ? 0 : -1
			radio._control.required = required
			radio._syncOwnForm(group)
		}

		if (!group.includes(this)) this._syncOwnForm([this])
	}

	_syncOwnForm(group) {
		super._syncForm()

		// The inner input doesn't know that another radio of the group is checked
		if (group.some(radio => radio.checked) && !this._control.validity.customError) {
			this._internals.setValidity({})
		}
	}

	_handleKeyDown(event) {
		const step = STEPS[event.key]
		if (!step) return

		event.preventDefault()

		const group = this._group.filter(radio => !radio._isDisabled)
		const next = group[(group.indexOf(this) + step + group.length) % group.length]

		if (next === this) return

		next.checked = true
		next.focus()
		next.dispatchEvent(new Event('input', { bubbles: true, composed: true }))
		next._emitChange()
	}
}

define('sb-radio-button', RadioButton)
