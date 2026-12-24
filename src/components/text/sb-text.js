import { css } from '../../styles/base.js'
import { SbElement, define } from '../../scripts/element.js'

// Without a size, the text keeps the font size of its surroundings
const styles = css(`
	:host {
		display: block;
	}

	p {
		color: var(--sb-color-text-muted);
	}

	:host([size='small']) p {
		font-size: var(--sb-font-size-xsmall);
	}

	:host([size='medium']) p {
		font-size: var(--sb-font-size-small);
	}

	:host([size='large']) p {
		font-size: var(--sb-font-size-medium);
	}
`)

export class Text extends SbElement {
	static props = { size: null }
	static styles = [styles]
	static template = '<p part="text"><slot></slot></p>'
}

define('sb-text', Text)
