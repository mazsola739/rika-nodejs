import { type Child, h } from '../dom'

/** A link to another site: it opens in a new tab, and screen readers are told so. */
export const externalLink = (href: string, className: string, ...children: Child[]) =>
	h(
		'a',
		{ href, target: '_blank', rel: 'noreferrer', class: className },
		...children,
		h('span', { class: 'sr-only' }, ' (opens in a new tab)'),
	)
