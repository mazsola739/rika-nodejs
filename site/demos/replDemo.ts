import { describeRandom, HELP, random } from '../../module-1/random'
import { term } from '../components/classNames'
import { terminal } from '../components/ui'
import { h } from '../dom'
import './ReplDemo.css'

type Line = { kind: 'in' | 'out' | 'error'; text: string }

const TONES = { in: 'ink', out: 'green', error: 'red' } as const

const COMMANDS = [
	'.clear    Clear the screen',
	'.help     Print this help message',
	`.random   ${HELP}`,
].join('\n')

/** What the REPL answers. Only the commands work here – the real REPL also runs JavaScript. */
const answer = (input: string): Line | 'clear' | null => {
	const [command = '', ...rest] = input.trim().split(/\s+/)
	if (command === '') return null
	if (command === '.random') return { kind: 'out', text: describeRandom(random(rest.join(' '))) }
	if (command === '.help') return { kind: 'out', text: COMMANDS }
	if (command === '.clear') return 'clear'
	return {
		kind: 'error',
		text: 'On this page only .random, .help and .clear work – the real REPL (npm run module-1) runs any JavaScript too.',
	}
}

export const mountReplDemo = () => {
	const screen = h('div', { class: 'terminal__screen repl-demo__screen', 'aria-live': 'polite' })
	const input = h('input', {
		value: '.random 1 100',
		'aria-label': 'REPL command, for example .random 1 100',
		spellcheck: false,
		autocomplete: 'off',
		class: 'repl-demo__input',
		placeholder: '.random 1 100',
	})
	const history: string[] = []
	let cursor = -1

	const print = (line: Line) => {
		screen.append(
			h(
				'pre',
				{ class: `repl-demo__line ${term(TONES[line.kind])}` },
				line.kind === 'in' ? `> ${line.text}` : line.text,
			),
		)
		while (screen.childElementCount > 60) screen.firstElementChild?.remove()
		screen.scrollTo({ top: screen.scrollHeight })
	}

	const form = h(
		'form',
		{ class: 'repl-demo__form' },
		h('span', { 'aria-hidden': 'true', class: term('yellow') }, '>'),
		input,
		h('button', { type: 'submit', class: 'repl-demo__enter' }, 'Enter ↵'),
	)

	form.addEventListener('submit', (event) => {
		event.preventDefault()
		const text = input.value
		const result = answer(text)
		if (text.trim()) history.unshift(text)
		history.splice(30)
		cursor = -1
		input.value = ''

		if (result === 'clear') return screen.replaceChildren()
		print({ kind: 'in', text })
		if (result) print(result)
	})

	// Up and down walk through the earlier commands, like in a real terminal.
	input.addEventListener('keydown', (event) => {
		if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return
		event.preventDefault()
		cursor = Math.max(-1, Math.min(history.length - 1, cursor + (event.key === 'ArrowUp' ? 1 : -1)))
		input.value = cursor === -1 ? '' : (history[cursor] ?? '')
	})

	print({ kind: 'out', text: HELP })
	return terminal('node:repl', [screen, form])
}
