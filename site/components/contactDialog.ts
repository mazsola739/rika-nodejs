import axios from 'axios'
import { h } from '../dom'
import { button } from './ui'
import './ContactDialog.css'

// Web3Forms (https://web3forms.com) sends the message to me by e-mail. The key is public: it can
// only send messages to my own inbox. The same form is on my other project pages.
const CONTACT_KEY = '8674bf2a-c248-426a-aed4-379fa983cb34'
const CONTACT_URL = 'https://api.web3forms.com/submit'

type Status = 'idle' | 'sending' | 'sent' | 'failed'

const STATUS_TEXT: Record<Status, string> = {
	idle: '',
	sending: '',
	sent: "Thank you! Your message is on its way, I'll write back soon.",
	failed: "Sorry, the message couldn't be sent. Please try again a bit later.",
}

/** The "Contact me" link of the footer and its window with a short message form. */
export const contactDialog = () => {
	const status = h('p', { role: 'status', class: 'contact__status' })
	const send = button(
		{ type: 'submit', variant: 'primary', class: 'contact__send' },
		'Send message',
	)

	const setStatus = (next: Status) => {
		status.textContent = STATUS_TEXT[next]
		send.disabled = next === 'sending'
		send.textContent = next === 'sending' ? 'Sending…' : 'Send message'
	}

	const field = (label: string, control: HTMLElement) =>
		h('label', { class: 'contact__field' }, label, control)

	const form = h(
		'form',
		{ class: 'contact__form' },
		field(
			'Name',
			h('input', {
				name: 'name',
				required: true,
				maxLength: 100,
				autocomplete: 'name',
				class: 'contact__input',
			}),
		),
		field(
			'E-mail',
			h('input', {
				name: 'email',
				type: 'email',
				required: true,
				maxLength: 200,
				autocomplete: 'email',
				class: 'contact__input',
			}),
		),
		field(
			'Message',
			h('textarea', {
				name: 'message',
				required: true,
				maxLength: 5000,
				rows: 5,
				class: 'contact__input',
			}),
		),
		// People don't see it, spam bots tick it.
		h('input', {
			type: 'checkbox',
			name: 'botcheck',
			tabIndex: -1,
			autocomplete: 'off',
			'aria-hidden': 'true',
			hidden: true,
		}),
		send,
		status,
		h(
			'p',
			{ class: 'contact__note' },
			'Your message reaches my inbox through Web3Forms. I only use your name and e-mail address to write back to you.',
		),
	)

	form.addEventListener('submit', async (event) => {
		event.preventDefault()
		const message = Object.fromEntries(new FormData(form))
		setStatus('sending')
		try {
			const { data } = await axios.post<{ success?: boolean }>(CONTACT_URL, {
				...message,
				access_key: CONTACT_KEY,
				subject: `Node.js Mentoring: a message from ${String(message.name)}`,
				from_name: 'Node.js Mentoring contact form',
			})
			if (!data.success) throw new Error('Not sent')
			form.reset()
			setStatus('sent')
		} catch {
			setStatus('failed')
		}
	})

	const dialog = h(
		'dialog',
		{ 'aria-labelledby': 'contact-title', class: 'contact' },
		h(
			'div',
			{ class: 'contact__top' },
			h(
				'div',
				null,
				h('h2', { id: 'contact-title', class: 'contact__title' }, 'Get in touch'),
				h('p', { class: 'contact__lead' }, "Write me a message and I'll write back."),
			),
			h(
				'button',
				{
					type: 'button',
					'aria-label': 'Close',
					class: 'contact__close',
					onclick: () => dialog.close(),
				},
				'✕',
			),
		),
		form,
	)
	// A click on the backdrop lands on the dialog itself, not on its content.
	dialog.addEventListener('click', (event) => {
		if (event.target === dialog) dialog.close()
	})

	const open = h(
		'button',
		{
			type: 'button',
			class: 'contact__open',
			onclick: () => {
				setStatus('idle')
				dialog.showModal()
			},
		},
		'Contact me',
	)

	return [open, dialog]
}
