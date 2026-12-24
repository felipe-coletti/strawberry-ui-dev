import { css } from '../../styles/base.js'
import { SbElement, define } from '../../scripts/element.js'

const styles = css(`
	:host {
		border-top: var(--sb-border-width-thin) solid var(--sb-color-border);
		display: block;
		width: 100%;
	}

	:host([orientation='vertical']) {
		border-left: var(--sb-border-width-thin) solid var(--sb-color-border);
		border-top: none;
		height: 100%;
		width: auto;
	}
`)

export class Divider extends SbElement {
	static props = { orientation: ['horizontal', 'vertical'] }
	static styles = [styles]
	static template = ''

	_update() {
		this._internals.role = 'separator'
		this._internals.ariaOrientation = this.orientation
	}
}

define('sb-divider', Divider)
