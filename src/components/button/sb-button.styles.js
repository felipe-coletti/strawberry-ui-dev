import { css } from '../../styles/base.js'

// Each tone only sets the private colors below; the variants decide where they go.
// The base rule holds the defaults: accent, filled and medium
export const buttonStyles = css(`
	:host {
		display: inline-flex;
	}

	:host([full-width]) {
		width: 100%;
	}

	.button {
		--_fill: var(--sb-color-accent);
		--_fill-hover: var(--sb-color-accent-hover);
		--_on-fill: var(--sb-color-surface-default);
		--_ink: var(--sb-color-accent);
		--_ink-hover: var(--_fill-hover);
		--_line: var(--sb-color-accent);
		--_soft: var(--sb-color-accent-soft);

		align-items: center;
		background-color: var(--_fill);
		border: none;
		border-radius: var(--sb-radius-full);
		color: var(--_on-fill);
		cursor: pointer;
		display: inline-flex;
		font-size: var(--sb-font-size-small);
		font-weight: var(--sb-font-weight-bold);
		gap: var(--sb-space-small);
		justify-content: center;
		padding-block: var(--sb-space-medium);
		padding-inline: var(--sb-space-xlarge);
		text-decoration: none;
		transition: background-color 0.3s;
		width: 100%;
	}

	.neutral {
		--_fill: var(--sb-color-surface-muted);
		--_fill-hover: var(--sb-color-surface-hover);
		--_on-fill: var(--sb-color-text-default);
		--_ink: var(--sb-color-text-default);
		--_ink-hover: var(--_ink);
		--_line: var(--sb-color-border);
		--_soft: var(--sb-color-surface-soft);
	}

	.positive {
		--_fill: var(--sb-color-positive);
		--_fill-hover: var(--sb-color-positive-hover);
		--_ink: var(--sb-color-positive);
		--_line: var(--sb-color-positive);
		--_soft: var(--sb-color-positive-soft);
	}

	.warning {
		--_fill: var(--sb-color-warning);
		--_fill-hover: var(--sb-color-warning-hover);
		--_ink: var(--sb-color-warning);
		--_line: var(--sb-color-warning);
		--_soft: var(--sb-color-warning-soft);
	}

	.negative {
		--_fill: var(--sb-color-negative);
		--_fill-hover: var(--sb-color-negative-hover);
		--_ink: var(--sb-color-negative);
		--_line: var(--sb-color-negative);
		--_soft: var(--sb-color-negative-soft);
	}

	.button:hover:not(:disabled) {
		background-color: var(--_fill-hover);
	}

	.button:disabled {
		background-color: var(--sb-color-surface-disabled);
		color: var(--sb-color-text-disabled);
		cursor: not-allowed;
		opacity: 0.5;
	}

	.outline, .ghost {
		background-color: transparent;
		color: var(--_ink);
	}

	.outline {
		border: var(--sb-border-width-thin) solid var(--_line);
	}

	:is(.outline, .ghost):hover:not(:disabled) {
		background-color: var(--_soft);
		color: var(--_ink-hover);
	}

	:is(.outline, .ghost):disabled {
		background-color: transparent;
	}

	.outline:disabled {
		border-color: var(--sb-color-surface-disabled);
	}

	.small {
		font-size: var(--sb-font-size-xsmall);
		padding-block: var(--sb-space-small);
		padding-inline: var(--sb-space-large);
	}

	.large {
		font-size: var(--sb-font-size-medium);
		padding-block: var(--sb-space-large);
		padding-inline: var(--sb-space-xxlarge);
	}

	.only-icon {
		padding: var(--sb-space-medium);
	}

	.only-icon.small {
		padding: var(--sb-space-small);
	}

	.only-icon.large {
		padding: var(--sb-space-large);
	}


	.icon-end [name='icon']::slotted(*), .icon-end sb-icon {
		order: 1;
	}

	/* The slots stay in place while loading, so the content comes back untouched */
	.loading slot {
		display: none;
	}

	sb-spinner {
		--sb-spinner-color: currentColor;
	}

	/* As tall as the content it replaces, so that the button keeps its height */
	sb-spinner::part(spinner) {
		height: 1lh;
		width: 1lh;
	}

	.only-icon sb-spinner::part(spinner) {
		height: 1em;
		width: 1em;
	}

	.outline sb-spinner {
		--sb-spinner-color: var(--sb-color-surface-disabled);
	}
`)
