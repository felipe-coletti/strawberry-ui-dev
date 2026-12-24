const tests = []

export const root = document.getElementById('root')

export function test(name, callback) {
	tests.push({ name, callback })
}

export function equal(actual, expected) {
	const [received, wanted] = [actual, expected].map(value => JSON.stringify(value))
	if (received !== wanted) throw new Error(`expected ${wanted}, got ${received}`)
}

// Runs in order, since the tests share the page. The result is in the list and in the title
export async function run() {
	let failed = 0

	for (const { name, callback } of tests) {
		const item = document.createElement('li')
		root.replaceChildren()

		try {
			await callback()
			item.textContent = `ok: ${name}`
		} catch (error) {
			failed++
			item.textContent = `FAILED: ${name}: ${error.message}`
			item.style.color = 'var(--sb-color-negative)'
			console.error(name, error)
		}

		document.getElementById('results').append(item)
	}

	root.replaceChildren()
	document.title = failed ? `${failed} of ${tests.length} failed` : `${tests.length} passed`
}
