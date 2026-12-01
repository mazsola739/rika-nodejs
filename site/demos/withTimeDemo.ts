import { randomBetween } from '../../module-1/random'
import { fetchPost, type Post, WithTime } from '../../module-3/with-time'
import { term } from '../components/classNames'
import { button, card, demoTitle, terminal } from '../components/ui'
import { h } from '../dom'
import './WithTimeDemo.css'

export const mountWithTimeDemo = () => {
	const placeholder = () => h('p', { class: term('muted') }, 'The events appear here.')
	const screen = h(
		'div',
		{ class: 'terminal__screen with-time-demo__screen', 'aria-live': 'polite' },
		placeholder(),
	)

	const write = (event: string, text = '') =>
		screen.append(
			h(
				'p',
				null,
				h('span', { class: term(event === 'error' ? 'red' : 'yellow') }, `'${event}'`.padEnd(8)),
				' ',
				h('span', { class: term('ink') }, text),
			),
		)

	const run = async () => {
		fetchButton.disabled = true
		fetchButton.textContent = 'Fetching…'
		screen.replaceChildren()

		const withTime = new WithTime<Post>()
		withTime.on('begin', () => write('begin', 'About to execute'))
		withTime.on('end', (ms) => write('end', `Done with execute in ${ms} ms`))
		withTime.on('data', (post) => write('data', `post #${post.id}: “${post.title}”`))
		withTime.on('error', (error) => write('error', error.message))

		await withTime.execute(fetchPost, randomBetween(1, 100)).catch(() => {})
		fetchButton.disabled = false
		fetchButton.textContent = 'Fetch a random post'
	}

	const fetchButton = button({ variant: 'primary', onclick: run }, 'Fetch a random post')

	return card([
		demoTitle(
			'WithTime',
			'WithTime extends my EventEmitter: it runs an async function – here a request to the JSONPlaceholder fake API – and reports with events.',
		),
		fetchButton,
		terminal('with-time', screen, 'with-time-demo__terminal'),
	])
}
