import {
	createHolidayService,
	type HttpClient,
	type PublicHoliday,
	shortenPublicHoliday,
	validateInput,
} from './holidays'

const YEAR = new Date().getFullYear()

const CHRISTMAS: PublicHoliday = {
	date: `${YEAR}-12-25`,
	localName: 'Eerste Kerstdag',
	name: 'Christmas Day',
	countryCode: 'NL',
	fixed: false,
	global: true,
	counties: null,
	launchYear: null,
	types: ['Public'],
}
const SHORT_CHRISTMAS = {
	name: 'Christmas Day',
	localName: 'Eerste Kerstdag',
	date: `${YEAR}-12-25`,
}

type Answer = { status: number; data?: unknown }

/**
 * A fake Axios that answers every request with the given answer, and records the paths. Like
 * Axios, it rejects for a status that is not 2xx.
 */
const fakeHttp = (answer: () => Answer | Promise<Answer>) => {
	const get = jest.fn(async (_path: string) => {
		const response = await answer()
		if (response.status >= 300)
			throw new Error(`Request failed with status code ${response.status}`)
		return response
	})
	return { get, service: createHolidayService({ get } as unknown as HttpClient) }
}

describe('validateInput', () => {
	it('accepts a supported country and the current year', () => {
		expect(validateInput({ country: 'GB', year: YEAR })).toBe(true)
		expect(validateInput({ country: 'DE' })).toBe(true)
		expect(validateInput({ year: YEAR })).toBe(true)
	})

	it('rejects an unsupported country', () => {
		expect(() => validateInput({ country: 'HU' })).toThrow(
			'Country provided is not supported, received: HU',
		)
	})

	it('rejects any other year', () => {
		expect(() => validateInput({ year: 2000 })).toThrow(
			'Year provided not the current, received: 2000',
		)
		expect(() => validateInput({ year: 2023 }, new Date('2023-06-01'))).not.toThrow()
	})
})

describe('shortenPublicHoliday', () => {
	it('keeps only the name, the local name and the date', () => {
		expect(shortenPublicHoliday(CHRISTMAS)).toStrictEqual(SHORT_CHRISTMAS)
	})
})

describe('holiday service', () => {
	it('lists the public holidays of the year, shortened', async () => {
		const { get, service } = fakeHttp(() => ({ status: 200, data: [CHRISTMAS] }))

		expect(await service.getListOfPublicHolidays(YEAR, 'NL')).toEqual([SHORT_CHRISTMAS])
		expect(get).toHaveBeenCalledWith(`/PublicHolidays/${YEAR}/NL`)
	})

	it('lists the next public holidays', async () => {
		const { get, service } = fakeHttp(() => ({ status: 200, data: [CHRISTMAS, CHRISTMAS] }))

		expect(await service.getNextPublicHolidays('FR')).toHaveLength(2)
		expect(get).toHaveBeenCalledWith('/NextPublicHolidays/FR')
	})

	it('tells from the status code whether today is a public holiday', async () => {
		expect(await fakeHttp(() => ({ status: 200 })).service.checkIfTodayIsPublicHoliday('GB')).toBe(
			true,
		)
		expect(await fakeHttp(() => ({ status: 204 })).service.checkIfTodayIsPublicHoliday('GB')).toBe(
			false,
		)
	})

	it('gives an empty list or false when the API fails', async () => {
		const { service } = fakeHttp(() => ({ status: 500 }))
		expect(await service.getListOfPublicHolidays(YEAR, 'DE')).toEqual([])
		expect(await service.getNextPublicHolidays('DE')).toEqual([])

		const offline = fakeHttp(() => Promise.reject(new Error('Network Error'))).service
		expect(await offline.checkIfTodayIsPublicHoliday('DE')).toBe(false)
		expect(await offline.getNextPublicHolidays('DE')).toEqual([])
	})

	it('throws for invalid input before calling the API', async () => {
		const { get, service } = fakeHttp(() => ({ status: 200, data: [] }))

		await expect(service.getListOfPublicHolidays(2022, 'GB')).rejects.toThrow('received: 2022')
		await expect(service.checkIfTodayIsPublicHoliday('HU')).rejects.toThrow('received: HU')
		await expect(service.getNextPublicHolidays('HU')).rejects.toThrow('received: HU')
		expect(get).not.toHaveBeenCalled()
	})
})
