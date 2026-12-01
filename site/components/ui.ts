import { type ModuleInfo, sourceUrl } from '../content'
import { type Child, h } from '../dom'
import { cx } from './classNames'
import { externalLink } from './externalLink'
import './ui.css'

type ButtonOptions = {
	variant?: 'default' | 'primary' | 'ghost'
	class?: string
	type?: 'button' | 'submit'
	disabled?: boolean
	onclick?: (event: MouseEvent) => void
}

export const button = (
	{ variant = 'default', class: className, type = 'button', ...rest }: ButtonOptions,
	...children: Child[]
) =>
	h('button', { type, class: cx('button', `button--${variant}`, className), ...rest }, ...children)

/** A dark terminal panel, in both themes. */
export const terminal = (title: string | undefined, body: Child, className?: string) =>
	h(
		'div',
		{ class: cx('terminal', className) },
		h(
			'div',
			{ class: 'terminal__bar' },
			h('span', { class: 'terminal__dot terminal__dot--red' }),
			h('span', { class: 'terminal__dot terminal__dot--yellow' }),
			h('span', { class: 'terminal__dot terminal__dot--green' }),
			title && h('span', { class: 'terminal__title' }, title),
		),
		h('div', { class: 'terminal__body' }, body),
	)

export const card = (children: Child, className?: string) =>
	h('div', { class: cx('card', className) }, children)

export const demoTitle = (heading: Child, note?: Child) =>
	h(
		'div',
		{ class: 'demo-title' },
		h('h3', { class: 'demo-title__heading' }, heading),
		note && h('p', { class: 'demo-title__note' }, note),
	)

/** The topics of a module, as small green pills. */
export const topics = (list: string[], className?: string) =>
	h(
		'ul',
		{ class: cx('topics', className), 'aria-label': 'Topics' },
		list.map((topic) => h('li', { class: 'topics__item' }, topic)),
	)

/**
 * One module on its own page: the story, the files, the commands, and the demos.
 * The heading takes the focus when the page opens, so screen readers start there.
 */
export const moduleSection = (info: ModuleInfo, demos: Child) =>
	h(
		'section',
		{
			id: `module-${info.id}`,
			'aria-labelledby': `module-${info.id}-title`,
			class: 'module',
		},
		h(
			'div',
			{ class: 'module__grid' },
			h(
				'div',
				null,
				h('p', { class: 'module__number' }, `Module ${info.id} of 7`),
				h(
					'h1',
					{ id: `module-${info.id}-title`, tabIndex: -1, class: 'module__title' },
					info.title,
				),
				topics(info.topics, 'module__topics'),
				h('p', { class: 'module__summary' }, info.summary),
				h('h3', { class: 'module__heading' }, 'Code'),
				h(
					'ul',
					{ class: 'module__files' },
					info.files.map((file) =>
						h('li', null, externalLink(sourceUrl(file), 'module__file', file)),
					),
				),
				h('h3', { class: 'module__heading' }, 'Run it'),
				h(
					'ul',
					{ class: 'module__commands' },
					info.run.map((command) =>
						h('li', null, h('code', { class: 'module__command' }, command)),
					),
				),
			),
			h('div', { class: 'module__demos' }, demos),
		),
	)
