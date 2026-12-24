import { css } from '../../styles/base.js'
import { SbElement, define } from '../../scripts/element.js'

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
