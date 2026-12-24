import { css } from '../styles/base.js'
import { SbElement, setOptionalAttribute } from './element.js'

export const navItemStyles = css(`
	:host {
		display: flex;
	}

	a {
		color: var(--sb-color-text-muted);
		font-size: var(--sb-font-size-small);
		padding: var(--sb-space-large);
		text-decoration: none;
		transition: background-color 0.3s;
		width: 100%;
	}

	a:hover {
		background-color: var(--sb-color-surface-soft);
	}

	a[aria-current] {
		background-color: transparent;
		color: var(--sb-color-text-default);
		font-weight: var(--sb-font-weight-bold);
	}

	a:focus-visible {
		outline-offset: -2px;
	}
`)

// Base of tab and drawer item: a link in a list, which can be the current one
export class NavItemElement extends SbElement {
	static props = { to: null, selected: false }
	static delegatesFocus = true
	static template = '<a part="link"><slot></slot></a>'

	_update() {
		const link = this._find('a')

		this._internals.role = 'listitem'
		this._forwardAria(link)
		setOptionalAttribute(link, 'href', this.to)
		setOptionalAttribute(link, 'aria-current', this.selected ? 'page' : null)
	}
}
