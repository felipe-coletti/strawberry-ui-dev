import { css } from '../../styles/base.js'
import { define } from '../../scripts/element.js'
import { CheckableElement, checkableStyles, hiddenInputStyles } from '../../scripts/checkable-element.js'

const styles = css(`
	.box {
		background-color: transparent;
		border: var(--sb-border-width-thin) solid var(--sb-color-control);
		border-radius: var(--sb-radius-small);
		display: flex;
		flex-shrink: 0;
		height: var(--sb-size-xxxsmall);
		position: relative;
		transition: background-color 0.3s ease, border 0.3s ease;
		width: var(--sb-size-xxxsmall);
	}

	input:checked + .box {
		background-color: var(--sb-color-accent);
		border: none;
	}

	input:checked + .box::after {
		color: var(--sb-color-text-inverse);
		content: '✔';
		font-size: var(--sb-font-size-xsmall);
		left: 50%;
		position: absolute;
		top: 50%;
		transform: translate(-50%, -50%);
	}

	input:disabled + .box {
		border-color: var(--sb-color-surface-disabled);
	}

	input:checked:disabled + .box {
		background-color: var(--sb-color-surface-disabled);
	}
`)

export class Checkbox extends CheckableElement {
	static styles = [checkableStyles, hiddenInputStyles, styles]
	static template = `
		<label class="label" part="label">
			<input type="checkbox">
			<span class="box" part="box"></span>
			<span class="text"></span>
			<slot></slot>
		</label>
	`
}

define('sb-checkbox', Checkbox)
