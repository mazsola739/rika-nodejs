import {
	type Country,
	createHolidayService,
	type PublicHolidayShort,
	SUPPORTED_COUNTRIES,
} from '../../module-4/holidays'
import { cx } from '../components/classNames'
import { card, demoTitle } from '../components/ui'
import { h, replace } from '../dom'
import './HolidaysDemo.css'

const service = createHolidayService()
const YEAR = new Date().getFullYear()

const NAMES: Record<Country, string> = {
	GB: 'United Kingdom',
	FR: 'France',
	DE: 'Germany',
	NL: 'Netherlands',
}

type Answer = { today: boolean; next: PublicHolidayShort[]; year: PublicHolidayShort[] }

const formatDate = (date: string) =>
	new Date(`${date}T12:00:00`).toLocaleDateString('en-GB', {
		weekday: 'short',
		day: 'numeric',
		month: 'short',
		year: 'numeric',
	})

const muted = (...text: string[]) => h('span', { class: 'holidays__muted' }, ...text)

export const mountHolidaysDemo = () => {
	let country: Country = 'NL'
	let showYear = false
	let answer: Answer | null = null
	let latest = 0

	const result = h('div', { class: 'holidays__result', 'aria-live': 'polite' })

	const buttons = SUPPORTED_COUNTRIES.map((code) =>
		h(
			'button',
			{ type: 'button', onclick: () => load(code) },
			`${code} `,
			h('span', { class: 'holidays__country-name' }, `· ${NAMES[code]}`),
		),
	)

	const yearBox = h('input', {
		type: 'checkbox',
		onchange: () => {
			showYear = yearBox.checked
			show()
		},
	})

	const show = () => {
		buttons.forEach((button, index) => {
			const on = SUPPORTED_COUNTRIES[index] === country
			button.setAttribute('aria-pressed', String(on))
			button.className = cx('holidays__country', on && 'holidays__country--on')
		})
		result.setAttribute('aria-busy', String(answer === null))
		if (!answer) return replace(result, h('p', { class: 'holidays__muted' }, 'Asking Nager.Date…'))

		const list = showYear ? answer.year : answer.next
		replace(
			result,
			h(
				'p',
				{ class: 'holidays__today' },
				muted(`checkIfTodayIsPublicHoliday('${country}') →`),
				' ',
				h('strong', { class: 'holidays__value' }, String(answer.today)),
				muted(answer.today ? ' – enjoy the day off!' : ' – a normal day.'),
			),
			h(
				'div',
				{ class: 'holidays__bar' },
				h(
					'p',
					{ class: 'holidays__call' },
					showYear
						? `getListOfPublicHolidays(${YEAR}, '${country}')`
						: `getNextPublicHolidays('${country}')`,
				),
				h('label', { class: 'holidays__year' }, yearBox, `all of ${YEAR}`),
			),
			list.length === 0
				? h(
						'p',
						{ class: 'holidays__muted holidays__empty' },
						'No holidays came back – the API may be unreachable right now.',
					)
				: h(
						'ul',
						{ class: 'holidays__list' },
						list.map((holiday) =>
							h(
								'li',
								{ class: 'holidays__item' },
								h(
									'span',
									null,
									holiday.name,
									holiday.localName !== holiday.name && muted(` · ${holiday.localName}`),
								),
								h(
									'time',
									{ dateTime: holiday.date, class: 'holidays__date' },
									formatDate(holiday.date),
								),
							),
						),
					),
		)
	}

	// A newer choice wins over an older answer that comes back late.
	const load = (code: Country) => {
		const id = ++latest
		country = code
		answer = null
		show()
		Promise.all([
			service.checkIfTodayIsPublicHoliday(code),
			service.getNextPublicHolidays(code),
			service.getListOfPublicHolidays(YEAR, code),
		]).then(([today, next, year]) => {
			if (id !== latest) return
			answer = { today, next, year }
			show()
		})
	}

	load(country)
	return card([
		demoTitle(
			'Public holidays',
			'The service from module 4 (Axios), calling the live Nager.Date API from your browser.',
		),
		h(
			'fieldset',
			{ class: 'holidays__countries' },
			h('legend', { class: 'sr-only' }, 'Country'),
			buttons,
		),
		result,
	])
}
