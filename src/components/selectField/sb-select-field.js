import '../field/sb-field.js'
import '../icon/sb-icon.js'
import { define, setOptionalAttribute } from '../../scripts/element.js'
import { FormElement } from '../../scripts/form-element.js'
import { selectFieldStyles } from './sb-select-field.styles.js'

// The options come from the `options` property ([{ value, label }]) or, without it,
// from <option> children. The first item of the list is always the placeholder, with an empty value
export class SelectField extends FormElement {
	static props = {
		...FormElement.props,
		label: '',
		placeholder: '',
		size: ['medium', 'small', 'large'],
		helperText: '',
		error: false,
		errorMessage: '',
		fullWidth: false
	}
	static styles = [selectFieldStyles]
	static template = `
		<sb-field exportparts="label, helper, error">
			<div class="container" part="container">
				<button part="select" type="button" role="combobox" aria-haspopup="listbox" aria-controls="list" aria-expanded="false">
					<p class="selected"></p>
					<sb-icon name="arrow-down"></sb-icon>
				</button>
				<ul class="list" part="list" id="list" role="listbox" hidden></ul>
			</div>
		</sb-field>
	`

	static get observedAttributes() {
		return [...super.observedAttributes, 'value']
	}

	constructor() {
		super()

		this._value = ''
		this._options = null
		this._focusedIndex = 0
		this._list = this._find('.list')

		this._blockDisabledClicks()
		this._delegateClicks()
		this._control.addEventListener('click', () => this._toggle(this._list.hidden))
		this._control.addEventListener('keydown', event => this._handleKeyDown(event))
		this._control.addEventListener('blur', () => this._toggle(false))

		// Keeps the focus on the button, whose blur closes the list
		this._list.addEventListener('mousedown', event => event.preventDefault())
		this._list.addEventListener('click', event => {
			const option = event.target.closest('.option')
			if (option) this._select([...this._list.children].indexOf(option))
		})

		this._observer = new MutationObserver(() => this._update())
	}

	connectedCallback() {
		super.connectedCallback()
		this._observer.observe(this, {
			attributeFilter: ['value', 'label'],
			characterData: true,
			childList: true,
			subtree: true
		})
	}

	disconnectedCallback() {
		this._observer.disconnect()
	}

	get options() {
		return this._options ?? [...this.querySelectorAll('option')].map(({ value, label }) => ({ value, label }))
	}

	set options(options) {
		this._options = Array.isArray(options) ? options : null
		if (this._ready) this._update()
	}

	get value() { return this._value }
	set value(value) {
		this._value = String(value ?? '')
		if (this._ready) this._update()
	}

	attributeChangedCallback(name, oldValue, newValue) {
		if (name === 'value') this.value = newValue
		else super.attributeChangedCallback(name, oldValue, newValue)
	}

	formStateRestoreCallback(state) {
		this.value = state
	}

	get _control() { return this._find('button') }

	get _items() { return [{ value: '', label: this.placeholder }, ...this.options] }

	// A value that matches no option shows the placeholder
	get _selectedIndex() {
		return Math.max(this._items.findIndex(item => item.value === this._value), 0)
	}

	_reset() { this.value = this.getAttribute('value') }

	// A button has no `required`, so the message comes from a native select
	_syncValidity() {
		const { validity, validationMessage } = this._control

		if (validity.customError) {
			this._internals.setValidity({ customError: true }, validationMessage, this._control)
		} else if (this.required && this._value === '') {
			const select = document.createElement('select')
			select.required = true
			this._internals.setValidity({ valueMissing: true }, select.validationMessage || 'Select an item', this._control)
		} else {
			this._internals.setValidity({})
		}
	}

	_toggle(open) {
		if (open !== this._list.hidden) return

		this._list.hidden = !open
		this._focusedIndex = this._selectedIndex
		this._control.setAttribute('aria-expanded', String(open))
		this._find('button sb-icon').name = open ? 'arrow-up' : 'arrow-down'
		this._updateFocused()
	}

	_select(index) {
		const { value } = this._items[index]
		const changed = value !== this._value

		this._toggle(false)

		if (!changed) return

		this.value = value
		this.dispatchEvent(new Event('input', { bubbles: true, composed: true }))
		this._emitChange()
	}

	_handleKeyDown(event) {
		const last = this._items.length - 1
		const isOpen = !this._list.hidden
		const targets = {
			ArrowDown: Math.min(this._focusedIndex + 1, last),
			ArrowUp: Math.max(this._focusedIndex - 1, 0),
			Home: 0,
			End: last
		}

		if (event.key === 'Escape' && isOpen) {
			this._toggle(false)
		} else if ((event.key === 'Enter' || event.key === ' ') && isOpen) {
			this._select(this._focusedIndex)
		} else if (event.key in targets && isOpen) {
			this._focusedIndex = targets[event.key]
			this._updateFocused()
		} else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
			this._toggle(true)
		} else {
			return
		}

		event.preventDefault()
	}

	_updateFocused() {
		const options = [...this._list.children]

		options.forEach((option, index) => option.classList.toggle('focused', index === this._focusedIndex))

		if (this._list.hidden) {
			this._control.removeAttribute('aria-activedescendant')
		} else {
			this._control.setAttribute('aria-activedescendant', `option-${this._focusedIndex}`)
			options[this._focusedIndex]?.scrollIntoView({ block: 'nearest' })
		}
	}

	_update() {
		const items = this._items
		const selectedIndex = this._selectedIndex
		const selected = this._find('.selected')
		const field = this._find('sb-field')

		selected.textContent = items[selectedIndex].label
		selected.classList.toggle('placeholder', selectedIndex === 0)

		this._list.replaceChildren(...items.map((item, index) => {
			const option = document.createElement('li')

			option.className = 'option'
			option.id = `option-${index}`
			option.role = 'option'
			option.textContent = item.label
			option.setAttribute('aria-selected', String(index === selectedIndex))
			option.classList.toggle('placeholder', index === 0)
			return option
		}))

		this._control.disabled = this._isDisabled
		setOptionalAttribute(this._control, 'aria-required', this.required ? 'true' : null)

		// The text of the button is its value, never its name. With a label, the field writes the name
		const name = this.getAttribute('aria-label') || this.placeholder
		if (!this.label) setOptionalAttribute(this._control, 'aria-label', name)
		setOptionalAttribute(this._list, 'aria-label', this.label || name)

		field.label = this.label
		field.required = this.required
		field.helperText = this.helperText
		field.error = this.error
		field.errorMessage = this.errorMessage
		field.fullWidth = this.fullWidth

		if (this._isDisabled) this._toggle(false)

		this._updateFocused()
		this._syncForm()
	}
}

define('sb-select-field', SelectField)
