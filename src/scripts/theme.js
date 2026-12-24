export const THEMES = ['light', 'dark']
export const THEME_CHANGE_EVENT = 'theme-change'

const STORAGE_KEY = 'theme'

export function getTheme() {
	const theme = document.documentElement.dataset.theme
	return THEMES.includes(theme) ? theme : 'light'
}

export function setTheme(theme) {
	if (!THEMES.includes(theme)) return

	document.documentElement.dataset.theme = theme

	try {
		localStorage.setItem(STORAGE_KEY, theme)
	} catch {}

	window.dispatchEvent(new CustomEvent(THEME_CHANGE_EVENT, { detail: { theme } }))
}

export function toggleTheme() {
	setTheme(getTheme() === 'dark' ? 'light' : 'dark')
}

// Applies the theme saved by setTheme in a previous visit, if any
export function restoreTheme() {
	let theme = null

	try {
		theme = localStorage.getItem(STORAGE_KEY)
	} catch {}

	if (theme) setTheme(theme)
}
