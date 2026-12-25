const stroke = content => `
	<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
		${content}
	</svg>
`

// Paths from Feather, under the license in ../licenses/feather.txt
const icons = new Map(Object.entries({
	placeholder: stroke('<circle cx="12" cy="12" r="10"/><path d="M8 8l8 8M8 16l8-8" stroke-linecap="butt"/>'),
	'arrow-down': stroke('<path d="M12 5v14M19 12l-7 7-7-7"/>'),
	'arrow-left': stroke('<path d="M19 12H5M12 19l-7-7 7-7"/>'),
	'arrow-right': stroke('<path d="M5 12h14M12 5l7 7-7 7"/>'),
	'arrow-up': stroke('<path d="M12 19V5M5 12l7-7 7 7"/>'),
	search: stroke('<circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>'),
	star: stroke('<path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>'),
	'star-filled': stroke('<path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" fill="currentColor"/>'),
	user: stroke('<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>'),
	x: stroke('<path d="M18 6L6 18M6 6l12 12"/>')
}))

const listeners = new Set()

// Returns the markup of the icon, or of the placeholder when there is none with this name
export function getIcon(name) {
	return icons.get(name) ?? icons.get('placeholder')
}

// Takes { name: '<svg ...>' }. The markup goes in as is: never pass content that came from users
export function registerIcons(newIcons) {
	for (const [name, svg] of Object.entries(newIcons)) icons.set(name, svg)
	for (const listener of listeners) listener()
}

// Calls the listener after each registerIcons. Returns the function that stops it
export function onIconsChange(listener) {
	listeners.add(listener)
	return () => listeners.delete(listener)
}
