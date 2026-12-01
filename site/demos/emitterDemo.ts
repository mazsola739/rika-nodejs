import { EventEmitter } from '../../module-3/event-emitter'
import { term } from '../components/classNames'
import { button, card, demoTitle, terminal } from '../components/ui'
import { h } from '../dom'
import './EmitterDemo.css'

type Tone = 'call' | 'info' | 'muted'

const TONES = { call: 'green', info: 'ink', muted: 'muted' } as const

export const mountEmitterDemo = () => {
	const emitter = new EventEmitter<{ ping: [count: number] }>()
	const added: ((count: number) => void)[] = []
	let pings = 0

	const empty = h('p', { class: term('muted') }, 'Add a listener, then emit a ping.')
	const screen = h('div', { class: 'terminal__screen emitter-demo__screen' }, empty)
	const count = h('strong', null, '0')
	const off = button({ onclick: () => removeLast() }, 'off (last)')

	/** Shows how many listeners are left; a once listener may have just left. */
	const refresh = () => {
		const listeners = emitter.listenerCount('ping')
		count.textContent = String(listeners)
		off.disabled = listeners === 0
	}

	const write = (text: string, tone: Tone = 'info') => {
		empty.remove()
		screen.append(h('pre', { class: term(TONES[tone]) }, text))
		while (screen.childElementCount > 40) screen.firstElementChild?.remove()
		refresh()
	}

	const add = (once: boolean) => {
		const number = added.length + 1
		const listener = (count: number) =>
			write(`  listener ${number}${once ? ' (once)' : ''} got ping #${count}`, 'call')
		added.push(listener)
		if (once) emitter.once('ping', listener)
		else emitter.on('ping', listener)
		write(`emitter.${once ? 'once' : 'on'}('ping', listener${number})`)
	}

	const emit = () => {
		pings += 1
		write(`emitter.emit('ping', ${pings})`)
		const heard = emitter.emit('ping', pings)
		if (!heard) write('  → false: nobody is listening', 'muted')
		refresh()
	}

	const removeLast = () => {
		const listener = emitter.listeners('ping').at(-1)
		if (!listener) return write('nothing to remove', 'muted')
		emitter.off('ping', listener)
		write(`emitter.off('ping', listener${added.indexOf(listener) + 1})`)
	}

	off.disabled = true
	return card([
		demoTitle(
			'My EventEmitter',
			'Add listeners, then emit. A once listener leaves after its first ping – and, unlike in my 2023 version, it no longer makes the next listener miss its turn.',
		),
		h(
			'div',
			{ class: 'emitter-demo__buttons' },
			button({ onclick: () => add(false) }, '+ on'),
			button({ onclick: () => add(true) }, '+ once'),
			button({ variant: 'primary', onclick: emit }, "emit('ping')"),
			off,
			button(
				{
					variant: 'ghost',
					onclick: () => {
						emitter.removeAllListeners()
						write('emitter.removeAllListeners()')
					},
				},
				'remove all',
			),
		),
		h(
			'p',
			{ class: 'emitter-demo__count', 'aria-live': 'polite' },
			"listenerCount('ping') = ",
			count,
		),
		terminal('events', screen, 'emitter-demo__terminal'),
	])
}
