# Accessibility

What the components do for keyboards and assistive technologies, what the page still has to do, and what is missing. The reference is [WCAG 2.2](https://www.w3.org/TR/WCAG22/), level AA.

## How it works

- **Native elements first.** Most components have a real `<button>`, `<input>`, `<a>` or `<dialog>` inside, so roles, states and keys come from the browser.
- **Names and descriptions are copied.** Ids don't cross the shadow root, so `aria-labelledby` and `aria-describedby` pointing from or to the inside of a component don't work. Put `aria-label` and `aria-description` on the component: those with a control or a link inside pass them on to it.
- **A `<label>` of the page works.** By `for` or around it, it names a form field that has no `label` or `aria-label` of its own. One that is linked after the field is on the page is only noticed on the next focus.
- **The focus is visible.** Every control shows an outline in the accent color when it is focused by keyboard. `focus()` on a component focuses its control.
- **`tone` is only color.** It says nothing to someone who can't see it, so the text also has to say what it indicates.

## Components

### Actions and links

`sb-button`, `sb-link`

| Keys | Action |
| --- | --- |
| Tab | moves to it |
| Enter | activates it |
| Space | activates it, except for links |

- With `to`, `sb-button` is announced as a link; without it, as a button.
- A button with only an icon needs a name:

```html
<sb-button icon="x" aria-label="Close"></sb-button>
```

- While loading, the button is disabled and announced by `loading-label`, "Loading" by default.

### Text fields

`sb-text-field`, `sb-search-bar`, `sb-field`

- `label` names the control, and clicking on it moves the focus there. `helper-text` or, with `error`, `error-message` is its description.
- `error` sets `aria-invalid`, and the message is an `alert`, so it is announced when it appears.
- A placeholder disappears when typing starts, so it doesn't replace the label. The search bar uses it as the name only when there is no `aria-label` or `<label>`.
- The clear button of the search bar is named by `clear-label`, "Clear" by default.
- `sb-field` does the same for any control put inside it, without overwriting the `aria-*` attributes that the control already has:

```html
<sb-field label="Notes" helper-text="Up to 200 characters">
	<textarea maxlength="200"></textarea>
</sb-field>
```

### Select field

`sb-select-field`

A button with the `combobox` role that opens a `listbox`. The focus stays on the button, and `aria-activedescendant` tells which option is current.

| Keys | Action |
| --- | --- |
| Enter, Space, Arrow Down, Arrow Up | opens the list |
| Arrow Down, Arrow Up, Home, End | moves between the options |
| Letters | open the list and move to the option that starts with what is typed |
| Enter, Space | picks the option |
| Escape, Tab | closes the list without picking |

Disabled options are announced as such, and the keys skip them.

Give it a `label`, an `aria-label` or a `<label>`: the placeholder is used as the name only without them.

### Checkboxes, switches and radio buttons

`sb-checkbox`, `sb-switch`, `sb-radio-button`

| Keys | Action |
| --- | --- |
| Space | toggles or selects it |
| Arrows | in radio buttons, select the next or the previous one of the group |

- `label`, or the content, is the name. The switch has the `switch` role.
- Radio buttons with the same `name` are a single stop for Tab, as native ones are. Name the group with a `<fieldset>`:

```html
<fieldset>
	<legend>Size</legend>
	<sb-radio-button name="size" value="small" label="Small" checked></sb-radio-button>
	<sb-radio-button name="size" value="large" label="Large"></sb-radio-button>
</fieldset>
```

### Rating

`sb-rating`

A group of radio buttons, one for each star, named by their number.

| Keys | Action |
| --- | --- |
| Arrows | choose the next or the previous star |
| Space | chooses the star, when there is none |
| Delete, Backspace | clear the rating, unless it is `required` |

- The group is named "Rating" unless it has an `aria-label` or a `<label>`. Say what is being rated.
- With `step="0.5"` there are ten options, from 0.5 to 5, and the arrows go by halves. Each one is 14 by 24 pixels, below the 24 by 24 of WCAG 2.5.8, so prefer whole stars where people use their fingers.
- With `readonly` it is announced as an image, with the name and the value, such as "Rating: 4.5 / 5".

### Chips

`sb-chip`

- With the `filter` type it is a checkbox, with `link` it is a link, and by default it is only text.
- The delete button is named by `delete-label`, "Remove" by default. With several chips, say which one it removes:

```html
<sb-chip deletable delete-label="Remove Strawberry">Strawberry</sb-chip>
```

- After deleting the chip, the page has to move the focus somewhere, such as to the next chip.

### Modal and drawer

`sb-modal`, `sb-drawer`

A native modal `<dialog>`: the focus stays inside, the rest of the page is inert, Escape closes it, and the focus then goes back to where it was.

- They have no visible title of their own, so they need a name:

```html
<sb-modal aria-label="Delete account">...</sb-modal>
```

- Put a close button inside, because Escape and the backdrop don't exist for everyone.

### Navigation

`sb-tabs`, `sb-tab`, `sb-drawer-list`, `sb-drawer-item`, `sb-pagination`

- Tabs and drawer items are lists of links, not the `tablist` pattern: Tab moves between them, and the `selected` one has `aria-current="page"`. Wrap them in a named `<nav>`:

```html
<nav aria-label="Main">
	<sb-tabs>
		<sb-tab to="/" selected>Home</sb-tab>
		<sb-tab to="/work">Work</sb-tab>
	</sb-tabs>
</nav>
```

- The pagination is already a `<nav>`, named "Pagination" unless it has an `aria-label`. The current page has `aria-current="page"`, the arrows are named by `previous-label` and `next-label`, and the focus is kept when the page changes.

### Scroller

`sb-scroller`

- The items keep their order for the keyboard and for screen readers, and one that is out of sight scrolls into view when it is focused.
- The buttons are named by `previous-label` and `next-label`, "Previous" and "Next" by default. At each end one of them is disabled, and the focus goes to the other. They only appear when the items don't fit.
- With an `aria-label`, it is announced as a group.

### Tooltip

`sb-tooltip`

It shows while the pointer or the focus is on the element or on the tooltip itself, and Escape hides it. Its text becomes the description of the first element inside, which has to be focusable for the keyboard to reach it. A description isn't a name, so a button with only an icon still needs its `aria-label`:

```html
<sb-tooltip text="It can't be undone">
	<sb-button icon="x" aria-label="Delete"></sb-button>
</sb-tooltip>
```

### Progress

`sb-progress`, `sb-spinner`

Both have the `progressbar` role, and the progress has its value too. Say what is in progress with `aria-label`; the spinner is "Loading" by default:

```html
<sb-progress value="60" aria-label="Upload"></sb-progress>
```

### Avatar

`sb-avatar`

It is announced as an image, by its `name`. Without one, it is ignored. When the name is already written beside it, hide the avatar so it isn't announced twice:

```html
<sb-avatar name="Ana Souza" aria-hidden="true"></sb-avatar> Ana Souza
```

### Content

`sb-heading`, `sb-text`, `sb-icon`, `sb-card`, `sb-divider`

- In the heading, `as` is the level and `size` is only the look. Choose the level by the structure of the page.
- Icons are hidden from screen readers. With `aria-label`, they are announced as images.
- The divider is a `separator`. The card has no role.

## Contrast

In both themes, texts and tones reach 4.5 to 1 against what is behind them, including on hover. The outline of the fields and the background of a switch that is off, both in `--sb-color-control`, reach 3 to 1, and so does the outline of the stars, in `--sb-color-rating-outline`. A test checks these pairs. Disabled components are left out, as in WCAG.

## Motion

With `prefers-reduced-motion`, the transitions are removed, and the spinner and the indeterminate progress pulse instead of moving.

## Testing with a screen reader

The tests don't replace it. With NVDA, VoiceOver or Orca on, and without looking at the screen, go through the [`demo`](../demo):

1. Move with Tab through the whole page. Each control has to be announced with its name, its role and its state.
2. In the form, open the select, change the option and close it with Escape. Each option has to be announced while the arrows move.
3. Go to the email field. Its error has to be announced with it.
4. Change the radio button with the arrows, and toggle the checkbox and the switch. The new state has to be announced.
5. Go to the button with the tooltip. "Juicy!" has to be announced after its name.
6. Open the modal and the drawer. Their names have to be announced, the reading can't leave them, and Escape has to go back to the button that opened them.

## Known limitations

- No screen reader was used to test the components yet, and the tests simulate the keyboard and the mouse.
- The outlines of the card, the chip, the divider and the neutral button are below 3 to 1. They are decorative: the text inside is what identifies them.
