import { css } from '../../styles/base.js'
import { define } from '../../scripts/element.js'
import { NavItemElement, navItemStyles } from '../../scripts/nav-item-element.js'

const styles = css(`
	a[aria-current] {
		border-bottom: var(--sb-border-width-medium) solid var(--sb-color-accent);
	}
`)

export class Tab extends NavItemElement {
	static styles = [navItemStyles, styles]
}

define('sb-tab', Tab)
