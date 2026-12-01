import csv from 'csvtojson'
import { createReadStream, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { Readable } from 'node:stream'
import { text } from 'node:stream/consumers'
import { csvHeaders, csvOptions, csvToJsonLines } from './csv'

const BOOKS = join(__dirname, 'books.csv')

/** The JSON objects of a JSON-lines text, whatever line endings it has. */
const rows = (lines: string) =>
	lines
		.split(/\r?\n/)
		.filter(Boolean)
		.map((line) => JSON.parse(line) as unknown)

describe('csvToJsonLines', () => {
	it('writes one JSON object per line, without the omitted column, BOM and CRLF included', async () => {
		const input = '\uFEFFBook,Author,Amount,Price\r\nThe ONE Thing,Gary Keller,1,11.18\r\n\r\n'
		expect(await csvToJsonLines(input, { omit: ['Amount'] })).toBe(
			'{"Book":"The ONE Thing","Author":"Gary Keller","Price":11.18}\n',
		)
	})

	it('keeps commas and quotes inside quoted fields', async () => {
		const input = 'Book,Note\n"Influence: The Psychology, of Persuasion","He said ""hi"""\n'
		expect(rows(await csvToJsonLines(input))).toEqual([
			{ Book: 'Influence: The Psychology, of Persuasion', Note: 'He said "hi"' },
		])
	})
})

describe('csvHeaders', () => {
	it('reads the column names of the first line', async () => {
		expect(await csvHeaders('\uFEFFBook,Author,"Amount, pcs"\nx,y,1\n')).toEqual([
			'Book',
			'Author',
			'Amount, pcs',
		])
	})
})

describe('the csvtojson stream', () => {
	it('gives the same rows as the text version for books.csv', async () => {
		const streamed = await text(
			createReadStream(BOOKS, { highWaterMark: 16 }).pipe(csv(csvOptions({ omit: ['Amount'] }))),
		)
		const whole = await csvToJsonLines(readFileSync(BOOKS, 'utf8'), { omit: ['Amount'] })

		expect(rows(streamed)).toEqual(rows(whole))
		expect(rows(streamed)).toHaveLength(5)
	})

	it('copes with a multi-byte character split between two chunks', async () => {
		const bytes = Buffer.from('Name\nKarácsony\n')
		const cut = bytes.indexOf(0xa1) // the second byte of "á"
		const source = Readable.from([bytes.subarray(0, cut), bytes.subarray(cut)])

		expect(rows(await text(source.pipe(csv())))).toEqual([{ Name: 'Karácsony' }])
	})
})
