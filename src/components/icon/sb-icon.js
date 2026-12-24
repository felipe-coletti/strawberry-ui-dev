import { css } from '../../styles/base.js'
import { SbElement, define } from '../../scripts/element.js'
import { getIcon, onIconsChange } from '../../scripts/icons.js'

const styles = css(`
	:host {
		align-items: center;
		display: inline-flex;
		justify-content: center;
	}
`)

// Decorative by default; with `aria-label`, it is announced as an image
export class Icon extends SbElement {
	static props = { name: 'placeholder' }
	static styles = [styles]
	static template = ''

	connectedCallback() {
		super.connectedCallback()
		this._unsubscribe = onIconsChange(() => this._update())
	}

	disconnectedCallback() {
		this._unsubscribe()
	}

	_update() {
		const svg = getIcon(this.name)

		this._internals.role = this.hasAttribute('aria-label') ? 'img' : null

		if (svg === this._svg) return

		this._svg = svg
		this.shadowRoot.innerHTML = svg
	}
}

define('sb-icon', Icon)
