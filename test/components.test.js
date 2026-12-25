import { equal, root, run, test } from './runner.js'

// Has to be on the page before the library is loaded
root.innerHTML = '<sb-button>A</sb-button>'
const early = root.firstChild
early.variant = 'ghost'

const library = await import('../src/index.js')

const find = selector => root.querySelector(selector)
const inner = (host, selector) => (typeof host === 'string' ? find(host) : host).shadowRoot.querySelector(selector)
const nextTask = () => new Promise(resolve => setTimeout(resolve))
const next = (target, type) => new Promise(resolve => target.addEventListener(type, resolve, { once: true }))

function render(html) {
	root.innerHTML = html
	find('form')?.addEventListener('submit', event => event.preventDefault())
}

function record(target, ...types) {
	const log = []
	for (const type of types) target.addEventListener(type, () => log.push(type))
	return log
}

function press(target, ...keys) {
	for (const key of keys) {
		target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, composed: true }))
	}
}

const formData = () => Object.fromEntries(new FormData(find('form')))

test('keeps properties set before the element is defined', () => {
	equal(early.getAttribute('variant'), 'ghost')
})

test('loads where there is no DOM', async () => {
	const worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' })
	const result = await new Promise(resolve => {
		worker.onmessage = event => resolve(event.data)
	})
	worker.terminate()
	equal(result, 'function')
})

test('the types declare every component and property', async () => {
	const types = await (await fetch('../src/index.d.ts')).text()
	const members = name => {
		const [, parent, body] = types.match(new RegExp(`class ${name} extends (\\w+) \\{([^]*?)\\n?\\}\\n`)) ?? []
		if (!parent) return ''
		return parent === 'HTMLElement' ? body : members(parent) + body
	}

	const missing = Object.entries(library)
		.filter(([, component]) => component.props)
		.flatMap(([name, component]) => Object.keys(component.props)
			.filter(prop => !new RegExp(`\\b${prop}\\b`).test(members(name)))
			.map(prop => `${name}.${prop}`))

	equal(missing, [])
})

test('the form receives the value of every field', () => {
	render(`<form>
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
	equal(formData(), { text: 'a', search: 'b', select: '2', on: 'on', switch: 'yes', radio: '2', chip: 'c' })
})

test('reset goes back to the attributes', async () => {
	render(`<form>
		<sb-text-field name="text" value="a"></sb-text-field>
		<sb-checkbox name="check" checked></sb-checkbox>
		<sb-select-field name="select" value="1"><option value="1">One</option></sb-select-field>
		<sb-button type="reset">Reset</sb-button>
	</form>`)
	const initial = formData()
	find('sb-text-field').value = 'b'
	find('sb-checkbox').checked = false
	find('sb-select-field').value = ''
	equal(formData(), { text: 'b', select: '' })
	const reset = next(find('form'), 'reset')
	find('sb-button').click()
	await reset
	await nextTask()
	equal(formData(), initial)
})

test('the button submits with its value, unless prevented', async () => {
	render('<form><sb-button name="action" value="save">Save</sb-button></form>')
	const sent = []
	find('form').addEventListener('submit', () => sent.push(formData().action))
	find('sb-button').addEventListener('click', event => event.preventDefault(), { once: true })
	const submit = next(find('form'), 'submit')
	find('sb-button').click()
	find('sb-button').click()
	await submit
	await nextTask()
	equal(sent, ['save'])
	equal(formData(), {})
})

test('host.click() clicks once, and never when disabled', () => {
	render('<sb-button>A</sb-button><fieldset disabled><sb-button>B</sb-button></fieldset><sb-checkbox></sb-checkbox>')
	const enabled = record(find('sb-button'), 'click')
	const disabled = record(find('fieldset sb-button'), 'click')
	find('sb-button').click()
	find('fieldset sb-button').click()
	find('sb-checkbox').click()
	equal(enabled.length, 1)
	equal(disabled.length, 0)
	equal(find('sb-checkbox').checked, true)
})

test('the button becomes a link with `to`, and back', () => {
	render('<sb-button to="#a">A</sb-button>')
	equal(inner('sb-button', '.button').localName, 'a')
	find('sb-button').to = null
	equal(inner('sb-button', '.button').localName, 'button')
})

test('unknown values read as the default', () => {
	render('<sb-button variant="unknown" size="large">A</sb-button>')
	const button = root.firstChild
	equal([button.variant, button.size], ['filled', 'large'])
	equal(inner(button, '.button').className, 'button filled accent large')
})

test('Enter in a text field submits the form', async () => {
	render('<form><sb-text-field></sb-text-field><sb-button>Go</sb-button></form>')
	const submit = next(find('form'), 'submit')
	press(inner('sb-text-field', 'input'), 'Enter')
	equal((await submit).type, 'submit')
})

test('required fields are invalid until filled', () => {
	render(`<form>
		<sb-text-field required></sb-text-field>
		<sb-select-field required></sb-select-field>
		<sb-radio-button name="r" required></sb-radio-button>
		<sb-radio-button name="r"></sb-radio-button>
		<sb-checkbox required></sb-checkbox>
	</form>`)
	const valid = () => [...find('form').elements].map(element => element.checkValidity())
	equal(valid(), [false, false, false, false, false])
	find('sb-text-field').value = 'a'
	find('sb-select-field').options = [{ value: '1', label: 'One' }]
	find('sb-select-field').value = '1'
	find('sb-radio-button:nth-of-type(2)').checked = true
	find('sb-checkbox').checked = true
	equal(valid(), [true, true, true, true, true])
})

test('radio buttons are exclusive and follow the arrow keys', () => {
	render(`
		<sb-radio-button name="a" value="1" checked></sb-radio-button>
		<sb-radio-button name="a" value="2" disabled></sb-radio-button>
		<sb-radio-button name="a" value="3"></sb-radio-button>
		<sb-radio-button name="b" value="4" checked></sb-radio-button>
	`)
	const radios = [...root.children]
	const checked = () => radios.filter(radio => radio.checked).map(radio => radio.value)
	press(inner(radios[0], 'input'), 'ArrowDown')
	equal(checked(), ['3', '4'])
	equal(radios.map(radio => inner(radio, 'input').tabIndex), [-1, -1, 0, 0])
	radios[0].click()
	equal(checked(), ['1', '4'])
})

test('checkbox and switch dispatch one input and one change per click', () => {
	for (const tag of ['sb-checkbox', 'sb-switch']) {
		render(`<${tag} label="A"></${tag}>`)
		const log = record(root.firstChild, 'input', 'change')
		inner(tag, '.text').click()
		equal(log, ['input', 'change'])
		equal(find(tag).checked, true)
	}
})

test('select field works with the keyboard and the mouse', () => {
	render('<sb-select-field label="Fruit" placeholder="Pick"></sb-select-field>')
	const select = find('sb-select-field')
	const log = record(select, 'change')
	select.options = [{ value: 'a', label: 'Apple' }, { value: 'b', label: 'Banana' }]
	const button = inner(select, 'button')
	equal(button.getAttribute('aria-label'), 'Fruit')
	press(button, 'ArrowDown', 'ArrowDown', 'ArrowDown', 'Enter')
	equal(select.value, 'b')
	button.click()
	equal(button.getAttribute('aria-expanded'), 'true')
	inner(select, '#option-1').click()
	equal(select.value, 'a')
	equal(button.textContent.trim(), 'Apple')
	equal(button.getAttribute('aria-expanded'), 'false')
	equal(log.length, 2)
	button.click()
	button.dispatchEvent(new FocusEvent('blur'))
	equal(button.getAttribute('aria-expanded'), 'false')
})

test('the field names and describes its control', async () => {
	render('<sb-field label="Notes" error error-message="Bad"><textarea></textarea></sb-field>')
	await next(inner('sb-field', 'slot'), 'slotchange')
	const attributes = () => ['aria-label', 'aria-description', 'aria-invalid'].map(name => find('textarea').getAttribute(name))
	equal(attributes(), ['Notes', 'Bad', 'true'])
	inner('sb-field', '.label').click()
	equal(document.activeElement === find('textarea'), true)
	find('sb-field').error = false
	equal(attributes(), ['Notes', null, null])
})

test('the control follows the label and the messages of its component', () => {
	render('<sb-text-field aria-label="First"></sb-text-field><sb-select-field placeholder="Pick"></sb-select-field>')
	const field = find('sb-text-field')
	const input = inner(field, 'input')
	const attributes = () => ['aria-label', 'aria-description', 'aria-invalid'].map(name => input.getAttribute(name))
	equal(attributes(), ['First', null, null])
	Object.assign(field, { label: 'Second', helperText: 'Help', errorMessage: 'Bad' })
	equal(attributes(), ['Second', 'Help', null])
	field.error = true
	equal(attributes(), ['Second', 'Bad', 'true'])
	Object.assign(field, { label: '', helperText: '', error: false })
	equal(attributes(), ['First', null, null])
	find('sb-select-field').label = 'Fruit'
	equal(inner('sb-select-field', 'button').getAttribute('aria-label'), 'Fruit')
})

test('a <label> of the page names the field', async () => {
	const name = tag => inner(tag, 'input, button').getAttribute('aria-label')

	for (const tag of ['sb-text-field', 'sb-search-bar', 'sb-select-field', 'sb-checkbox', 'sb-switch', 'sb-radio-button']) {
		render(`<label for="field">Outer</label><${tag} id="field"></${tag}>`)
		equal([tag, name(tag)], [tag, 'Outer'])
		find(tag).setAttribute('aria-label', 'Own')
		equal([tag, name(tag)], [tag, 'Own'])
		render(`<label>Around <${tag}><option>One</option></${tag}></label>`)
		if (!['sb-checkbox', 'sb-switch', 'sb-radio-button'].includes(tag)) equal([tag, name(tag)], [tag, 'Around'])
	}

	render('<sb-text-field id="field"></sb-text-field>')
	root.insertAdjacentHTML('beforeend', '<label for="field">Late</label>')
	await nextTask()
	equal(name('sb-text-field'), 'Late')
	find('label').firstChild.data = 'Changed'
	await nextTask()
	equal(name('sb-text-field'), 'Changed')

	render('<label for="field">Outer</label><sb-checkbox id="field" label="Own"></sb-checkbox>')
	equal(name('sb-checkbox'), null)
})

test('a <label> around a checkbox toggles it once', () => {
	render('<label><span>Terms</span> <sb-checkbox></sb-checkbox></label>')
	const log = record(root, 'change')
	find('span').click()
	equal(find('sb-checkbox').checked, true)
	inner('sb-checkbox', 'label').click()
	equal(find('sb-checkbox').checked, false)
	equal(log.length, 2)
})

test('the attributes only give the initial state, as in native inputs', async () => {
	render(`<form>
		<sb-text-field value="a"></sb-text-field>
		<sb-checkbox></sb-checkbox>
		<sb-select-field><option value="1">One</option><option value="2">Two</option></sb-select-field>
	</form>`)
	const [text, checkbox, select] = find('form').children
	const state = () => [text.value, checkbox.checked, select.value]
	const change = value => {
		text.setAttribute('value', value)
		checkbox.toggleAttribute('checked', value === '2')
		select.setAttribute('value', value)
	}

	change('2')
	equal(state(), ['2', true, '2'])

	inner(text, 'input').value = 'typed'
	inner(text, 'input').dispatchEvent(new Event('input', { bubbles: true, composed: true }))
	checkbox.click()
	press(inner(select, 'button'), 'ArrowDown', 'ArrowUp', 'Enter')
	equal(state(), ['typed', false, '1'])
	change('1')
	change('2')
	equal(state(), ['typed', false, '1'])

	const reset = next(find('form'), 'reset')
	find('form').reset()
	await reset
	await nextTask()
	equal(state(), ['2', true, '2'])
	change('1')
	equal(state(), ['1', false, '1'])
})

test('select field follows the disabled and selected options', async () => {
	render(`<form><sb-select-field name="fruit">
		<option value="a" selected>Apple</option>
		<option value="b" disabled>Banana</option>
		<option value="c">Cherry</option>
		<optgroup disabled><option value="d">Date</option></optgroup>
	</sb-select-field></form>`)
	const select = find('sb-select-field')
	const button = inner(select, 'button')
	const log = record(select, 'change')
	equal(formData(), { fruit: 'a' })
	button.click()
	inner(select, '#option-2').click()
	equal([select.value, log.length], ['a', 0])
	press(button, 'ArrowDown', 'Enter')
	equal([select.value, log.length], ['c', 1])
	press(button, 'ArrowDown', 'End', 'Enter')
	equal(select.value, 'c')
	select.value = 'b'
	equal(formData(), {})
	find('form').reset()
	await nextTask()
	equal(formData(), { fruit: 'a' })
	find('[value=c]').selected = true
	find('[value=c]').toggleAttribute('selected', true)
	await nextTask()
	equal(select.value, 'c')
	select.options = [{ value: 'x', label: 'X' }, { value: 'y', label: 'Y', selected: true }]
	equal(select.value, 'y')
})

test('typing in the select field moves to the option', () => {
	render('<sb-select-field></sb-select-field>')
	const select = root.firstChild
	const button = inner(select, 'button')
	const labels = ['Apple', 'Banana', 'Blackberry', 'Black currant', 'Água', 'Blueberry']
	select.options = labels.map(label => ({ value: label, label, disabled: label === 'Blueberry' }))
	const typed = (...keys) => {
		press(button, 'Escape', ...keys)
		return inner(select, '.focused').textContent
	}

	equal(typed('b'), 'Banana')
	equal([button.getAttribute('aria-expanded'), select.value], ['true', ''])
	equal(typed('b', 'b'), 'Blackberry')
	equal(typed('b', 'b', 'b', 'b'), 'Banana')
	equal(typed(...'black c'), 'Black currant')
	equal(typed(...'agu'), 'Água')
	equal(typed('z'), '')
	press(button, 'Escape', 'b', 'Enter')
	equal(select.value, 'Banana')
	press(button, 'b', 'ArrowDown', ' ')
	equal(select.value, 'Black currant')
	press(button, ...'app', ' ')
	equal(select.value, 'Apple')
})

test('search bar searches, and clears', () => {
	render('<sb-search-bar value="berry"></sb-search-bar>')
	const log = record(find('sb-search-bar'), 'search', 'input', 'change')
	press(inner('sb-search-bar', 'input'), 'Enter')
	inner('sb-search-bar', 'button').click()
	equal(log, ['search', 'input', 'change'])
	equal(find('sb-search-bar').value, '')
})

test('the button keeps its height while loading', () => {
	const changes = []

	for (const variant of ['filled', 'outline', 'ghost']) {
		for (const size of ['small', 'medium', 'large']) {
			for (const content of ['>Label', ' icon="x">Label', ' icon="x" aria-label="Close">']) {
				render(`<sb-button variant="${variant}" size="${size}"${content}</sb-button>`)
				const button = find('sb-button')
				const { height } = button.getBoundingClientRect()
				button.loading = true
				const change = button.getBoundingClientRect().height - height
				if (Math.abs(change) > 0.5) changes.push(`${variant} ${size}${content} ${change}`)
			}
		}
	}

	equal(changes, [])
})

test('the icon of the search bar follows the theme set on a part of the page', () => {
	render('<div data-theme="dark"><sb-search-bar></sb-search-bar></div>')
	equal(getComputedStyle(inner('sb-search-bar', 'sb-icon')).color, getComputedStyle(inner('sb-search-bar', 'input')).color)
})

for (const [tag, backdrop] of [['sb-modal', '.backdrop'], ['sb-drawer', 'dialog']]) {
	test(`${tag} dispatches close when the user closes it, and survives being moved`, async () => {
		render(`<${tag}><p>Content</p></${tag}>`)
		const element = root.firstChild
		const dialog = inner(element, 'dialog')
		const log = record(element, 'close')

		element.show()
		find('p').click()
		equal(dialog.open, true)

		// What the browser does on Escape
		dialog.close()
		await next(dialog, 'close')
		equal(element.open, false)

		element.show()
		inner(element, backdrop).click()
		equal(element.open, false)
		equal(log.length, 2)
		await next(dialog, 'close')

		element.show()
		root.append(element)
		await next(dialog, 'close')
		equal([element.open, dialog.matches(':modal')], [true, true])

		element.close()
		await next(dialog, 'close')
		equal(log.length, 2)
	})
}

test('pagination changes page', () => {
	render('<sb-pagination total="10" current="5"></sb-pagination>')
	const pagination = root.firstChild
	const log = record(pagination, 'change')
	const pages = [...inner(pagination, 'nav').children].map(element => element.textContent)
	equal(pages, ['', '1', '...', '4', '5', '6', '...', '10', ''])
	inner(pagination, '[data-key=arrow-right]').click()
	equal(pagination.current, 6)
	inner(pagination, '[data-key="10"]').click()
	equal(inner(pagination, '[data-key=arrow-right]').disabled, true)
	equal(log.length, 2)
})

test('pagination fits in narrow screens', () => {
	render('<div style="width: 272px"><sb-pagination total="20" current="8"></sb-pagination></div>')
	equal(find('div').scrollWidth, 272)
})

test('chip dispatches delete, and only the filter toggles', () => {
	render('<sb-chip deletable>A</sb-chip><sb-chip type="filter">B</sb-chip>')
	const [deletable, filter] = root.children
	const log = record(root, 'change')
	const deletions = record(deletable, 'delete')
	inner(deletable, '.chip').click()
	equal(deletions.length, 0)
	inner(deletable, '.delete').click()
	inner(filter, '.chip').click()
	equal([deletions.length, log.length, filter.checked], [1, 1, true])
})

test('the invisible input does not take the hover away from the filter chip', () => {
	render('<sb-chip type="filter">Filter</sb-chip>')
	const { x, y, height } = root.firstChild.getBoundingClientRect()
	equal(root.firstChild.shadowRoot.elementFromPoint(x + 4, y + height / 2).localName, 'span')
})

test('tooltip stays while hovered or focused, and Escape hides it from anywhere', () => {
	render('<sb-tooltip text="Tip"><button>A</button></sb-tooltip>')
	const tooltip = root.firstChild
	const log = record(tooltip, 'show', 'hide')
	tooltip.dispatchEvent(new MouseEvent('mouseenter'))
	find('button').dispatchEvent(new FocusEvent('focusin', { bubbles: true }))
	tooltip.dispatchEvent(new MouseEvent('mouseleave'))
	equal(log, ['show'])
	find('button').dispatchEvent(new FocusEvent('focusout', { bubbles: true }))
	equal(log, ['show', 'hide'])
	tooltip.dispatchEvent(new MouseEvent('mouseenter'))
	press(document.body, 'Escape')
	equal(log, ['show', 'hide', 'show', 'hide'])
	tooltip.dispatchEvent(new MouseEvent('mouseenter'))
	tooltip.remove()
	equal(log.length, 6)
})

test('the pointer can go from the element to its tooltip without leaving it', () => {
	for (const placement of ['top', 'right', 'bottom', 'left']) {
		render(`<div style="padding: 80px"><sb-tooltip text="Tip" placement="${placement}"><button>A</button></sb-tooltip></div>`)
		const tooltip = find('sb-tooltip')
		tooltip.dispatchEvent(new MouseEvent('mouseenter'))
		const [start, end] = [tooltip, inner(tooltip, '.tooltip')].map(element => {
			const { x, y, width, height } = element.getBoundingClientRect()
			return { x: x + width / 2, y: y + height / 2 }
		})
		const steps = Array.from({ length: 21 }, (_, step) => step / 20)
		const outside = steps.filter(step => {
			const hit = document.elementFromPoint(start.x + (end.x - start.x) * step, start.y + (end.y - start.y) * step)
			return !tooltip.contains(hit)
		})
		equal([placement, outside], [placement, []])
	}
})

test('tooltip describes its element, but never over what the page wrote', async () => {
	render(`
		<sb-tooltip text="Tip"><sb-button>A</sb-button></sb-tooltip>
		<sb-tooltip text="Tip"><button aria-description="Own">B</button></sb-tooltip>
	`)
	const [tooltip, other] = root.children
	await next(inner(other, 'slot'), 'slotchange')
	const description = () => inner('sb-button', '.button').getAttribute('aria-description')
	equal(description(), 'Tip')
	tooltip.text = 'New'
	equal(description(), 'New')
	equal(find('button').getAttribute('aria-description'), 'Own')
})

test('progress without a value is indeterminate', () => {
	render('<sb-progress show-label></sb-progress>')
	const indeterminate = () => inner('sb-progress', '.linear').classList.contains('indeterminate')
	equal(indeterminate(), true)
	find('sb-progress').value = 150
	equal([indeterminate(), inner('sb-progress', '.value').textContent], [false, '100%'])
})

test('avatar shows the initials until there is an image', async () => {
	render('<sb-avatar name="ana maria de souza"></sb-avatar>')
	const avatar = root.firstChild
	const image = inner(avatar, 'img')
	const visible = () => [...inner(avatar, '.avatar').children].filter(element => !element.hidden).map(element => element.localName)
	equal([visible(), inner(avatar, '.initials').textContent], [['span'], 'AS'])
	avatar.src = '../demo/favicon.svg'
	equal(visible(), ['span'])
	await next(image, 'load')
	equal(visible(), ['img'])
	avatar.name = 'Bia'
	equal([visible(), inner(avatar, '.initials').textContent], [['img'], 'B'])
	avatar.src = './missing.png'
	await next(image, 'error')
	equal(visible(), ['span'])
	avatar.name = ''
	equal(visible(), ['sb-icon'])
})

test('rating is chosen, cleared, validated and reset with the form', async () => {
	render('<form><sb-rating name="rating" value="2"></sb-rating></form>')
	const rating = find('sb-rating')
	const [first, fourth] = ['1', '4'].map(value => inner(rating, `[value="${value}"]`))
	const log = record(rating, 'input', 'change')
	const values = []
	rating.addEventListener('input', () => values.push(rating.value))
	equal(formData(), { rating: '2' })
	fourth.click()
	equal([formData(), log], [{ rating: '4' }, ['input', 'change']])
	fourth.click()
	equal([formData(), rating.value, fourth.checked, log.length], [{}, 0, false, 4])
	fourth.click()
	press(fourth, 'Delete')
	equal([rating.value, log.length], [0, 8])
	rating.required = true
	equal(rating.validity.valueMissing, true)
	first.click()
	first.click()
	equal([rating.value, rating.checkValidity()], [1, true])
	rating.value = 9
	equal(rating.value, 5)
	equal(values, [4, 0, 4, 0, 1])
	find('form').reset()
	await nextTask()
	equal(formData(), { rating: '2' })
	rating.disabled = true
	fourth.click()
	equal([formData(), rating.value], [{}, 2])
})

test('rating only accepts halves with the step', () => {
	render('<form><sb-rating name="rating" value="2.5" required></sb-rating></form>')
	const rating = find('sb-rating')
	const half = inner(rating, '[value="3.5"]')
	const options = () => [...rating.shadowRoot.querySelectorAll('input')].filter(input => !input.disabled && input.checkVisibility()).length
	equal([rating.step, rating.value, options()], [1, 3, 5])
	rating.step = 0.5
	equal([rating.value, options(), formData()], [2.5, 10, { rating: '2.5' }])
	half.click()
	equal([rating.value, half.checked, rating.checkValidity()], [3.5, true, true])
	rating.value = 0
	equal([rating.value, rating.validity.valueMissing], [0, true])
	rating.setAttribute('step', '0.3')
	equal([rating.step, options()], [1, 5])
})

test('a readonly rating shows decimals and lets the clicks through', () => {
	render('<sb-rating value="3.5" readonly required aria-label="Average"></sb-rating>')
	const rating = root.firstChild
	const stars = inner(rating, '.stars')
	const fills = [...stars.children].map(star => star.style.getPropertyValue('--_fill'))
	equal(fills, ['100%', '100%', '100%', '50%', '0%'])
	equal([rating.value, stars.getAttribute('role'), stars.getAttribute('aria-label')], [3.5, 'img', 'Average: 3.5 / 5'])
	const { x, y } = rating.getBoundingClientRect()
	equal(rating.shadowRoot.elementFromPoint(x + 8, y + 8)?.localName ?? null, 'sb-rating')
	rating.readonly = false
	equal(rating.value, 4)
})

test('the <label> of the page names the rating and moves the focus to the chosen star', () => {
	render('<label for="rating">Taste</label><sb-rating id="rating" value="3"></sb-rating>')
	equal(inner('sb-rating', '.stars').getAttribute('aria-label'), 'Taste')
	find('label').click()
	equal([find('sb-rating').shadowRoot.activeElement?.value, find('sb-rating').value], ['3', 3])
})

// The ends of the scroll, without waiting for the animation
async function scrollerWith(count, width) {
	const items = Array.from({ length: count }, () => `<button style="width: ${width}px">A</button>`).join('')
	render(`<div style="width: 400px"><sb-scroller>${items}</sb-scroller></div>`)
	const scroller = find('sb-scroller')
	const container = inner(scroller, '.items')
	const settle = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
	container.style.scrollBehavior = 'auto'
	await settle()

	return {
		scroller,
		settle,
		buttons: () => ['.previous', '.next'].filter(name => inner(scroller, name).checkVisibility() && !inner(scroller, name).disabled),
		press: async name => {
			inner(scroller, name).focus()
			inner(scroller, name).click()
			await settle()
		},
		// Index of the items that are whole in the visible area
		visible: () => {
			const area = container.getBoundingClientRect()
			return [...scroller.children].flatMap((item, index) => {
				const { left, right } = item.getBoundingClientRect()
				return left >= area.left && right <= area.right ? [index] : []
			})
		}
	}
}

test('the scroller goes through every item, and back', async () => {
	const { scroller, buttons, press, visible } = await scrollerWith(7, 150)
	equal([buttons(), visible()], [['.next'], [0, 1]])
	await press('.next')
	equal([buttons(), visible()], [['.previous', '.next'], [2, 3]])
	await press('.next')
	await press('.next')
	equal([buttons(), visible()], [['.previous'], [5, 6]])
	equal(scroller.shadowRoot.activeElement === inner(scroller, '.previous'), true)
	await press('.previous')
	equal(visible(), [3, 4])
	await press('.previous')
	await press('.previous')
	equal([buttons(), visible()], [['.next'], [0, 1]])
})

test('the scroller shows one item at a time when they have its width', async () => {
	const { scroller, press, visible, settle } = await scrollerWith(3, 400)
	for (const item of scroller.children) item.style.width = '100%'
	await settle()
	const seen = [visible()]
	for (const name of ['.next', '.next', '.previous']) {
		await press(name)
		seen.push(visible())
	}
	equal(seen, [[0], [1], [2], [1]])
})

test('the scroller only has buttons when the items do not fit', async () => {
	const { scroller, buttons, settle } = await scrollerWith(2, 100)
	equal(buttons(), [])
	scroller.append(...Array.from({ length: 4 }, () => scroller.firstChild.cloneNode(true)))
	await settle()
	equal(buttons(), ['.next'])
	scroller.replaceChildren()
	await settle()
	equal(buttons(), [])
})

test('icons can be registered after they are on the page', () => {
	render('<sb-icon name="leaf"></sb-icon>')
	library.registerIcons({ leaf: '<svg id="leaf"></svg>' })
	equal(inner('sb-icon', '#leaf') !== null, true)
})

// WCAG 2.2, 1.4.3 and 1.4.11: 4.5 to 1 for text, and 3 to 1 for what identifies a control
test('texts and controls have enough contrast in both themes', () => {
	const channels = color => {
		const [red, green, blue, alpha = 1] = color.match(/[\d.]+/g).map(Number)
		return { rgb: [red, green, blue], alpha }
	}
	const over = (color, surface) => {
		const { rgb, alpha } = channels(color)
		return `rgb(${rgb.map((channel, index) => channel * alpha + channels(surface).rgb[index] * (1 - alpha))})`
	}
	const luminance = color => {
		const [red, green, blue] = channels(color).rgb
			.map(channel => channel / 255)
			.map(channel => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4)
		return 0.2126 * red + 0.7152 * green + 0.0722 * blue
	}
	const contrast = (first, second) => {
		const [darker, lighter] = [luminance(first), luminance(second)].sort((lower, higher) => lower - higher)
		return (lighter + 0.05) / (darker + 0.05)
	}
	const tones = ['accent', 'positive', 'warning', 'negative']
	const pairs = [
		...tones.flatMap(tone => [
			[tone, 'surface-default'],
			[`${tone}-hover`, 'surface-default'],
			[`${tone}-hover`, `${tone}-soft`]
		]),
		...['default', 'muted', 'placeholder'].map(text => [`text-${text}`, 'surface-default']),
		...['text-default', 'text-muted', 'accent-hover'].map(text => [text, 'surface-soft']),
		['text-default', 'surface-muted'],
		['text-default', 'surface-hover'],
		['text-inverse', 'accent'],
		['text-inverse', 'accent-hover'],
		['control', 'surface-default', 3],
		['rating-outline', 'surface-default', 3]
	]

	const low = ['light', 'dark'].flatMap(theme => {
		render(`<div data-theme="${theme}"></div>`)
		const resolve = name => {
			root.firstChild.style.color = `var(--sb-color-${name})`
			return getComputedStyle(root.firstChild).color
		}
		return pairs
			.filter(([front, back, minimum = 4.5]) => {
				return contrast(resolve(front), over(resolve(back), resolve('surface-default'))) < minimum
			})
			.map(([front, back]) => `${theme}: ${front} on ${back}`)
	})

	equal(low, [])
})

test('the accessibility guide covers every component', async () => {
	const guide = await (await fetch('../docs/accessibility.md')).text()
	const types = await (await fetch('../src/index.d.ts')).text()
	const tags = types.match(/'sb-[\w-]+'/g).map(tag => tag.slice(1, -1))
	equal(tags.filter(tag => !guide.includes(`\`${tag}\``)), [])
})

test('the theme is applied, announced and restored', () => {
	const { getTheme, restoreTheme, setTheme } = library
	const saved = localStorage.getItem('theme')
	const events = []
	const listener = event => events.push(event.detail.theme)
	window.addEventListener('theme-change', listener)

	try {
		setTheme('dark')
		equal(getComputedStyle(document.body).backgroundColor, 'rgb(20, 20, 20)')
		delete document.documentElement.dataset.theme
		restoreTheme()
		setTheme('unknown')
		equal([getTheme(), events], ['dark', ['dark', 'dark']])
	} finally {
		window.removeEventListener('theme-change', listener)
		delete document.documentElement.dataset.theme
		if (saved === null) localStorage.removeItem('theme')
		else localStorage.setItem('theme', saved)
	}
})

run()
