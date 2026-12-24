import { css } from '../../styles/base.js'
import { define } from '../../scripts/element.js'
import { DialogElement, dialogStyles } from '../../scripts/dialog-element.js'

const styles = css(`
	dialog {
		overflow-y: auto;
	}

	.backdrop {
		align-items: center;
		background-color: var(--sb-color-surface-backdrop);
		display: flex;
		flex-direction: column;
		justify-content: center;
		left: 0;
		min-height: 100%;
		padding: var(--sb-space-xxlarge);
		position: absolute;
		top: 0;
		width: 100%;
	}

	.modal {
		background-color: var(--sb-color-surface-default);
		border-radius: var(--sb-radius-xlarge);
		max-width: var(--sb-size-xlarge);
		position: relative;
		width: 100%;
	}
`)

export class Modal extends DialogElement {
	static styles = [dialogStyles, styles]
	static template = `
		<dialog>
			<div class="backdrop" part="backdrop">
				<div class="modal" part="modal"><slot></slot></div>
			</div>
		</dialog>
	`

	get _backdrop() { return this._find('.backdrop') }
}

define('sb-modal', Modal)
