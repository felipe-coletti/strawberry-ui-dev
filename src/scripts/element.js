import { baseStyles } from '../styles/base.js'

// On the server there is no HTMLElement: the modules load, but nothing is registered
const Base = globalThis.HTMLElement ?? class {}

const toAttribute = name => name.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`)

// Base of every component. Subclasses declare:
// - props: camelCase name -> default value. Each one becomes a property reflected in a
//   kebab-case attribute, and its type (string, number or boolean) comes from the default
// - template and styles: content of the shadow root
// - _update(): syncs the shadow root with the props; runs on connection and on each change
export class SbElement extends Base {
	static props = {}
	static styles = []
	static template = '<slot></slot>'
	static delegatesFocus = false

	static get observedAttributes() {
		return [...Object.keys(this.props).map(toAttribute), 'aria-label']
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

	_find(selector) {
		return this.shadowRoot.querySelector(selector)
	}

	// Sends clicks made on the host itself (host.click(), or a <label for>) to the inner control,
	// and swallows the ones that reach a disabled control
	_delegateClicks() {
		this.addEventListener('click', event => {
			const fromHost = event.composedPath()[0] === this

			if (!fromHost && !this._control.disabled) return

			event.preventDefault()
			event.stopImmediatePropagation()

			if (fromHost) this._control.click()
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

	return {
		get() {
			const value = this.getAttribute(attribute)

			if (typeof defaultValue !== 'number') return value ?? defaultValue

			const number = Number.parseFloat(value)
			return Number.isFinite(number) ? number : defaultValue
		},
		set(value) {
			if (value === null || value === undefined) this.removeAttribute(attribute)
			else this.setAttribute(attribute, value)
		}
	}
}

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

export function setOptionalAttribute(element, name, value) {
	if (value === null || value === undefined || value === '') element.removeAttribute(name)
	else element.setAttribute(name, value)
}

export function hasContent(slot) {
	return slot.assignedNodes({ flatten: true })
		.some(node => node.nodeType !== Node.TEXT_NODE || node.textContent.trim() !== '')
}
