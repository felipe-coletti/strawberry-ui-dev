import '../icon/sb-icon.js'
import { css } from '../../styles/base.js'
import { define, setOptionalAttribute } from '../../scripts/element.js'
import { CheckableElement, hiddenInputStyles } from '../../scripts/checkable-element.js'

const styles = css(`
	:host {
		display: inline-flex;
	}

	.wrapper {
		display: inline-flex;
		position: relative;
	}

	.chip {
		align-items: center;
		background-color: transparent;
		border: var(--sb-border-width-thin) solid var(--sb-color-border);
		border-radius: var(--sb-radius-full);
		color: var(--sb-color-text-default);
		display: inline-flex;
		font-size: var(--sb-font-size-small);
		gap: var(--sb-space-xsmall);
		padding-block: var(--sb-space-xsmall);
		padding-inline: var(--sb-space-small);
		text-decoration: none;
		transition: background-color 0.3s;
	}

	:is(.filter, .link) {
		cursor: pointer;
	}

	:is(.filter, .link):hover {
		background-color: var(--sb-color-surface-hover);
	}

	input:checked + .filter {
		background-color: var(--sb-color-accent);
		border: none;
		color: var(--sb-color-text-inverse);
	}

	input:checked + .filter:hover {
		background-color: var(--sb-color-accent-hover);
	}

	input:disabled + .filter {
		cursor: not-allowed;
		opacity: 0.5;
	}

	.delete {
		align-items: center;
		background-color: transparent;
		border: none;
		color: var(--sb-color-text-default);
		cursor: pointer;
		display: flex;
		font-size: var(--sb-font-size-small);
		justify-content: center;
	}
`)

export class Chip extends CheckableElement {
	static props = {
		...CheckableElement.props,
		type: 'default',
		icon: '',
		deletable: false,
		deleteLabel: 'Remove',
		href: null,
		target: null,
		rel: null
	}
	static styles = [hiddenInputStyles, styles]
	static template = `
		<label class="wrapper">
			<input type="checkbox">
			<span class="box chip" part="chip">
				<slot name="icon"><sb-icon hidden></sb-icon></slot>
				<span class="text"></span>
				<slot></slot>
				<button class="delete" part="delete" type="button"><sb-icon name="x"></sb-icon></button>
			</span>
		</label>
	`

	constructor() {
		super()

		this._wrapper = this._find('.wrapper')
		this._chip = this._find('.chip')
		this._delete = this._find('.delete')
		this._delete.addEventListener('click', () => this.dispatchEvent(new Event('delete')))
	}

	_delegateClicks() {
		// Only the filter has a control to click on
		this.addEventListener('click', event => {
			if (this.type !== 'filter' || event.composedPath()[0] !== this) return

			event.stopImmediatePropagation()
			this._control.click()
		}, true)
	}

	_formValue() { return this.type === 'filter' ? super._formValue() : null }

	_update() {
		const isFilter = this.type === 'filter'
		const isLink = this.type === 'link'
		const icon = this._find('slot sb-icon')

		this._control.hidden = !isFilter
		this._control.disabled = !isFilter || this._isDisabled
		this._control.required = isFilter && this.required
		setOptionalAttribute(this._control, 'aria-label', this.getAttribute('aria-label'))

		// A <label> around the delete button would click on it
		this._wrapper = this._changeTag(this._wrapper, isFilter ? 'label' : 'span')
		this._wrapper.className = 'wrapper'

		this._chip = this._changeTag(this._chip, isLink ? 'a' : 'span')
		this._chip.className = `box chip ${this.type}`
		setOptionalAttribute(this._chip, 'href', isLink ? this.href : null)
		setOptionalAttribute(this._chip, 'target', isLink ? this.target : null)
		setOptionalAttribute(this._chip, 'rel', isLink ? this.rel : null)

		const text = this._find('.text')
		text.textContent = this.label
		text.hidden = !this.label

		icon.hidden = !this.icon
		icon.name = this.icon

		this._delete.hidden = !this.deletable || isFilter || isLink
		this._delete.setAttribute('aria-label', this.deleteLabel)

		this._syncForm()
	}
}

define('sb-chip', Chip)
