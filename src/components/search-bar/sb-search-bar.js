import '../icon/sb-icon.js'
import { css } from '../../styles/base.js'
import { define } from '../../scripts/element.js'
import { FormElement } from '../../scripts/form-element.js'
import { TextInputElement } from '../../scripts/text-input-element.js'

const styles = css(`
	:host {
		display: block;
	}

	:host([full-width]) {
		width: 100%;
	}

	.bar {
		align-items: center;
		border: var(--sb-border-width-thin) solid var(--sb-color-control);
		border-radius: var(--sb-radius-full);
		color: var(--sb-color-text-default);
		display: flex;
		gap: var(--sb-space-medium);
		justify-content: center;
		padding-left: var(--sb-space-medium);
	}

	.bar:focus-within {
		outline: auto;
		outline-color: var(--sb-color-accent);
	}

	.bar.filled {
		padding-inline: var(--sb-space-medium);
	}

	input {
		background-color: transparent;
		border: none;
		color: var(--sb-color-text-default);
		font-size: var(--sb-font-size-small);
		outline: none;
		padding-block: var(--sb-space-medium);
		padding-right: var(--sb-space-medium);
		width: 100%;
	}

	input::placeholder {
		color: var(--sb-color-text-placeholder);
		opacity: 1;
	}

	.filled input {
		padding-right: 0;
	}

	button {
		align-items: center;
		background-color: transparent;
		border: none;
		border-radius: 50%;
		color: var(--sb-color-text-default);
		cursor: pointer;
		display: flex;
		font-size: var(--sb-font-size-small);
		justify-content: center;
		padding: var(--sb-space-xsmall);
	}

	button:hover {
		background-color: var(--sb-color-surface-soft);
	}
`)

export class SearchBar extends TextInputElement {
	static props = { ...FormElement.props, placeholder: 'Search', clearLabel: 'Clear', fullWidth: false }
	static styles = [styles]
	static template = `
		<div class="bar" part="bar">
			<sb-icon name="search"></sb-icon>
			<input part="input" role="searchbox" enterkeyhint="search">
			<button part="clear" type="button" hidden><sb-icon name="x"></sb-icon></button>
		</div>
	`

	constructor() {
		super()
		this._find('button').addEventListener('click', () => this._clear())
	}

	_clear() {
		this.value = ''
		this.focus()
		this.dispatchEvent(new Event('input', { bubbles: true, composed: true }))
		this._emitChange()
	}

	// `search` can be cancelled to keep the form from being submitted
	_handleEnter() {
		if (this.dispatchEvent(new Event('search', { cancelable: true }))) this._submitImplicitly()
	}

	_handleValueChange() {
		this._find('.bar').classList.toggle('filled', this.value !== '')
		this._find('button').hidden = this.value === ''
		super._handleValueChange()
	}

	_update() {
		this._control.disabled = this._isDisabled
		this._control.required = this.required
		this._control.placeholder = this.placeholder
		this._forwardAria(this._control, { label: this.getAttribute('aria-label') || this._outerLabel || this.placeholder })
		this._find('button').setAttribute('aria-label', this.clearLabel)
		this._find('button').disabled = this._isDisabled
		this._syncForm()
	}
}

define('sb-search-bar', SearchBar)
