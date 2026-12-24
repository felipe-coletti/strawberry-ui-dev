import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, join, normalize, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('..', import.meta.url))

const TYPES = {
	'.css': 'text/css',
	'.html': 'text/html',
	'.js': 'text/javascript'
}

// Static server for the demo and the tests: browsers don't load ES modules from file://
export function serve(port = 0) {
	const server = createServer(async (request, response) => {
		const { pathname } = new URL(request.url, 'http://localhost')

		if (pathname === '/') {
			response.writeHead(302, { location: '/demo/' }).end()
			return
		}

		try {
			const path = normalize(join(ROOT, decodeURIComponent(pathname), pathname.endsWith('/') ? 'index.html' : ''))
			if (!path.startsWith(ROOT.endsWith(sep) ? ROOT : ROOT + sep)) throw new Error('Outside the root')

			const content = await readFile(path)
			response.writeHead(200, { 'content-type': `${TYPES[extname(path)] ?? 'application/octet-stream'}; charset=utf-8` })
			response.end(content)
		} catch {
			response.writeHead(404).end('Not found')
		}
	})

	return new Promise(resolve => server.listen(port, '127.0.0.1', () => resolve(server)))
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
	const server = await serve(Number(process.env.PORT) || 3000)
	console.log(`http://localhost:${server.address().port}`)
}
