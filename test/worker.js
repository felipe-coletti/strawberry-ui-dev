// A worker has no DOM, just like a server
import('../src/index.js')
	.then(library => postMessage(typeof library.Button))
	.catch(error => postMessage(error.message))
