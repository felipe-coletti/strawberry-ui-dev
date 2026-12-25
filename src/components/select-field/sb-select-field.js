import '../field/sb-field.js'
import '../icon/sb-icon.js'
import { define, setOptionalAttribute } from '../../scripts/element.js'
import { FormElement } from '../../scripts/form-element.js'
import { selectFieldStyles } from './sb-select-field.styles.js'

// How long a pause ends the text being typed to find an option
const TYPING_PAUSE = 1000

const collator = new Intl.Collator(undefined, { sensitivity: 'base' })

// Whether the label starts with the text, whatever the case and the accents
const startsWith = (label, text) => collator.compare(label.slice(0, text.length), text) === 0

// The options come from the `options` property ([{ value, label, disabled, selected }]) or, without
// it, from <option> children. As in a native select, `selected` is only the initial state. The first item of the list is always the placeholder, with an empty value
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
		this._typed = ''
		this._typedAt = 0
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
			attributeFilter: ['value', 'label', 'disabled', 'selected'],
			characterData: true,
			childList: true,
			subtree: true
		})
	}

	disconnectedCallback() {
		super.disconnectedCallback()
		this._observer.disconnect()
	}

	get options() {
		return this._options ?? [...this.querySelectorAll('option')].map(option => ({
			value: option.value,
			label: option.label,
			disabled: option.matches(':disabled'),
			selected: option.defaultSelected
		}))
	}

	set options(options) {
		this._options = Array.isArray(options) ? options : null
		if (this._ready) this._update()
	}

	get value() { return this._isDirty ? this._value : this._initialValue }
	set value(value) {
		this._isDirty = true
		this._value = String(value ?? '')
		if (this._ready) this._update()
	}

	formStateRestoreCallback(state) {
		this.value = state
	}

	get _control() { return this._find('button') }

	get _items() { return [{ value: '', label: this.placeholder }, ...this.options] }

	// The `value` attribute wins over the selected option
	get _initialValue() {
		return this.getAttribute('value') ?? this.options.findLast(option => option.selected)?.value ?? ''
	}

	// A value that matches no option shows the placeholder
	get _selectedIndex() {
		const { value } = this
		return Math.max(this._items.findIndex(item => item.value === value), 0)
	}

	_reset() {
		this._isDirty = false
		this._update()
	}

	// As in a native select, a disabled option is not sent
	_formValue() {
		return this._items[this._selectedIndex].disabled ? null : this.value
	}

	// A button has no `required`, so the message comes from a native select
	_syncValidity() {
		const { validity, validationMessage } = this._control

		if (validity.customError) {
			this._internals.setValidity({ customError: true }, validationMessage, this._control)
		} else if (this.required && this.value === '') {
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
		this._typed = ''
		this._focusedIndex = this._selectedIndex
		this._control.setAttribute('aria-expanded', String(open))
		this._find('button sb-icon').name = open ? 'arrow-up' : 'arrow-down'
		this._updateFocused()
	}

	_select(index) {
		const { value, disabled } = this._items[index]
		const changed = value !== this.value

		if (disabled) return

		this._toggle(false)

		if (!changed) return

		this.value = value
		this.dispatchEvent(new Event('input', { bubbles: true, composed: true }))
		this._emitChange()
	}

	_handleKeyDown(event) {
		const isOpen = !this._list.hidden
		const enabled = [...this._items.keys()].filter(index => !this._items[index].disabled)
		const targets = {
			ArrowDown: enabled.find(index => index > this._focusedIndex),
			ArrowUp: enabled.findLast(index => index < this._focusedIndex),
			Home: enabled[0],
			End: enabled.at(-1)
		}

		if (this._isTyping(event)) {
			this._type(event)
		} else if (event.key === 'Escape' && isOpen) {
			this._toggle(false)
		} else if ((event.key === 'Enter' || event.key === ' ') && isOpen) {
			this._select(this._focusedIndex)
		} else if (event.key in targets && isOpen) {
			this._typed = ''
			this._focusedIndex = targets[event.key] ?? this._focusedIndex
			this._updateFocused()
		} else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
			this._toggle(true)
		} else {
			return
		}

		event.preventDefault()
	}

	// A space picks the option, unless it continues the text of one, as in "New York"
	_isTyping({ key, timeStamp, ctrlKey, metaKey, altKey, isComposing }) {
		if (timeStamp - this._typedAt > TYPING_PAUSE) this._typed = ''

		if (key.length !== 1 || ctrlKey || metaKey || altKey || isComposing) return false
		if (key !== ' ') return true

		return this._typed !== '' && this._items.some(({ label }) => startsWith(label, `${this._typed} `))
	}

	// Opens the list and moves to the next option that starts with what was typed.
	// Repeating a letter goes through the options that start with it
	_type({ key, timeStamp }) {
		this._toggle(true)
		this._typed += key
		this._typedAt = timeStamp

		const isRepeated = [...this._typed].every(letter => letter === key)
		const text = isRepeated ? key : this._typed
		const start = this._focusedIndex + (isRepeated ? 1 : 0)
		const indexes = [...this._items.keys()]
		const found = [...indexes.slice(start), ...indexes.slice(0, start)].find(index => {
			const { label, disabled } = this._items[index]
			return index > 0 && !disabled && startsWith(label, text)
		})

		if (found === undefined) return

		this._focusedIndex = found
		this._updateFocused()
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
			setOptionalAttribute(option, 'aria-disabled', item.disabled ? 'true' : null)
			return option
		}))

		this._control.disabled = this._isDisabled
		setOptionalAttribute(this._control, 'aria-required', this.required ? 'true' : null)

		// The text of the button is its value, never its name
		const name = this.label || this.getAttribute('aria-label') || this._outerLabel || this.placeholder
		this._forwardAria(this._control, { label: name, description: this.error ? this.errorMessage : this.helperText })
		setOptionalAttribute(this._list, 'aria-label', name)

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
