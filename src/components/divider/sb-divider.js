import { css } from '../../core/styles.js'
import { SbElement, define } from '../../core/element.js'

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
	static props = { orientation: 'horizontal' }
	static styles = [styles]
	static template = ''

	_update() {
		this._internals.role = 'separator'
		this._internals.ariaOrientation = this.orientation
	}
}

define('sb-divider', Divider)
