import '../icon/sb-icon.js'
import { css } from '../../styles/base.js'
import { SbElement, define } from '../../scripts/element.js'

const styles = css(`
	:host {
		display: block;
	}

	nav {
		align-items: center;
		display: flex;
		flex-wrap: wrap;
		gap: var(--sb-space-small);
	}

	button {
		align-items: center;
		aspect-ratio: 1 / 1;
		background-color: transparent;
		border: none;
		border-radius: var(--sb-radius-full);
		color: var(--sb-color-text-default);
		cursor: pointer;
		display: flex;
		font-size: var(--sb-font-size-small);
		justify-content: center;
		min-height: var(--sb-size-small);
		padding: var(--sb-space-medium);
		transition: background-color 0.3s;
	}

	button:hover:not(:disabled) {
		background-color: var(--sb-color-surface-soft);
	}

	button[aria-current], button[aria-current]:hover:not(:disabled) {
		background-color: var(--sb-color-accent);
		color: var(--sb-color-surface-default);
	}

	button:disabled {
		color: var(--sb-color-text-disabled);
		cursor: not-allowed;
		opacity: 0.5;
	}

	button[aria-current]:disabled {
		background-color: var(--sb-color-surface-disabled);
	}

	span {
		color: var(--sb-color-text-default);
		font-size: var(--sb-font-size-small);
	}
`)

export class Pagination extends SbElement {
	static props = {
		current: 1,
		total: 10,
		siblings: 1,
		boundaries: 5,
		disabled: false,
		previousLabel: 'Previous page',
		nextLabel: 'Next page'
	}
	static styles = [styles]
	static template = '<nav part="nav"></nav>'

	_goTo(page) {
		if (page === this.current) return

		this.current = page
		this.dispatchEvent(new Event('change', { bubbles: true }))
	}

	_isVisible(page) {
		const { current, total, siblings, boundaries } = this

		return page === 1
			|| page === total
			|| (page >= current - siblings && page <= current + siblings)
			|| (page <= boundaries && current <= boundaries - siblings)
			|| (page > total - boundaries && current > total - (boundaries - siblings))
	}

	_createButton(key, label, page) {
		const button = document.createElement('button')

		button.type = 'button'
		button.dataset.key = key
		button.disabled = this.disabled || page < 1 || page > this.total
		button.addEventListener('click', () => this._goTo(page))

		if (key === page) {
			button.textContent = page
			if (page === this.current) button.setAttribute('aria-current', 'page')
		} else {
			const icon = document.createElement('sb-icon')
			icon.name = key
			button.append(icon)
			button.setAttribute('aria-label', label)
		}

		return button
	}

	_update() {
		const nav = this._find('nav')
		const { current, total } = this
		const focusedKey = this.shadowRoot.activeElement?.dataset.key
		const items = [this._createButton('arrow-left', this.previousLabel, current - 1)]

		for (let page = 1; page <= total; page++) {
			if (this._isVisible(page)) {
				items.push(this._createButton(page, null, page))
			} else if (page === 2 || page === total - 1) {
				const ellipsis = document.createElement('span')
				ellipsis.textContent = '...'
				items.push(ellipsis)
			}
		}

		items.push(this._createButton('arrow-right', this.nextLabel, current + 1))

		nav.setAttribute('aria-label', this.getAttribute('aria-label') ?? 'Pagination')
		nav.replaceChildren(...items)

		// The buttons are recreated, so the focus goes back to the same one, or to the current page
		if (focusedKey) {
			const button = nav.querySelector(`[data-key="${focusedKey}"]:enabled`) ?? nav.querySelector('[aria-current]')
			button?.focus()
		}
	}
}

define('sb-pagination', Pagination)
