import { css } from '../../core/styles.js'
import { define } from '../../core/element.js'
import { NavItemElement, navItemStyles } from '../../core/nav-item-element.js'

const styles = css(`
	a[aria-current] {
		border-left: var(--sb-border-width-medium) solid var(--sb-color-accent);
	}
`)

export class DrawerItem extends NavItemElement {
	static styles = [navItemStyles, styles]
}

define('sb-drawer-item', DrawerItem)
