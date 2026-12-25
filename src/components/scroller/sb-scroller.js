import '../icon/sb-icon.js'
import { css } from '../../styles/base.js'
import { SbElement, define, setOptionalAttribute } from '../../scripts/element.js'

const styles = css(`
	:host {
		display: block;
		min-width: 0;
	}

	/* The padding makes room for the outline of the focused items, and the margin takes it back */
	.items {
		--_outline: 4px;

		display: flex;
		gap: var(--sb-space-large);
		margin-block: calc(var(--_outline) * -1);
		margin-inline-start: calc(var(--_outline) * -1);
		overflow-x: auto;
		padding: var(--_outline);
		scroll-behavior: smooth;
		scroll-padding-inline: var(--_outline);
		scroll-snap-type: x mandatory;
		scrollbar-width: none;
	}

	::slotted(*) {
		flex-shrink: 0;
		scroll-snap-align: start;
	}

	/* Browsers let the keyboard focus a scrolling area that has nothing to focus inside */
	.items:focus-visible {
		border-radius: var(--sb-radius-small);
		outline: 2px solid var(--sb-color-accent);
	}

	/* Below the items, since over them the buttons would cover their content */
	.buttons {
		display: flex;
		gap: var(--sb-space-small);
		justify-content: flex-end;
		margin-top: var(--sb-space-small);
	}

	button {
		align-items: center;
		background-color: transparent;
		border: none;
		border-radius: var(--sb-radius-full);
		color: var(--sb-color-text-default);
		cursor: pointer;
		display: flex;
		font-size: var(--sb-font-size-medium);
		height: var(--sb-size-xsmall);
		justify-content: center;
		transition: background-color 0.3s;
		width: var(--sb-size-xsmall);
	}

	button:hover:not(:disabled) {
		background-color: var(--sb-color-surface-soft);
	}

	button:disabled {
		color: var(--sb-color-text-disabled);
		cursor: not-allowed;
		opacity: 0.5;
	}

	@media (prefers-reduced-motion: reduce) {
		.items {
			scroll-behavior: auto;
		}
	}
`)

// A line of items that scrolls sideways. The buttons only appear when the items don't fit
export class Scroller extends SbElement {
	static props = { previousLabel: 'Previous', nextLabel: 'Next' }
	static styles = [styles]
	static template = `
		<div class="items" part="items"><slot></slot></div>
		<div class="buttons" part="buttons" hidden>
			<button class="previous" type="button"><sb-icon name="arrow-left"></sb-icon></button>
			<button class="next" type="button"><sb-icon name="arrow-right"></sb-icon></button>
		</div>
	`

	constructor() {
		super()

		this._items = this._find('.items')
		this._previous = this._find('.previous')
		this._next = this._find('.next')
		this._slot = this._find('slot')

		this._previous.addEventListener('click', () => this._goBack())
		this._next.addEventListener('click', () => this._goForward())
		this._items.addEventListener('scroll', () => this._updateButtons())
		this._slot.addEventListener('slotchange', () => this._observeSizes())
	}

	connectedCallback() {
		super.connectedCallback()
		this._sizeObserver = new ResizeObserver(() => this._updateButtons())
		this._observeSizes()
	}

	disconnectedCallback() {
		this._sizeObserver.disconnect()
	}

	// An item can also grow by itself, such as when its image loads
	_observeSizes() {
		this._sizeObserver.disconnect()
		for (const element of [this._items, ...this._slot.assignedElements({ flatten: true })]) {
			this._sizeObserver.observe(element)
		}
	}

	// Where each item starts and ends, from the start of the visible area
	get _positions() {
		const { left } = this._items.getBoundingClientRect()
		const padding = Number.parseFloat(getComputedStyle(this._items).paddingLeft)

		return this._slot.assignedElements({ flatten: true }).map(element => {
			const rect = element.getBoundingClientRect()
			return { start: rect.left - left - padding, end: rect.right - left - padding }
		})
	}

	get _visibleWidth() {
		const { paddingLeft, paddingRight } = getComputedStyle(this._items)
		return this._items.clientWidth - Number.parseFloat(paddingLeft) - Number.parseFloat(paddingRight)
	}

	// The first item that is cut goes to the start, so none is skipped.
	// One that is already there is wider than the visible area, and is read in parts
	_goForward() {
		const width = this._visibleWidth
		const cut = this._positions.find(({ end }) => end > width + 1)

		this._scrollBy(cut && cut.start > 1 ? cut.start : width)
	}

	// The last item that is cut at the start goes to the end, with the ones that fit before it
	_goBack() {
		const width = this._visibleWidth
		const positions = this._positions
		const cut = positions.findLast(({ start }) => start < -1)
		const first = cut && positions.find(({ start }) => start >= cut.end - width - 1)

		this._scrollBy(first && first.start < -1 ? first.start : -width)
	}

	_scrollBy(left) {
		this._items.scrollBy({ left })
	}

	_updateButtons() {
		const { scrollLeft, scrollWidth, clientWidth } = this._items

		// With zoom the positions have decimals, so the end can be missed by a pixel
		const canGoBack = scrollLeft > 1
		const canGoForward = scrollLeft < scrollWidth - clientWidth - 1
		const focused = this.shadowRoot.activeElement

		this._previous.disabled = !canGoBack
		this._next.disabled = !canGoForward
		this._find('.buttons').hidden = !canGoBack && !canGoForward

		// A disabled button loses the focus, so the other one takes it
		if (focused === this._previous && !canGoBack) this._next.focus()
		if (focused === this._next && !canGoForward) this._previous.focus()
	}

	_update() {
		const label = this.getAttribute('aria-label')

		setOptionalAttribute(this._items, 'role', label ? 'group' : null)
		this._forwardAria(this._items)
		this._previous.setAttribute('aria-label', this.previousLabel)
		this._next.setAttribute('aria-label', this.nextLabel)
	}
}

define('sb-scroller', Scroller)
