import { getTheme, restoreTheme, setTheme } from '../src/index.js'

const $ = id => document.getElementById(id)

restoreTheme()
$('theme').checked = getTheme() === 'dark'
$('theme').addEventListener('change', event => setTheme(event.target.checked ? 'dark' : 'light'))

for (const variant of ['filled', 'outline', 'ghost']) {
	const row = document.createElement('div')
	row.className = 'row'

	for (const tone of ['accent', 'neutral', 'positive', 'warning', 'negative']) {
		const button = document.createElement('sb-button')
		Object.assign(button, { variant, tone, textContent: tone })
		row.append(button)
	}

	$('buttons').append(row)
}

$('form').addEventListener('submit', event => {
	event.preventDefault()
	$('result').textContent = JSON.stringify(Object.fromEntries(new FormData(event.target)))
})

$('deletable').addEventListener('delete', event => event.target.remove())
$('open-modal').addEventListener('click', () => $('modal').show())
$('close-modal').addEventListener('click', () => $('modal').close())
$('open-drawer').addEventListener('click', () => $('drawer').show())
