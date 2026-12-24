import { css } from '../../styles/base.js'

export const selectFieldStyles = css(`
	:host {
		--_font-size: var(--sb-font-size-small);
		--_space: var(--sb-space-medium);
		--_padding-inline: var(--sb-space-xlarge);

		display: block;
	}

	:host([size='small']) {
		--_font-size: var(--sb-font-size-xsmall);
		--_space: var(--sb-space-small);
		--_padding-inline: var(--sb-space-large);
	}

	:host([size='large']) {
		--_font-size: var(--sb-font-size-medium);
		--_space: var(--sb-space-large);
		--_padding-inline: var(--sb-space-xxlarge);
	}

	:host([full-width]) {
		width: 100%;
	}

	.container {
		position: relative;
	}

	button {
		align-items: center;
		background-color: transparent;
		border: var(--sb-border-width-thin) solid var(--sb-color-control);
		border-radius: var(--sb-radius-full);
		cursor: pointer;
		display: flex;
		font-size: var(--_font-size);
		gap: var(--_space);
		justify-content: space-between;
		padding-block: var(--_space);
		padding-inline: var(--_padding-inline);
		width: 100%;
	}

	button:focus-within {
		outline: auto;
		outline-color: var(--sb-color-accent);
		outline-offset: 0;
	}

	button:disabled {
		border-color: var(--sb-color-surface-disabled);
		color: var(--sb-color-text-disabled);
		cursor: not-allowed;
		opacity: 0.5;
	}

	.selected {
		color: var(--sb-color-text-default);
	}

	.selected.placeholder, .option.placeholder {
		color: var(--sb-color-text-placeholder);
	}

	.list {
		background-color: var(--sb-color-surface-default);
		border-radius: var(--sb-radius-xlarge);
		box-shadow: var(--sb-shadow-medium);
		display: flex;
		flex-direction: column;
		list-style: none;
		padding-block: var(--sb-space-medium);
		position: absolute;
		width: 100%;
		z-index: 1;
	}

	.option {
		align-items: center;
		color: var(--sb-color-text-default);
		cursor: pointer;
		display: flex;
		font-size: var(--_font-size);
		padding: var(--_space);
		width: 100%;
	}

	.option:hover, .option.focused {
		background-color: var(--sb-color-surface-soft);
	}

	.option[aria-disabled='true'] {
		background-color: transparent;
		cursor: not-allowed;
		opacity: 0.5;
	}

	.option.placeholder:is(:hover, .focused) {
		color: var(--sb-color-text-muted);
	}

	.option[aria-selected='true']:not(.placeholder) {
		color: var(--sb-color-accent);
	}

	.option[aria-selected='true']:not(.placeholder):is(:hover, .focused) {
		color: var(--sb-color-accent-hover);
	}
`)
