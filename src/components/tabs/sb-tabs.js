import { css } from '../../styles/base.js'
import { SbElement, define } from '../../scripts/element.js'

const styles = css(`
	:host {
		display: flex;
	}
`)

export class Tabs extends SbElement {
	static styles = [styles]

	_update() {
		this._internals.role = 'list'
	}
}

define('sb-tabs', Tabs)
