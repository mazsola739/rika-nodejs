export const REPO = 'https://github.com/mazsola739/rika-nodejs'
export const PORTFOLIO = 'https://mazsola739.github.io/mazsola739/'

export const sourceUrl = (path: string) => `${REPO}/blob/main/${path}`

export type ModuleInfo = {
	id: number
	title: string
	/** The label of the tab. */
	short: string
	/** What can be tried on the page, for the card. */
	demo: string
	topics: string[]
	summary: string
	files: string[]
	run: string[]
}

export const modules: ModuleInfo[] = [
	{
		id: 1,
		title: 'Node.js introduction',
		short: 'Introduction',
		demo: 'Try the REPL',
		topics: ['nvm', 'REPL', 'inspector'],
		summary:
			'Installing Node with a version manager, debugging with the inspector, and extending the REPL. My REPL got a .random command that picks a whole number between two numbers.',
		files: ['module-1/random.ts', 'module-1/repl.ts'],
		run: ['npm run module-1'],
	},
	{
		id: 2,
		title: 'The standard library',
		short: 'Standard library',
		demo: 'Feed the parser your own output',
		topics: ['child_process', 'os', 'fs'],
		summary:
			'An activity monitor: it asks the operating system for the most CPU-hungry process (PowerShell on Windows, ps on macOS and Linux), refreshes one terminal line every second and writes it to a log file every minute.',
		files: ['module-2/processes.ts', 'module-2/monitor.ts'],
		run: ['npm run module-2'],
	},
	{
		id: 3,
		title: 'EventEmitter, Buffer & Streams',
		short: 'Events & streams',
		demo: 'Three playgrounds',
		topics: ['events', 'streams', 'Buffer'],
		summary:
			'My own EventEmitter, a WithTime class that times an async call with events, and a CSV-to-JSON converter: csvtojson as a Transform stream between a file read stream and a write stream, so the file goes through chunk by chunk instead of being read whole.',
		files: [
			'module-3/event-emitter.ts',
			'module-3/with-time.ts',
			'module-3/csv.ts',
			'module-3/csv-to-json.ts',
		],
		run: ['npm run module-3:events', 'npm run module-3:time', 'npm run module-3:csv'],
	},
	{
		id: 4,
		title: 'Testing',
		short: 'Testing',
		demo: 'Live holidays from Nager.Date',
		topics: ['Jest', 'mocks', 'supertest'],
		summary:
			'A small Axios service for the Nager.Date public holidays API, with Jest unit tests, a fake Axios client, and supertest end-to-end tests against the live API.',
		files: ['module-4/holidays.ts', 'module-4/holidays.test.ts', 'module-4/nager-date.e2e.test.ts'],
		run: ['npm run module-4 NL', 'npm run test:e2e'],
	},
	{
		id: 5,
		title: 'Network',
		short: 'Network',
		demo: 'An API console',
		topics: ['node:http', 'REST', 'HATEOAS'],
		summary:
			'A REST API for users and their hobbies on plain node:http: routing, status codes, OPTIONS and 405, a Cache-Control header for the hobbies and links between the resources – all by hand.',
		files: ['module-5/users-api.ts', 'module-5/users-repository.ts', 'module-5/server.ts'],
		run: ['npm run module-5'],
	},
	{
		id: 6,
		title: 'Express & layered architecture',
		short: 'Express',
		demo: 'An API console with auth and Joi',
		topics: ['Express 4', 'middleware', 'Joi'],
		summary:
			'A checkout service: products, one cart per user, orders. Router → middleware (the x-user-id header, Joi validation) → controller → service → store, with an OpenAPI description.',
		files: [
			'module-6/routes.ts',
			'module-6/app.ts',
			'module-6/checkout-service.ts',
			'module-6/store.ts',
			'module-6/openapi.yaml',
		],
		run: ['npm run module-6'],
	},
	{
		id: 7,
		title: 'Databases',
		short: 'Databases',
		demo: 'The entities and the layers',
		topics: ['PostgreSQL', 'MikroORM', 'migrations'],
		summary:
			'The checkout service of module 6 with a real database: only the store is replaced, the routes, middleware and service stay the same. With MikroORM entities, a migration, seed data and PostgreSQL in Docker.',
		files: [
			'module-7/entities/cart.entity.ts',
			'module-7/entities/order.entity.ts',
			'module-7/migrations/Migration20261201180820.ts',
			'module-7/orm-store.ts',
			'module-7/orm-store.test.ts',
			'module-7/docker-compose.yml',
		],
		run: ['npm run module-7:db', 'npm run module-7'],
	},
]
