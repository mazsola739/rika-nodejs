/**
 * Module 3 – streams: reads books.csv and writes books.txt, one JSON object per line,
 * without the Amount column. csvtojson is a Transform stream: nothing is loaded into memory
 * as a whole. Run: npm run module-3:csv
 */
import csv from 'csvtojson'
import { createReadStream, createWriteStream } from 'node:fs'
import { join } from 'node:path'
import { pipeline } from 'node:stream/promises'
import { csvOptions } from './csv'

const input = join(__dirname, 'books.csv')
const output = join(__dirname, 'books.txt')

pipeline(createReadStream(input), csv(csvOptions({ omit: ['Amount'] })), createWriteStream(output))
	.then(() => console.log(`CSV converted to JSON lines: ${output}`))
	.catch((error: Error) => {
		console.error(`Could not convert the CSV: ${error.message}`)
		process.exitCode = 1
	})
