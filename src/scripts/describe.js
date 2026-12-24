import { setOptionalAttribute } from './element.js'

const written = new WeakMap()

// Writes aria attributes on an element of the page, from { name: value }; an empty value removes
// the attribute. What the page wrote itself is never overwritten: only what came from here changes
export function describe(element, attributes) {
	const own = written.get(element) ?? {}

	for (const [name, value] of Object.entries(attributes)) {
		if (element.hasAttribute(name) && element.getAttribute(name) !== own[name]) continue

		setOptionalAttribute(element, name, value)
		own[name] = value
	}

	written.set(element, own)
}
