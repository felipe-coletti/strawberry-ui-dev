import { getTheme, restoreTheme, setTheme } from '../src/index.js'

const byId = id => document.getElementById(id)

restoreTheme()
byId('theme').checked = getTheme() === 'dark'
byId('theme').addEventListener('change', event => setTheme(event.target.checked ? 'dark' : 'light'))

for (const variant of ['filled', 'outline', 'ghost']) {
	const row = document.createElement('div')
	row.className = 'row'

	for (const tone of ['accent', 'neutral', 'positive', 'warning', 'negative']) {
		const button = document.createElement('sb-button')
		Object.assign(button, { variant, tone, textContent: tone })
		row.append(button)
	}

	byId('buttons').append(row)
}

for (const fruit of ['Strawberry', 'Raspberry', 'Blueberry', 'Blackberry', 'Cherry', 'Cranberry', 'Grape', 'Plum']) {
	const card = document.createElement('sb-card')
	const text = document.createElement('sb-text')
	text.className = 'content'
	text.size = 'medium'
	text.textContent = fruit
	card.append(text)
	byId('scroller').append(card)
}

byId('form').addEventListener('submit', event => {
	event.preventDefault()
	byId('result').textContent = JSON.stringify(Object.fromEntries(new FormData(event.target)))
})

byId('deletable').addEventListener('delete', event => event.target.remove())
byId('open-modal').addEventListener('click', () => byId('modal').show())
byId('close-modal').addEventListener('click', () => byId('modal').close())
byId('open-drawer').addEventListener('click', () => byId('drawer').show())
