import '../icon/sb-icon.js'
import '../spinner/sb-spinner.js'
import { define, hasContent, setOptionalAttribute } from '../../scripts/element.js'
import { FormElement } from '../../scripts/form-element.js'
import { buttonStyles } from './sb-button.styles.js'

export class Button extends FormElement {
	static props = {
		variant: ['filled', 'outline', 'ghost'],
		tone: ['accent', 'neutral', 'positive', 'warning', 'negative'],
		size: ['medium', 'small', 'large'],
		type: ['submit', 'button', 'reset'],
		icon: '',
		iconPosition: ['start', 'end'],
		fullWidth: false,
		loading: false,
		loadingLabel: 'Loading',
		disabled: false,
		name: '',
		value: '',
		to: null,
		target: null,
		rel: null
	}
	static styles = [buttonStyles]
	static template = `
		<button part="button">
			<sb-spinner hidden></sb-spinner>
			<slot name="icon"><sb-icon hidden></sb-icon></slot>
			<slot></slot>
		</button>
	`

	constructor() {
		super()

		this._root = this._find('button')
		this._iconSlot = this._find('slot[name=icon]')
		this._labelSlot = this._find('slot:not([name])')

		this._blockDisabledClicks()
		this._delegateClicks()
		this.shadowRoot.addEventListener('click', event => this._handleClick(event))
		this.shadowRoot.addEventListener('slotchange', () => this._update())
	}

	get _control() { return this._root }

	// The value is only sent when this button submits the form
	_syncForm() {}

	_handleClick(event) {
		if (this.to !== null || !this.form || this.type === 'button') return

		// After every listener has run, so that preventDefault() works as in a native button
		setTimeout(() => {
			const form = this.form

			if (event.defaultPrevented || !form) return

			if (this.type === 'reset') {
				form.reset()
				return
			}

			this._internals.setFormValue(this.value)
			form.requestSubmit()
			this._internals.setFormValue(null)
		})
	}

	_update() {
		const isLink = this.to !== null
		const hasIcon = Boolean(this.icon) || this._iconSlot.assignedNodes().length > 0

		this._root = this._changeTag(this._root, isLink ? 'a' : 'button')
		this._root.className = ['button', this.variant, this.tone, this.size].join(' ')
		this._root.classList.toggle('icon-end', this.iconPosition === 'end')
		this._root.classList.toggle('only-icon', hasIcon && !hasContent(this._labelSlot))
		this._root.classList.toggle('loading', this.loading && !isLink)

		this._forwardAria(this._root)

		if (isLink) {
			this._root.setAttribute('href', this.to)
			setOptionalAttribute(this._root, 'target', this.target)
			setOptionalAttribute(this._root, 'rel', this.rel)
		} else {
			this._root.type = 'button'
			this._root.disabled = this._isDisabled || this.loading
		}

		const icon = this._find('sb-icon')
		icon.hidden = !this.icon
		icon.name = this.icon

		const spinner = this._find('sb-spinner')
		spinner.hidden = !this.loading || isLink
		spinner.setAttribute('aria-label', this.loadingLabel)
	}
}

define('sb-button', Button)
