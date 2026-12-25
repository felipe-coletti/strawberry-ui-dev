export * from './scripts/theme.js'

/** The shape */
export type ButtonVariant = 'filled' | 'outline' | 'ghost'
/** What it indicates */
export type Tone = 'accent' | 'neutral' | 'positive' | 'warning' | 'negative'
export type Size = 'small' | 'medium' | 'large'
export type Placement = 'top' | 'right' | 'bottom' | 'left'
export type IconName = 'placeholder' | 'arrow-down' | 'arrow-left' | 'arrow-right' | 'arrow-up' | 'search' | 'star' | 'star-filled' | 'user' | 'x' | (string & {})

export interface SelectOption {
	value: string
	label: string
	disabled?: boolean
	/** Only the initial state, as in <option selected> */
	selected?: boolean
}

declare class SbFormElement extends HTMLElement {
	name: string
	disabled: boolean
	readonly form: HTMLFormElement | null
	readonly validity: ValidityState
	readonly validationMessage: string
	readonly willValidate: boolean
	checkValidity(): boolean
	reportValidity(): boolean
	setCustomValidity(message: string): void
}

/** Dispatches `input` and `change` when the user toggles it */
declare class SbCheckableElement extends SbFormElement {
	checked: boolean
	label: string
	required: boolean
	value: string
}

/** Dispatches `close` when the user closes it, but not on close() */
declare class SbDialogElement extends HTMLElement {
	open: boolean
	show(): void
	close(): void
}

declare class SbNavItemElement extends HTMLElement {
	to: string | null
	selected: boolean
}

/** Without an image, or while it loads, shows the initials of the name */
export class Avatar extends HTMLElement {
	/** Also what screen readers announce */
	name: string
	src: string | null
	size: Size
}

export class Button extends SbFormElement {
	variant: ButtonVariant
	tone: Tone
	size: Size
	type: 'submit' | 'button' | 'reset'
	icon: IconName
	iconPosition: 'start' | 'end'
	fullWidth: boolean
	loading: boolean
	/** What screen readers announce while loading */
	loadingLabel: string
	value: string
	to: string | null
	target: string | null
	rel: string | null
}

export class Card extends HTMLElement {
	fullWidth: boolean
}

export class Checkbox extends SbCheckableElement {}

/**
 * Dispatches `delete` when the user clicks on the delete button.
 * Only the filter can be checked, and dispatches `input` and `change`
 */
export class Chip extends SbCheckableElement {
	type: 'default' | 'filter' | 'link'
	icon: IconName
	deletable: boolean
	deleteLabel: string
	to: string | null
	target: string | null
	rel: string | null
}

export class Divider extends HTMLElement {
	orientation: 'horizontal' | 'vertical'
}

export class Drawer extends SbDialogElement {
	placement: Placement
}

export class DrawerItem extends SbNavItemElement {}

export class DrawerList extends HTMLElement {}

export class Field extends HTMLElement {
	label: string
	required: boolean
	helperText: string
	error: boolean
	errorMessage: string
	fullWidth: boolean
}

export class Heading extends HTMLElement {
	as: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'
	size: 'xsmall' | 'small' | 'medium' | 'large' | 'xlarge' | 'xxlarge' | 'xxxlarge'
}

export class Icon extends HTMLElement {
	name: IconName
}

export class Link extends HTMLElement {
	to: string | null
	target: string | null
	rel: string | null
}

export class Modal extends SbDialogElement {}

/** Dispatches `change` when the user changes the page */
export class Pagination extends HTMLElement {
	current: number
	total: number
	siblings: number
	boundaries: number
	disabled: boolean
	previousLabel: string
	nextLabel: string
}

export class Progress extends HTMLElement {
	variant: 'linear' | 'circular'
	tone: Exclude<Tone, 'neutral'>
	/** From 0 to 100; null means indeterminate */
	value: number | null
	showLabel: boolean
	fullWidth: boolean
}

export class RadioButton extends SbCheckableElement {}

/** Dispatches `input` and `change` when the user chooses a star, or clears the rating by choosing the same one again */
export class Rating extends SbFormElement {
	/** From 1 to 5, or 0 for none. With `readonly` it can have any decimals */
	value: number
	/** Whether only whole stars can be chosen, or also halves */
	step: 1 | 0.5
	required: boolean
	/** Only shows the value */
	readonly: boolean
}

/** A line of items that scrolls sideways */
export class Scroller extends HTMLElement {
	previousLabel: string
	nextLabel: string
}

/**
 * Dispatches `input` and `change`, and also `search` on Enter.
 * Cancelling `search` keeps the form from being submitted
 */
export class SearchBar extends SbFormElement {
	value: string
	required: boolean
	placeholder: string
	clearLabel: string
	fullWidth: boolean
}

/** Dispatches `input` and `change` when the user picks another option */
export class SelectField extends SbFormElement {
	value: string
	/** Set to null to go back to the <option> children */
	get options(): SelectOption[]
	set options(options: SelectOption[] | null)
	required: boolean
	label: string
	placeholder: string
	size: Size
	helperText: string
	error: boolean
	errorMessage: string
	fullWidth: boolean
}

export class Spinner extends HTMLElement {
	size: Size | 'xlarge'
	color: string | null
}

export class Switch extends SbCheckableElement {}

export class Tab extends SbNavItemElement {}

export class Tabs extends HTMLElement {}

export class Text extends HTMLElement {
	size: Size | null
}

/** Dispatches `input` and `change` */
export class TextField extends SbFormElement {
	value: string
	required: boolean
	label: string
	placeholder: string
	helperText: string
	error: boolean
	errorMessage: string
	fullWidth: boolean
	readonly: boolean
	type: string
	autocomplete: string | null
	inputmode: string | null
	pattern: string | null
	minlength: string | null
	maxlength: string | null
	min: string | null
	max: string | null
	step: string | null
}

/** Dispatches `show` and `hide` */
export class Tooltip extends HTMLElement {
	text: string
	placement: Placement
}

/** The markup is inserted as is: never pass content that came from users */
export function registerIcons(icons: Record<string, string>): void

declare global {
	interface HTMLElementTagNameMap {
		'sb-avatar': Avatar
		'sb-button': Button
		'sb-card': Card
		'sb-checkbox': Checkbox
		'sb-chip': Chip
		'sb-divider': Divider
		'sb-drawer': Drawer
		'sb-drawer-item': DrawerItem
		'sb-drawer-list': DrawerList
		'sb-field': Field
		'sb-heading': Heading
		'sb-icon': Icon
		'sb-link': Link
		'sb-modal': Modal
		'sb-pagination': Pagination
		'sb-progress': Progress
		'sb-radio-button': RadioButton
		'sb-rating': Rating
		'sb-scroller': Scroller
		'sb-search-bar': SearchBar
		'sb-select-field': SelectField
		'sb-spinner': Spinner
		'sb-switch': Switch
		'sb-tab': Tab
		'sb-tabs': Tabs
		'sb-text': Text
		'sb-text-field': TextField
		'sb-tooltip': Tooltip
	}
}
