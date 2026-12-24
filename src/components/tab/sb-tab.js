import { css } from '../../core/styles.js'
import { define } from '../../core/element.js'
import { NavItemElement, navItemStyles } from '../../core/nav-item-element.js'

const styles = css(`
	a[aria-current] {
		border-bottom: var(--sb-border-width-medium) solid var(--sb-color-accent);
	}
`)

export class Tab extends NavItemElement {
	static styles = [navItemStyles, styles]
}

define('sb-tab', Tab)
