import { css } from '../../styles/base.js'
import { SbElement, define } from '../../scripts/element.js'

const styles = css(`
	:host {
		background-color: transparent;
		border: var(--sb-border-width-thin) solid var(--sb-color-border);
		border-radius: var(--sb-radius-xlarge);
		display: block;
	}

	:host([full-width]) {
		width: 100%;
	}
`)

export class Card extends SbElement {
	static props = { fullWidth: false }
	static styles = [styles]
}

define('sb-card', Card)
