import { css } from '../../styles/base.js'
import { define } from '../../scripts/element.js'
import { DialogElement, dialogStyles } from '../../scripts/dialog-element.js'

const styles = css(`
	dialog[open] {
		background-color: var(--sb-color-surface-backdrop);
		display: flex;
	}

	/* The default placement, left, is the base of the others */
	.drawer {
		background-color: var(--sb-color-surface-default);
		height: 100%;
		left: 0;
		max-width: var(--sb-size-large);
		position: absolute;
		width: 100%;
	}

	.drawer.right {
		left: auto;
		right: 0;
	}

	.drawer:is(.top, .bottom) {
		max-height: var(--sb-size-large);
		max-width: none;
	}

	.drawer.top {
		top: 0;
	}

	.drawer.bottom {
		bottom: 0;
	}
`)

export class Drawer extends DialogElement {
	static props = { ...DialogElement.props, placement: ['left', 'top', 'right', 'bottom'] }
	static styles = [dialogStyles, styles]
	static template = `
		<dialog part="backdrop">
			<div class="drawer" part="drawer"><slot></slot></div>
		</dialog>
	`

	_update() {
		this._find('.drawer').className = `drawer ${this.placement}`
		super._update()
	}
}

define('sb-drawer', Drawer)
