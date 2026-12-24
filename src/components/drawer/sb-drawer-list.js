import { css } from '../../core/styles.js'
import { SbElement, define } from '../../core/element.js'

const styles = css(`
	:host {
		display: block;
		max-height: 100%;
		overflow-y: auto;
	}
`)

export class DrawerList extends SbElement {
	static styles = [styles]

	_update() {
		this._internals.role = 'list'
	}
}

define('sb-drawer-list', DrawerList)
