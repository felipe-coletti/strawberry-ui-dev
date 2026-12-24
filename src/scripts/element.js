import { baseStyles } from '../styles/base.js'

// On the server there is no HTMLElement: the modules load, but nothing is registered
const Base = globalThis.HTMLElement ?? class {}

const toAttribute = name => name.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`)

// Base of every component. Subclasses declare:
// - props: camelCase name -> default value. Each one becomes a property reflected in a
//   kebab-case attribute, and its type (string, number or boolean) comes from the default.
//   A list declares the only accepted values: anything else reads as the first one
// - template and styles: content of the shadow root
// - _update(): syncs the shadow root with the props; runs on connection and on each change
export class SbElement extends Base {
	static props = {}
	static styles = []
	static template = '<slot></slot>'
	static delegatesFocus = false

	static get observedAttributes() {
		return [...Object.keys(this.props).map(toAttribute), 'aria-label', 'aria-description']
	}

	constructor() {
		super()

		const { template, styles, delegatesFocus } = this.constructor
		const shadow = this.attachShadow({ mode: 'open', delegatesFocus })

		shadow.adoptedStyleSheets = [baseStyles, ...styles]
		shadow.innerHTML = template

		this._internals = this.attachInternals()
		this._ready = false
	}

	connectedCallback() {
		this._upgradeProperties()
		this._ready = true
		this._update()
	}

	attributeChangedCallback(name, oldValue, newValue) {
		if (oldValue !== newValue && this._ready) this._update()
	}

	_update() {}

	// Ids don't cross the shadow root, so the name and the description given to the host are copied to
	// the inner element. The ones of the component itself, when it has them, come first
	_forwardAria(element, { label, description } = {}) {
		setOptionalAttribute(element, 'aria-label', label || this.getAttribute('aria-label'))
		setOptionalAttribute(element, 'aria-description', description || this.getAttribute('aria-description'))
	}

	_find(selector) {
		return this.shadowRoot.querySelector(selector)
	}

	// Inner control that receives the clicks, or null if there is none at the moment
	get _clickTarget() { return this._control }

	// Slotted content can still be clicked inside a disabled control
	_blockDisabledClicks() {
		this.addEventListener('click', event => {
			if (!this._clickTarget?.disabled) return

			event.preventDefault()
			event.stopImmediatePropagation()
		}, true)
	}

	// Clicks on the host itself, from host.click() or a <label for>, never reach the inner control
	_delegateClicks() {
		this.addEventListener('click', event => {
			if (!this._clickTarget || event.composedPath()[0] !== this) return

			event.preventDefault()
			event.stopImmediatePropagation()
			this._clickTarget.click()
		}, true)
	}

	// Changes the tag of an inner element, keeping its content and part
	_changeTag(element, tag) {
		if (element.localName === tag) return element

		const replacement = document.createElement(tag)

		setOptionalAttribute(replacement, 'part', element.getAttribute('part'))
		replacement.append(...element.childNodes)
		element.replaceWith(replacement)
		return replacement
	}

	// Properties set before the element was defined hide the accessors, so they are set again
	_upgradeProperties() {
		for (const name of Object.keys(this)) {
			if (!(name in this.constructor.prototype)) continue

			const value = this[name]
			delete this[name]
			this[name] = value
		}
	}
}

function createAccessor(name, defaultValue) {
	const attribute = toAttribute(name)

	if (typeof defaultValue === 'boolean') {
		return {
			get() { return this.hasAttribute(attribute) },
			set(value) { this.toggleAttribute(attribute, Boolean(value)) }
		}
	}

	const set = function (value) {
		if (value === null || value === undefined) this.removeAttribute(attribute)
		else this.setAttribute(attribute, value)
	}

	if (Array.isArray(defaultValue)) {
		return {
			get() {
				const value = this.getAttribute(attribute)
				return defaultValue.includes(value) ? value : defaultValue[0]
			},
			set
		}
	}

	return {
		get() {
			const value = this.getAttribute(attribute)

			if (typeof defaultValue !== 'number') return value ?? defaultValue

			const number = Number.parseFloat(value)
			return Number.isFinite(number) ? number : defaultValue
		},
		set
	}
}

// Creates the properties declared in `props` and registers the element.
// A tag that is already registered is left alone, so two copies of the library can share a page
export function define(tag, Component) {
	for (const [name, defaultValue] of Object.entries(Component.props)) {
		if (name in Component.prototype) continue

		Object.defineProperty(Component.prototype, name, {
			configurable: true,
			enumerable: true,
			...createAccessor(name, defaultValue)
		})
	}

	if (!globalThis.customElements || customElements.get(tag)) return

	customElements.define(tag, Component)
}

// Sets the attribute, or removes it when there is no value
export function setOptionalAttribute(element, name, value) {
	if (value === null || value === undefined || value === '') element.removeAttribute(name)
	else element.setAttribute(name, value)
}

// Whether something visible was put in the slot: the whitespace between tags doesn't count
export function hasContent(slot) {
	return slot.assignedNodes({ flatten: true })
		.some(node => node.nodeType !== Node.TEXT_NODE || node.textContent.trim() !== '')
}
