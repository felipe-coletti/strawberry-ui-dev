import { css } from '../../styles/base.js'
import { define } from '../../scripts/element.js'
import { CheckableElement, checkableStyles, hiddenInputStyles } from '../../scripts/checkable-element.js'

const styles = css(`
	.box {
		aspect-ratio: 2 / 1;
		background-color: var(--sb-color-control);
		border-radius: var(--sb-radius-full);
		display: flex;
		flex-shrink: 0;
		height: var(--sb-size-xxsmall);
		position: relative;
		transition: background-color 0.3s ease;
	}

	.box::after {
		aspect-ratio: 1 / 1;
		background-color: var(--sb-color-surface-default);
		border-radius: var(--sb-radius-full);
		box-shadow: var(--sb-shadow-small);
		content: '';
		height: 85%;
		left: 5%;
		position: absolute;
		top: 50%;
		transform: translateY(-50%);
	}

	input:checked + .box {
		background-color: var(--sb-color-accent);
	}

	input:checked + .box::after {
		left: unset;
		right: 5%;
	}

	input:disabled + .box {
		background-color: var(--sb-color-surface-muted);
	}

	input:disabled + .box::after,
	input:checked:disabled + .box {
		background-color: var(--sb-color-surface-disabled);
	}
`)

export class Switch extends CheckableElement {
	static styles = [checkableStyles, hiddenInputStyles, styles]
	static template = `
		<label class="label" part="label">
			<input type="checkbox" role="switch">
			<span class="box" part="box"></span>
			<span class="text"></span>
			<slot></slot>
		</label>
	`
}

define('sb-switch', Switch)
