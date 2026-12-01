/**
 * The project page: plain DOM, no framework. It builds the header, the overview and the footer
 * once; a task page is built the first time it is opened and then only hidden, so its REPL
 * history or API data are still there when the visitor comes back to it.
 */
import { externalLink } from './components/externalLink'
import { footer } from './components/footer'
import { themeToggle } from './components/themeToggle'
import { moduleSection, topics } from './components/ui'
import { type ModuleInfo, modules, PORTFOLIO, REPO } from './content'
import { mountCheckoutConsole } from './demos/checkoutConsole'
import { mountCsvDemo } from './demos/csvDemo'
import { mountDatabaseDemo } from './demos/databaseDemo'
import { mountEmitterDemo } from './demos/emitterDemo'
import { mountHolidaysDemo } from './demos/holidaysDemo'
import { mountMonitorDemo } from './demos/monitorDemo'
import { mountReplDemo } from './demos/replDemo'
import { mountUsersConsole } from './demos/usersConsole'
import { mountWithTimeDemo } from './demos/withTimeDemo'
import { type Child, h } from './dom'
import { moduleHref, overviewHref, parseHash, type Route, routeKey } from './route'
import './index.css'
import './App.css'

const SITE_TITLE = 'Node.js Mentoring – Rika'

const DEMOS: Record<number, () => Child> = {
	1: mountReplDemo,
	2: mountMonitorDemo,
	3: () => [mountEmitterDemo(), mountWithTimeDemo(), mountCsvDemo()],
	4: mountHolidaysDemo,
	5: mountUsersConsole,
	6: mountCheckoutConsole,
	7: mountDatabaseDemo,
}

/** A tab for the overview and for every task; the active one is marked on every page change. */
const tabs = [
	{ route: { page: 'overview' } as Route, link: h('a', { href: overviewHref }, 'All tasks') },
	...modules.map((info) => ({
		route: { page: 'module', id: info.id } as Route,
		link: h(
			'a',
			{ href: moduleHref(info.id) },
			h('span', { class: 'header__tab-number' }, String(info.id)),
			// Only the numbers fit on a narrow screen; screen readers always get the name.
			h('span', { class: 'header__tab-name' }, `· ${info.short}`),
		),
	})),
]

const header = () =>
	h(
		'header',
		{ class: 'header' },
		h(
			'div',
			{ class: 'header__bar' },
			h(
				'a',
				{ href: overviewHref, class: 'header__logo' },
				h('span', { class: 'header__prompt' }, '>_'),
				' rika-nodejs',
			),
			externalLink(PORTFOLIO, 'header__link header__link--first', 'Portfolio'),
			externalLink(REPO, 'header__link', 'GitHub'),
			themeToggle(),
		),
		h(
			'nav',
			{ 'aria-label': 'Tasks', class: 'header__nav' },
			h(
				'ul',
				{ class: 'header__tabs' },
				tabs.map(({ link }) => h('li', null, link)),
			),
		),
	)

const intro = () =>
	h(
		'div',
		{ class: 'intro' },
		h('h1', { id: 'overview-title', tabIndex: -1, class: 'intro__title' }, 'Node.js Mentoring'),
		h(
			'p',
			{ class: 'intro__text' },
			'My homework from a Node.js mentoring program in autumn 2023: seven tasks, from a REPL to a database. Open a task: most of the code ',
			h('strong', null, 'runs right here in your browser'),
			'.',
		),
		h(
			'div',
			{ class: 'intro__links' },
			externalLink(REPO, 'intro__link intro__link--primary', 'Source code'),
		),
	)

const moduleCard = (info: ModuleInfo) =>
	h(
		'a',
		{ href: moduleHref(info.id), class: 'task-card' },
		h(
			'div',
			{ class: 'task-card__top' },
			h('span', { class: 'task-card__number' }, `Module ${info.id}`),
			h('span', { 'aria-hidden': 'true', class: 'task-card__arrow' }, '→'),
		),
		h('h2', { class: 'task-card__title' }, info.title),
		// On a phone the card is just the title, the topics and the demo: the module page tells the rest.
		h('p', { class: 'task-card__summary' }, info.summary),
		topics(info.topics, 'task-card__topics'),
		h(
			'p',
			{ class: 'task-card__demo' },
			h('span', { class: 'task-card__play' }, '▶'),
			` ${info.demo}`,
		),
	)

const overview = () =>
	h(
		'div',
		null,
		intro(),
		h('section', { 'aria-label': 'The tasks', class: 'tasks' }, modules.map(moduleCard)),
	)

/** Previous task · all tasks · next task, at the bottom of a task page. */
const pager = (id: number) => {
	const previous = modules.find((info) => info.id === id - 1)
	const next = modules.find((info) => info.id === id + 1)
	return h(
		'nav',
		{ 'aria-label': 'Other tasks', class: 'pager' },
		previous
			? h(
					'a',
					{ href: moduleHref(previous.id), class: 'pager__link' },
					h('span', { class: 'pager__label' }, `← Module ${previous.id}`),
					h('span', { class: 'pager__title' }, previous.title),
				)
			: h('span', { class: 'pager__space' }),
		h('a', { href: overviewHref, class: 'pager__all' }, 'All tasks'),
		next
			? h(
					'a',
					{ href: moduleHref(next.id), class: 'pager__link pager__link--next' },
					h('span', { class: 'pager__label' }, `Module ${next.id} →`),
					h('span', { class: 'pager__title' }, next.title),
				)
			: h('span', { class: 'pager__space' }),
	)
}

const main = h('main', { id: 'main', tabIndex: -1, class: 'main' })
const overviewPage = overview()
const modulePages = new Map<number, HTMLElement>()
main.append(overviewPage)

const root = document.getElementById('root') as HTMLElement
root.replaceChildren(
	h(
		'button',
		{
			type: 'button',
			class: 'skip-link',
			onclick: () => main.focus(),
		},
		'Skip to the content',
	),
	header(),
	main,
	footer(),
)

let currentKey = ''

const render = () => {
	const route = parseHash(window.location.hash)
	const key = routeKey(route)

	for (const { route: tabRoute, link } of tabs) {
		const active = routeKey(tabRoute) === key
		link.className = active ? 'header__tab header__tab--active' : 'header__tab'
		if (active) link.setAttribute('aria-current', 'page')
		else link.removeAttribute('aria-current')
	}

	overviewPage.hidden = route.page !== 'overview'
	if (route.page === 'module' && !modulePages.has(route.id)) {
		const info = modules.find((item) => item.id === route.id) as ModuleInfo
		const page = h('div', null, moduleSection(info, DEMOS[info.id]?.()), pager(info.id))
		modulePages.set(info.id, page)
		// The pages stay in the order of the modules, like the tabs.
		const after = [...modulePages.entries()]
			.filter(([id]) => id > info.id)
			.sort(([a], [b]) => a - b)
		main.insertBefore(page, after[0]?.[1] ?? null)
	}
	for (const [id, page] of modulePages) page.hidden = !(route.page === 'module' && route.id === id)

	const firstPage = currentKey === ''
	const newPage = key !== currentKey
	currentKey = key
	const info = route.page === 'module' ? modules.find((item) => item.id === route.id) : undefined
	document.title = info ? `Module ${info.id} · ${info.title} – ${SITE_TITLE}` : SITE_TITLE

	// An in-page anchor (e.g. #main) scrolls to its element.
	const target =
		window.location.hash.length > 1 && document.getElementById(window.location.hash.slice(1))
	if (target) return target.scrollIntoView()
	if (!newPage) return

	// A new page starts at the top. 'instant': it should not glide up from where the last one was left.
	window.scrollTo({ top: 0, behavior: 'instant' })
	// After a change of page (not on the first load), the focus moves to the new heading.
	if (!firstPage) {
		document
			.getElementById(info ? `module-${info.id}-title` : 'overview-title')
			?.focus({ preventScroll: true })
	}
}

window.addEventListener('hashchange', render)
render()
