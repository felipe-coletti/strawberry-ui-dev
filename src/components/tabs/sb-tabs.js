import { css } from '../../core/styles.js'
import { SbElement, define } from '../../core/element.js'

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
