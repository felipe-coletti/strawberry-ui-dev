import { css } from '../../styles/base.js'
import { SbElement, define } from '../../scripts/element.js'

const SIZES = ['medium', 'xsmall', 'small', 'large', 'xlarge', 'xxlarge', 'xxxlarge']

const styles = css(`
	:host {
		display: block;
	}

	.heading {
		color: var(--sb-color-text-default);
		font-weight: var(--sb-font-weight-extrabold);
	}

	${SIZES.map(size => `.heading.${size} { font-size: var(--sb-font-size-${size}); }`).join('\n')}
`)

export class Heading extends SbElement {
	static props = { as: ['h2', 'h1', 'h3', 'h4', 'h5', 'h6'], size: SIZES }
	static styles = [styles]
	static template = '<h2 part="heading"><slot></slot></h2>'

	constructor() {
		super()
		this._heading = this._find('h2')
	}

	_update() {
		this._heading = this._changeTag(this._heading, this.as)
		this._heading.className = `heading ${this.size}`
	}
}

define('sb-heading', Heading)
