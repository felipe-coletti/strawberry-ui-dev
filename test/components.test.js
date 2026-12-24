import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { after, before, beforeEach, test } from 'node:test'
import * as library from '../src/index.js'
import { serve } from '../scripts/serve.js'

const { chromium } = createRequire(import.meta.url)('playwright')

let server, browser, page, errors

before(async () => {
	server = await serve()
	browser = await chromium.launch()
})

after(async () => {
	await browser?.close()
	server?.close()
})

beforeEach(async () => {
	await page?.close()
	page = await browser.newPage()
	errors = []
	page.on('pageerror', error => errors.push(error.message))
	await page.goto(`http://127.0.0.1:${server.address().port}/test/blank.html`)
})

const render = html => page.evaluate(html => {
	document.body.innerHTML = html
	window.log = []
	for (const type of ['change', 'input', 'submit']) {
		document.body.addEventListener(type, event => window.log.push(`${type}:${event.target.localName}`))
	}
	document.querySelector('form')?.addEventListener('submit', event => event.preventDefault())
}, html)

const formData = () => page.evaluate(() => Object.fromEntries(new FormData(document.querySelector('form'))))
const evaluate = (selector, callback) => page.locator(selector).evaluate(callback)

test('loads on the server without registering anything', () => {
	assert.equal(typeof library.Button, 'function')
})

test('the types declare every component and property', async () => {
	const types = await readFile(new URL('../src/index.d.ts', import.meta.url), 'utf8')
	const members = name => {
		const [, parent, body] = types.match(new RegExp(`class ${name} extends (\\w+) \\{([^]*?)\\n?\\}\\n`)) ?? []
		if (!parent) return ''
		return parent === 'HTMLElement' ? body : members(parent) + body
	}

	for (const [name, component] of Object.entries(library)) {
		if (!component.props) continue

		const body = members(name)
		for (const prop of Object.keys(component.props)) {
			assert.match(body, new RegExp(`\\b${prop}\\b`), `${name}.${prop}`)
		}
	}
})

test('the demo works without errors', async () => {
	await page.goto(`http://127.0.0.1:${server.address().port}/demo/`)
	assert.equal(await page.locator(':not(:defined)').count(), 0)
	assert.deepEqual(errors, [])
})

test('keeps properties set before the element is defined', async () => {
	const variant = await page.evaluate(async () => {
		const iframe = document.createElement('iframe')
		document.body.append(iframe)
		const doc = iframe.contentDocument
		doc.body.innerHTML = '<sb-button>A</sb-button>'
		doc.querySelector('sb-button').variant = 'ghost'
		await new Promise(resolve => {
			const script = doc.createElement('script')
			script.type = 'module'
			script.src = '/src/index.js'
			script.onload = resolve
			doc.body.append(script)
		})
		return doc.querySelector('sb-button').getAttribute('variant')
	})
	assert.equal(variant, 'ghost')
})

test('the form receives the value of every field', async () => {
	await render(`<form>
		<sb-text-field name="text" value="a"></sb-text-field>
		<sb-search-bar name="search" value="b"></sb-search-bar>
		<sb-select-field name="select" value="2"><option value="1">One</option><option value="2">Two</option></sb-select-field>
		<sb-checkbox name="on" checked></sb-checkbox>
		<sb-checkbox name="off"></sb-checkbox>
		<sb-switch name="switch" value="yes" checked></sb-switch>
		<sb-radio-button name="radio" value="1"></sb-radio-button>
		<sb-radio-button name="radio" value="2" checked></sb-radio-button>
		<sb-chip type="filter" name="chip" value="c" checked>C</sb-chip>
		<sb-chip name="plain" checked>D</sb-chip>
		<sb-text-field name="disabled" value="x" disabled></sb-text-field>
		<sb-button name="button" value="z">Send</sb-button>
	</form>`)
	assert.deepEqual(await formData(), {
		text: 'a', search: 'b', select: '2', on: 'on', switch: 'yes', radio: '2', chip: 'c'
	})
})

test('reset goes back to the attributes', async () => {
	await render(`<form>
		<sb-text-field name="text" value="a"></sb-text-field>
		<sb-checkbox name="check" checked></sb-checkbox>
		<sb-select-field name="select" value="1"><option value="1">One</option></sb-select-field>
		<sb-button type="reset">Reset</sb-button>
	</form>`)
	const initial = await formData()
	await page.locator('sb-text-field input').fill('b')
	await page.locator('sb-checkbox').click()
	await evaluate('sb-select-field', select => { select.value = '' })
	assert.deepEqual(await formData(), { text: 'b', select: '' })
	await page.locator('sb-button').click()
	await page.waitForFunction(() => document.querySelector('sb-text-field').value === 'a')
	assert.deepEqual(await formData(), initial)
})

test('the button submits with its value, unless prevented', async () => {
	await render('<form><sb-button name="action" value="save">Save</sb-button></form>')
	await page.evaluate(() => {
		const form = document.querySelector('form')
		window.sent = []
		form.addEventListener('submit', () => window.sent.push(new FormData(form).get('action')))
		document.querySelector('sb-button').addEventListener('click', event => event.preventDefault(), { once: true })
	})
	await page.locator('sb-button').click()
	await page.waitForTimeout(50)
	assert.deepEqual(await page.evaluate(() => window.sent), [])
	await page.locator('sb-button').click()
	await page.waitForFunction(() => window.sent.length > 0)
	assert.deepEqual(await page.evaluate(() => window.sent), ['save'])
	assert.deepEqual(await formData(), {})
})

test('host.click() clicks once, and never when disabled', async () => {
	await render('<sb-button>A</sb-button><fieldset disabled><sb-button>B</sb-button></fieldset><sb-checkbox></sb-checkbox>')
	const result = await page.evaluate(() => {
		const [enabled, disabled] = document.querySelectorAll('sb-button')
		const checkbox = document.querySelector('sb-checkbox')
		let clicks = 0
		let blocked = 0
		enabled.addEventListener('click', () => clicks++)
		disabled.addEventListener('click', () => blocked++)
		enabled.click()
		disabled.click()
		checkbox.click()
		return { clicks, blocked, checked: checkbox.checked }
	})
	assert.deepEqual(result, { clicks: 1, blocked: 0, checked: true })
})

test('the button becomes a link with href, and back', async () => {
	await render('<sb-button href="#a">A</sb-button>')
	await page.getByRole('link', { name: 'A' }).waitFor()
	await evaluate('sb-button', button => { button.href = null })
	await page.getByRole('button', { name: 'A' }).waitFor()
})

test('Enter in a text field submits the form', async () => {
	await render('<form><sb-text-field name="a"></sb-text-field><sb-button>Go</sb-button></form>')
	await page.locator('input').press('Enter')
	await page.waitForFunction(() => window.log.includes('submit:form'))
})

test('validation blocks the submit', async () => {
	await render(`<form>
		<sb-text-field required></sb-text-field>
		<sb-select-field required></sb-select-field>
		<sb-radio-button name="r" required></sb-radio-button><sb-radio-button name="r"></sb-radio-button>
		<sb-checkbox required></sb-checkbox>
	</form>`)
	const valid = () => page.evaluate(() => [...document.querySelector('form').elements].map(element => element.checkValidity()))
	assert.deepEqual(await valid(), [false, false, false, false, false])
	await page.evaluate(() => {
		document.querySelector('sb-text-field').value = 'a'
		document.querySelector('sb-select-field').options = [{ value: '1', label: 'One' }]
		document.querySelector('sb-select-field').value = '1'
		document.querySelectorAll('sb-radio-button')[1].checked = true
		document.querySelector('sb-checkbox').checked = true
	})
	assert.deepEqual(await valid(), [true, true, true, true, true])
})

test('radio buttons are exclusive and follow the arrow keys', async () => {
	await render(`
		<sb-radio-button name="a" value="1" label="1" checked></sb-radio-button>
		<sb-radio-button name="a" value="2" label="2" disabled></sb-radio-button>
		<sb-radio-button name="a" value="3" label="3"></sb-radio-button>
		<sb-radio-button name="b" value="4" label="4" checked></sb-radio-button>
	`)
	const checked = () => page.evaluate(() => [...document.querySelectorAll('sb-radio-button')].filter(r => r.checked).map(r => r.value))
	await page.keyboard.press('Tab')
	await page.keyboard.press('ArrowDown')
	assert.deepEqual(await checked(), ['3', '4'])
	await page.keyboard.press('Tab')
	assert.equal(await page.evaluate(() => document.activeElement.value), '4')
	await page.locator('sb-radio-button').first().click()
	assert.deepEqual(await checked(), ['1', '4'])
})

test('checkbox and switch dispatch one change per click and per Space', async () => {
	await render('<sb-checkbox label="A"></sb-checkbox><sb-switch label="B"></sb-switch>')
	await page.locator('sb-checkbox').click()
	await page.keyboard.press('Tab')
	await page.keyboard.press('Space')
	assert.deepEqual(await page.evaluate(() => window.log), [
		'input:sb-checkbox', 'change:sb-checkbox', 'input:sb-switch', 'change:sb-switch'
	])
	assert.equal(await page.getByRole('switch', { name: 'B' }).isChecked(), true)
})

test('select field works with the keyboard and the mouse', async () => {
	await render('<sb-select-field label="Fruit" placeholder="Pick"></sb-select-field>')
	await evaluate('sb-select-field', select => {
		select.options = [{ value: 'a', label: 'Apple' }, { value: 'b', label: 'Banana' }]
	})
	const value = () => evaluate('sb-select-field', select => select.value)
	const combobox = page.getByRole('combobox', { name: 'Fruit' })
	await combobox.focus()
	for (const key of ['ArrowDown', 'ArrowDown', 'ArrowDown', 'Enter']) await page.keyboard.press(key)
	assert.equal(await value(), 'b')
	await combobox.click()
	await page.getByRole('option', { name: 'Apple' }).click()
	assert.equal(await value(), 'a')
	assert.equal(await combobox.textContent().then(text => text.trim()), 'Apple')
	assert.equal(await combobox.getAttribute('aria-expanded'), 'false')
	assert.deepEqual(await page.evaluate(() => window.log.filter(entry => entry.startsWith('change'))), [
		'change:sb-select-field', 'change:sb-select-field'
	])
	await combobox.click()
	await page.mouse.click(5, 500)
	assert.equal(await combobox.getAttribute('aria-expanded'), 'false')
})

test('the field names and describes its control', async () => {
	await render(`
		<sb-text-field label="Name" helper-text="Help"></sb-text-field>
		<sb-field label="Notes" error error-message="Bad"><textarea></textarea></sb-field>
	`)
	const input = page.getByRole('textbox', { name: 'Name' })
	assert.equal(await input.getAttribute('aria-description'), 'Help')
	const textarea = page.getByRole('textbox', { name: 'Notes' })
	assert.equal(await textarea.getAttribute('aria-invalid'), 'true')
	await page.getByText('Notes').click()
	assert.equal(await textarea.evaluate(element => element === document.activeElement), true)
	await evaluate('body > sb-field', field => { field.error = false })
	assert.equal(await textarea.getAttribute('aria-invalid'), null)
})

test('search bar searches, and clears', async () => {
	await render('<sb-search-bar></sb-search-bar>')
	await page.evaluate(() => {
		document.querySelector('sb-search-bar').addEventListener('search', event => window.log.push(`search:${event.target.value}`))
	})
	await page.locator('input').fill('berry')
	await page.locator('input').press('Enter')
	assert.ok((await page.evaluate(() => window.log)).includes('search:berry'))
	await page.getByRole('button', { name: 'Clear' }).click()
	assert.equal(await evaluate('sb-search-bar', bar => bar.value), '')
})

for (const tag of ['sb-modal', 'sb-drawer']) {
	test(`${tag} closes with Escape and on the backdrop, dispatching close`, async () => {
		await render(`<${tag}><p>Content</p></${tag}>`)
		await evaluate(tag, element => element.addEventListener('close', () => window.log.push('close')))
		const show = () => evaluate(tag, element => element.show())
		const isOpen = () => evaluate(tag, element => element.open)

		await show()
		await page.getByText('Content').click()
		assert.equal(await isOpen(), true)
		await page.keyboard.press('Escape')
		await page.waitForFunction(() => window.log.length === 1)
		assert.equal(await isOpen(), false)

		await show()
		await page.mouse.click(1200, 700)
		assert.equal(await isOpen(), false)
		assert.deepEqual(await page.evaluate(() => window.log), ['close', 'close'])

		// Moving an open dialog in the DOM keeps it open
		await show()
		await evaluate(tag, element => document.body.append(element))
		await page.waitForTimeout(50)
		assert.equal(await isOpen(), true)
		assert.equal(await page.getByText('Content').isVisible(), true)
		assert.deepEqual(errors, [])
	})
}

test('pagination changes page and keeps the focus', async () => {
	await render('<sb-pagination total="10" current="5"></sb-pagination>')
	const pages = () => page.locator('nav > *').allTextContents()
	assert.deepEqual(await pages(), ['', '1', '...', '4', '5', '6', '...', '10', ''])
	const next = page.getByRole('button', { name: 'Next page' })
	await next.focus()
	await page.keyboard.press('Enter')
	await page.keyboard.press('Enter')
	assert.equal(await evaluate('sb-pagination', pagination => pagination.current), 7)
	await page.getByRole('button', { name: '10' }).click()
	assert.equal(await next.isDisabled(), true)
	assert.equal((await page.evaluate(() => window.log)).length, 3)
})

test('chip dispatches delete, and only the filter toggles', async () => {
	await render('<sb-chip deletable>A</sb-chip><sb-chip type="filter">B</sb-chip>')
	await evaluate('sb-chip >> nth=0', chip => chip.addEventListener('delete', () => window.log.push('delete')))
	await page.locator('sb-chip').first().click({ position: { x: 5, y: 10 } })
	await page.getByRole('button', { name: 'Remove' }).click()
	await page.getByText('B').click()
	assert.deepEqual(await page.evaluate(() => window.log), ['delete', 'input:sb-chip', 'change:sb-chip'])
	assert.equal(await page.getByRole('checkbox', { name: 'B' }).isChecked(), true)
})

test('tooltip shows on hover and on focus', async () => {
	await render('<sb-tooltip text="Tip"><button>A</button></sb-tooltip>')
	const hidden = () => page.locator('.tooltip').getAttribute('aria-hidden')
	await page.getByText('A').hover()
	assert.equal(await hidden(), 'false')
	await page.mouse.move(600, 600)
	assert.equal(await hidden(), 'true')
	await page.keyboard.press('Tab')
	assert.equal(await hidden(), 'false')
	await page.keyboard.press('Escape')
	assert.equal(await hidden(), 'true')
})

test('progress without a value is indeterminate', async () => {
	await render('<sb-progress show-label></sb-progress>')
	assert.equal(await page.locator('.indeterminate').count(), 1)
	await evaluate('sb-progress', progress => { progress.value = 150 })
	assert.equal(await page.locator('.indeterminate').count(), 0)
	assert.equal(await page.locator('.value').textContent(), '100%')
})

test('icons can be registered after they are on the page', async () => {
	await render('<sb-icon name="leaf"></sb-icon>')
	await page.evaluate(async () => {
		const { registerIcons } = await import('/src/index.js')
		registerIcons({ leaf: '<svg id="leaf"></svg>' })
	})
	assert.equal(await page.locator('#leaf').count(), 1)
})

test('the theme is applied, announced and restored', async () => {
	const result = await page.evaluate(async () => {
		const { setTheme, restoreTheme, getTheme } = await import('/src/index.js')
		const events = []
		window.addEventListener('theme-change', event => events.push(event.detail.theme))
		setTheme('dark')
		const background = getComputedStyle(document.body).backgroundColor
		delete document.documentElement.dataset.theme
		restoreTheme()
		setTheme('unknown')
		return { events, background, theme: getTheme() }
	})
	assert.deepEqual(result, { events: ['dark', 'dark'], background: 'rgb(20, 20, 20)', theme: 'dark' })
})
