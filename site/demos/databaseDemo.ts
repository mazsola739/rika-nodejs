// The entity files as text: the page shows them, it does not run them (the decorators need Node).
import cartEntity from '../../module-7/entities/cart.entity.ts?raw'
import orderEntity from '../../module-7/entities/order.entity.ts?raw'
import { cx, term } from '../components/classNames'
import { card, demoTitle, terminal } from '../components/ui'
import { h } from '../dom'
import './DatabaseDemo.css'

const LAYERS = [
	['Router', 'routes.ts → Express routes', 'same'],
	['Middleware', 'x-user-id check, Joi validation', 'same'],
	['Controller', 'route handler → { data, error }', 'same'],
	['Service', 'carts, totals, orders', 'same'],
	['Store', 'CheckoutStore interface', 'memory → PostgreSQL (MikroORM)'],
] as const

/** Without the imports: the classes are the interesting part. */
const withoutImports = (source: string) =>
	source.replace(/^import[\s\S]*?from '[^']+'\n/gm, '').trim()

const span = (tone: Parameters<typeof term>[0], text: string) =>
	h('span', { class: term(tone) }, text)

const code = (source: string) =>
	h(
		'pre',
		{ class: cx('terminal__screen database-demo__code', term('ink')) },
		withoutImports(source),
	)

export const mountDatabaseDemo = () => [
	card([
		demoTitle(
			'One layer changes',
			'Module 7 swaps one layer. The checkout tests run twice – once on each store – and pass on both.',
		),
		h(
			'div',
			{ class: 'database-demo__table-wrap' },
			h(
				'table',
				{ class: 'database-demo__table' },
				h(
					'thead',
					null,
					h(
						'tr',
						null,
						h('th', null, 'Layer'),
						h('th', null, 'What it does'),
						h('th', null, 'Module 6 → 7'),
					),
				),
				h(
					'tbody',
					null,
					LAYERS.map(([layer, what, change]) =>
						h(
							'tr',
							null,
							h('td', { class: 'database-demo__layer' }, layer),
							h('td', { class: 'database-demo__muted' }, what),
							h(
								'td',
								{ class: change === 'same' ? 'database-demo__muted' : 'database-demo__change' },
								change,
							),
						),
					),
				),
			),
		),
		terminal(
			'npm test -- module-6',
			h(
				'pre',
				{ class: cx('terminal__screen', term('ink')) },
				'PASS module-6/checkout-api.test.ts\n',
				span('green', '  ✓'),
				' checkout API in memory (module 6) › …      ',
				span('muted', '14 tests'),
				'\n',
				span('green', '  ✓'),
				' checkout API in PostgreSQL (module 7) › …  ',
				span('muted', '14 tests'),
				'\n',
				span('green', '  ✓'),
				' the browser dispatcher › answers exactly like the Express app',
			),
			'database-demo__terminal',
		),
	]),

	card([
		demoTitle(
			'The entities',
			'MikroORM entities with decorators, as in my 2023 draft; a migration makes the tables in PostgreSQL. Carts point to users, items to products; an order keeps a copy of the products as they were, so a later price change does not rewrite old orders. A partial unique index allows only one active cart per user.',
		),
		terminal('module-7/entities/cart.entity.ts', code(cartEntity)),
		terminal('module-7/entities/order.entity.ts', code(orderEntity), 'database-demo__terminal'),
	]),

	card([
		demoTitle(
			'Run it',
			'A database cannot run in a browser tab, so this one runs on your computer: PostgreSQL in Docker, then the API. The server runs the migrations and fills an empty database with the seed data.',
		),
		terminal(
			'terminal',
			h(
				'pre',
				{ class: cx('terminal__screen', term('ink')) },
				span('muted', '# PostgreSQL 17 in Docker, on port 5432\n'),
				span('green', '$'),
				' npm run module-7:db\n',
				span('muted', '# the checkout API on http://localhost:3030\n'),
				span('green', '$'),
				' npm run module-7',
			),
		),
	]),
]
