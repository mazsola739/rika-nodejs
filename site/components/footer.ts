import { PORTFOLIO, REPO } from '../content'
import { h } from '../dom'
import { contactDialog } from './contactDialog'
import { externalLink } from './externalLink'
import './Footer.css'

/** Like the footers of my other project pages: years and stack, a joke line, then the links. */
export const footer = () =>
	h(
		'footer',
		{ class: 'footer' },
		h(
			'div',
			{ class: 'footer__inner' },
			h('p', null, '2023–2026 · Node.js, TypeScript, Express, MikroORM, PostgreSQL, Jest'),
			h('p', null, 'Seven weeks, seven modules, and one teapot that answers 418.'),
			// A div, not a p: the Contact me window inside it has headings and paragraphs.
			h(
				'div',
				null,
				externalLink(PORTFOLIO, 'footer__link', 'Portfolio'),
				' · ',
				externalLink(REPO, 'footer__link', 'GitHub'),
				' · ',
				contactDialog(),
			),
		),
	)
