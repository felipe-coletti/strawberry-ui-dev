import { css } from '../styles/base.js'
import { SbElement, setOptionalAttribute } from './element.js'

export const dialogStyles = css(`
	:host {
		display: contents;
	}

	dialog {
		background-color: transparent;
		border: none;
		color: inherit;
		height: 100%;
		inset: 0;
		max-height: none;
		max-width: none;
		outline: none;
		position: fixed;
		width: 100%;
	}

	dialog::backdrop {
		background-color: transparent;
	}
`)

// Base of modal and drawer. The native <dialog> brings the focus trap, the top layer and Escape.
// Clicking on `_backdrop` or pressing Escape closes it and dispatches `close`
export class DialogElement extends SbElement {
	static props = { open: false }

	constructor() {
		super()

		this._dialog = this._find('dialog')

		this._backdrop.addEventListener('click', event => {
			if (event.target === this._backdrop) this._dismiss()
		})

		// Not `cancel`: the browser may skip it, closing the dialog directly
		this._dialog.addEventListener('close', () => {
			if (this.open && this.isConnected && !this._dialog.open) this._dismiss()
		})
	}

	disconnectedCallback() {
		this._dialog.close()
	}

	show() { this.open = true }
	close() { this.open = false }

	get _backdrop() { return this._dialog }

	_dismiss() {
		this.close()
		this.dispatchEvent(new Event('close'))
	}

	_update() {
		setOptionalAttribute(this._dialog, 'aria-label', this.getAttribute('aria-label'))

		if (this.open && !this._dialog.open && this.isConnected) this._dialog.showModal()
		else if (!this.open && this._dialog.open) this._dialog.close()
	}
}
