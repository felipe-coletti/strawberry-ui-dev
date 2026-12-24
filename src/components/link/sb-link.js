import { css } from '../../styles/base.js'
import { SbElement, define, setOptionalAttribute } from '../../scripts/element.js'

const styles = css(`
	a {
		color: var(--sb-color-accent);
		cursor: pointer;
		font-size: var(--sb-font-size-small);
		text-decoration: none;
	}

	a:hover {
		color: var(--sb-color-accent-hover);
		text-decoration: underline;
	}
`)

export class Link extends SbElement {
	static props = { to: null, target: null, rel: null }
	static delegatesFocus = true
	static styles = [styles]
	static template = '<a part="link"><slot></slot></a>'

	_update() {
		const link = this._find('a')

		setOptionalAttribute(link, 'href', this.to)
		setOptionalAttribute(link, 'target', this.target)
		setOptionalAttribute(link, 'rel', this.rel)
		setOptionalAttribute(link, 'aria-label', this.getAttribute('aria-label'))
	}
}

define('sb-link', Link)
