export type Theme = 'light' | 'dark'

export const THEMES: readonly Theme[]
export const THEME_CHANGE_EVENT: 'theme-change'

export function getTheme(): Theme
export function setTheme(theme: Theme): void
export function toggleTheme(): void
export function restoreTheme(): void
