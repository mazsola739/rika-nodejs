import type { ApiRequest, ApiResponse } from '../../shared/http'
import { cx, term } from '../components/classNames'
import { button, card, demoTitle, terminal } from '../components/ui'
import { h, replace } from '../dom'
import './ApiConsole.css'

export type Example = {
	label: string
	method: string
	path: string
	body?: unknown
	/** For the checkout API: which x-user-id to send ('' = no header). */
	user?: string
}

export type RouteDoc = { method: string; path: string; summary: string }

const STATUS_TEXT: Record<number, string> = {
	200: 'OK',
	201: 'Created',
	204: 'No Content',
	400: 'Bad Request',
	401: 'Unauthorized',
	403: 'Forbidden',
	404: 'Not Found',
	405: 'Method Not Allowed',
	409: 'Conflict',
	418: "I'm a teapot",
	500: 'Internal Server Error',
}

const METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS']

type Options = {
	title: string
	note: string
	/** Sends one request to the API that runs in this tab (the checkout API answers async). */
	send: (request: ApiRequest) => ApiResponse | Promise<ApiResponse>
	reset: () => void
	routes: RouteDoc[]
	examples: Example[]
	/** The x-user-id choices; without it the console sends no such header. */
	users?: { label: string; value: string }[]
}

type Exchange = { request: ApiRequest; response: ApiResponse; ms: number }

const statusTone = (status: number) => (status < 300 ? 'green' : status < 500 ? 'yellow' : 'red')

const placeholder = () => h('p', { class: term('muted') }, 'Pick an example or send a request.')

/** A tiny Postman: pick an example or write a request, send it, read the answer. */
export const mountApiConsole = ({ title, note, send, reset, routes, examples, users }: Options) => {
	const first = examples[0] as Example

	const method = h(
		'select',
		{ id: `${title}-method`, class: 'field api-console__method' },
		METHODS.map((name) => h('option', null, name)),
	)
	method.value = first.method
	const path = h('input', {
		id: `${title}-path`,
		value: first.path,
		spellcheck: false,
		class: 'field api-console__path',
	})
	const body = h('textarea', {
		id: `${title}-body`,
		rows: 2,
		placeholder: 'JSON body (optional)',
		spellcheck: false,
		class: 'field api-console__body',
	})
	const user = users
		? h(
				'select',
				{ id: `${title}-user`, class: 'field api-console__user-select' },
				users.map((option) => h('option', { value: option.value }, option.label)),
			)
		: null
	if (user) user.value = first.user ?? users?.[0]?.value ?? ''
	const screen = h('div', { class: 'terminal__screen api-console__screen', 'aria-live': 'polite' })

	const fitBody = () => {
		body.rows = body.value ? Math.min(8, body.value.split('\n').length + 1) : 2
	}
	body.addEventListener('input', fitBody)

	const show = ({ request, response, ms }: Exchange) =>
		replace(
			screen,
			h(
				'p',
				null,
				h('span', { class: term('muted') }, `${request.method} ${request.path} → `),
				h(
					'strong',
					{ class: term(statusTone(response.status)) },
					`${response.status} ${STATUS_TEXT[response.status] ?? ''}`,
				),
				h('span', { class: term('muted') }, ` · ${ms < 1 ? '<1' : ms.toFixed(0)} ms`),
			),
			Object.entries(response.headers ?? {}).map(([name, value]) =>
				h('p', { class: term('blue') }, `${name}: ${value}`),
			),
			response.body !== undefined &&
				(typeof response.body === 'string'
					? h('iframe', {
							title: 'The HTML answer',
							srcdoc: response.body,
							sandbox: '',
							class: 'api-console__html',
						})
					: h(
							'pre',
							{ class: cx('api-console__json', term('ink')) },
							JSON.stringify(response.body, null, 2),
						)),
		)

	// Only the answer to the latest request is shown, even if an older one comes back later.
	let latest = 0
	const run = async (method: string, path: string, parsedBody: unknown, userId: string) => {
		const request: ApiRequest = {
			method,
			path: path.split('?')[0] || '/',
			headers: users && userId ? { 'x-user-id': userId } : {},
			body: parsedBody,
		}
		const id = ++latest
		const start = performance.now()
		const response = await send(request)
		if (id === latest) show({ request, response, ms: performance.now() - start })
	}

	const load = (example: Example) => {
		method.value = example.method
		path.value = example.path
		body.value = example.body === undefined ? '' : JSON.stringify(example.body, null, 2)
		fitBody()
		if (user && example.user !== undefined) user.value = example.user
		run(example.method, example.path, example.body, user?.value ?? '')
	}

	const form = h(
		'form',
		{ class: 'api-console__form' },
		h(
			'div',
			{ class: 'api-console__line' },
			h('label', { class: 'sr-only', htmlFor: `${title}-method` }, 'Method'),
			method,
			h('label', { class: 'sr-only', htmlFor: `${title}-path` }, 'Path'),
			path,
			button({ type: 'submit', variant: 'primary' }, 'Send'),
		),
		user &&
			h(
				'div',
				{ class: 'api-console__user' },
				h('label', { htmlFor: `${title}-user`, class: 'api-console__user-label' }, 'x-user-id:'),
				user,
			),
		h('label', { htmlFor: `${title}-body`, class: 'sr-only' }, 'JSON body'),
		body,
	)

	form.addEventListener('submit', (event) => {
		event.preventDefault()
		let parsed: unknown
		if (body.value.trim()) {
			try {
				parsed = JSON.parse(body.value)
			} catch {
				latest++
				return show({
					request: { method: method.value, path: path.value, body: body.value },
					response: {
						status: 400,
						body: { data: null, error: { message: 'The body is not valid JSON' } },
					},
					ms: 0,
				})
			}
		}
		run(method.value, path.value, parsed, user?.value ?? '')
	})

	replace(screen, placeholder())
	return card([
		demoTitle(title, note),
		h(
			'fieldset',
			{ class: 'api-console__examples' },
			h('legend', { class: 'sr-only' }, 'Example requests'),
			examples.map((example) =>
				h(
					'button',
					{ type: 'button', class: 'api-console__example', onclick: () => load(example) },
					example.label,
				),
			),
		),
		form,
		terminal('response', screen, 'api-console__terminal'),
		h(
			'div',
			{ class: 'api-console__bottom' },
			h(
				'details',
				{ class: 'api-console__routes' },
				h('summary', { class: 'api-console__routes-toggle' }, 'All endpoints'),
				h(
					'ul',
					{ class: 'api-console__route-list' },
					routes.map((route) =>
						h(
							'li',
							{ class: 'api-console__route' },
							h('code', { class: 'api-console__route-method' }, route.method),
							h('code', { class: 'api-console__route-path' }, route.path),
							h('span', { class: 'api-console__route-summary' }, route.summary),
						),
					),
				),
			),
			button(
				{
					variant: 'ghost',
					onclick: () => {
						reset()
						latest++
						replace(screen, placeholder())
					},
				},
				'Reset the data',
			),
		),
	])
}
