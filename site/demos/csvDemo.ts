import books from '../../module-3/books.csv?raw'
import { csvHeaders, csvToJsonLines } from '../../module-3/csv'
import { cx, term } from '../components/classNames'
import { card, demoTitle, terminal } from '../components/ui'
import { h, replace } from '../dom'
import './CsvDemo.css'

export const mountCsvDemo = () => {
	const omit = new Set(['Amount'])
	const input = h('textarea', {
		id: 'csv-input',
		value: books.replace(/^\uFEFF/, ''),
		rows: 7,
		spellcheck: false,
		class: 'field csv-demo__input',
	})
	const columns = h('span', { class: 'csv-demo__column-list' })
	const output = h('pre', { class: 'terminal__screen csv-demo__output' })

	// The checkboxes are only built again when the columns change, so a ticked box keeps the focus.
	let shownHeaders = ''
	const showColumns = (headers: string[]) => {
		if (headers.join('\n') === shownHeaders) return
		shownHeaders = headers.join('\n')
		replace(
			columns,
			headers.map((column) =>
				h(
					'label',
					{ class: 'csv-demo__column' },
					h('input', {
						type: 'checkbox',
						checked: omit.has(column),
						onchange: () => {
							if (omit.has(column)) omit.delete(column)
							else omit.add(column)
							convert()
						},
					}),
					column,
				),
			),
		)
	}

	// csvtojson answers async: a newer edit wins over an older answer that comes back late.
	let latest = 0
	const convert = () => {
		const id = ++latest
		const csv = input.value
		Promise.all([csvHeaders(csv), csvToJsonLines(csv, { omit: [...omit] })])
			.then(([headers, lines]) => {
				if (id !== latest) return
				showColumns(headers)
				output.className = cx('terminal__screen csv-demo__output', term('green'))
				replace(output, lines || h('span', { class: term('muted') }, 'No rows yet.'))
			})
			.catch((reason: Error) => {
				if (id !== latest) return
				output.className = cx('terminal__screen csv-demo__output', term('red'))
				replace(output, reason.message)
			})
	}

	input.addEventListener('input', convert)
	convert()

	return card([
		demoTitle(
			'CSV to JSON lines',
			'In Node the file goes through csvtojson as a stream, chunk by chunk; here csvtojson reads the whole text. Edit the CSV – quoted fields with commas work too.',
		),
		h('label', { htmlFor: 'csv-input', class: 'csv-demo__label' }, 'books.csv'),
		input,
		h(
			'fieldset',
			{ class: 'csv-demo__columns' },
			h('legend', { class: 'sr-only' }, 'Columns to leave out'),
			h('span', { class: 'csv-demo__leave' }, 'Leave out:'),
			columns,
		),
		terminal('books.txt', output, 'csv-demo__terminal'),
	])
}
