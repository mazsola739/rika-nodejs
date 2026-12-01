/**
 * Module 3 – CSV to JSON with csvtojson, as in the task. The same options are used by the
 * streaming script (csv-to-json.ts) and, on the project page, for a whole text in the browser.
 */
import csv from 'csvtojson'

export type CsvRow = Record<string, string | number>

export type CsvOptions = {
	/** Columns to leave out of the JSON, e.g. `['Amount']`. */
	omit?: string[]
}

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** csvtojson options: numbers become numbers, the omitted columns are left out. */
export const csvOptions = ({ omit = [] }: CsvOptions = {}) => ({
	checkType: true,
	...(omit.length > 0 && { ignoreColumns: new RegExp(`^(${omit.map(escape).join('|')})$`) }),
})

/** A whole CSV text → one JSON object per line (the format of the output .txt file). */
export const csvToJsonLines = async (text: string, options?: CsvOptions): Promise<string> => {
	const rows: CsvRow[] = await csv(csvOptions(options)).fromString(text)
	return rows.map((row) => `${JSON.stringify(row)}\n`).join('')
}

/** The column names of a CSV text: the fields of its first line. */
export const csvHeaders = async (text: string): Promise<string[]> => {
	const [first = []]: string[][] = await csv({ noheader: true, output: 'csv' }).fromString(
		text.split('\n').find((line) => line.trim() !== '') ?? '',
	)
	return first.map((header) => header.replace(/^\uFEFF/, '').trim())
}
