import '../icon/sb-icon.js'
import { css } from '../../styles/base.js'
import { SbElement, define } from '../../scripts/element.js'

const styles = css(`
	:host {
		display: inline-block;
		flex-shrink: 0;
		vertical-align: middle;
	}

	.avatar {
		align-items: center;
		background-color: var(--sb-color-accent-soft);
		border-radius: var(--sb-radius-full);
		color: var(--sb-color-accent-hover);
		display: flex;
		font-size: var(--sb-font-size-medium);
		font-weight: var(--sb-font-weight-bold);
		height: var(--sb-size-small);
		justify-content: center;
		line-height: 1;
		overflow: hidden;
		user-select: none;
		width: var(--sb-size-small);
	}

	:host([size='small']) .avatar {
		font-size: var(--sb-font-size-xsmall);
		height: var(--sb-size-xsmall);
		width: var(--sb-size-xsmall);
	}

	:host([size='large']) .avatar {
		font-size: var(--sb-font-size-xlarge);
		height: var(--sb-size-medium);
		width: var(--sb-size-medium);
	}

	sb-icon {
		font-size: 1.5em;
	}

	img {
		display: block;
		height: 100%;
		object-fit: cover;
		width: 100%;
	}
`)

// The first letters of the first and of the last word
function getInitials(name) {
	const words = name.trim().split(/\s+/)
	const ends = words.length > 1 ? [words[0], words.at(-1)] : words

	// Spreading keeps together the characters that take two positions in the string
	return ends.map(word => [...word][0] ?? '').join('').toLocaleUpperCase()
}

// Shows the image, the initials while there is none, or an icon without a name
export class Avatar extends SbElement {
	static props = { name: '', src: null, size: ['medium', 'small', 'large'] }
	static styles = [styles]
	static template = `
		<span class="avatar" part="avatar">
			<img part="image" alt="" hidden>
			<span class="initials"></span>
			<sb-icon name="user"></sb-icon>
		</span>
	`

	constructor() {
		super()

		this._image = this._find('img')
		this._image.addEventListener('load', () => this._showImage(true))
		this._image.addEventListener('error', () => this._showImage(false))
	}

	_showImage(visible) {
		this._image.hidden = !visible
		this._find('.initials').hidden = visible || !this.name.trim()
		this._find('sb-icon').hidden = visible || Boolean(this.name.trim())
	}

	_update() {
		// Without a name there is nothing to announce
		this._internals.role = this.name || this.hasAttribute('aria-label') ? 'img' : null
		this._internals.ariaLabel = this.name || null
		this._find('.initials').textContent = getInitials(this.name)

		if ((this.src || null) === this._image.getAttribute('src')) return this._showImage(!this._image.hidden)

		this._showImage(false)
		if (this.src) this._image.setAttribute('src', this.src)
		else this._image.removeAttribute('src')
	}
}

define('sb-avatar', Avatar)
