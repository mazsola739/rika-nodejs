import type { MikroORM } from '@mikro-orm/postgresql'
import { createCheckoutService } from '../module-6/checkout-service'
import { createOrmStore, seedIfEmpty } from './orm-store'
import { describeWithDatabase, openTestOrm, resetDatabase } from './test-database'

const ANN = '1ec6b2b6-38f6-493f-ac50-405c71e883ac'
const CANDLE = 'fae70882-0f1f-44d4-b238-6e29d065b148'

describeWithDatabase('PostgreSQL store (MikroORM)', () => {
	let orm: MikroORM
	const sql = (query: string, params: unknown[] = []) =>
		orm.em.getConnection().execute(query, params)

	beforeAll(async () => {
		orm = await openTestOrm()
	})
	beforeEach(() => resetDatabase(orm))
	afterAll(() => orm.close())

	it('fills an empty database with the seed data once', async () => {
		await seedIfEmpty(orm)
		expect(await sql('select count(*)::int as count from products')).toEqual([{ count: 4 }])
		expect(await sql('select count(*)::int as count from carts')).toEqual([{ count: 3 }])
	})

	it('keeps carts and orders in the database', async () => {
		const before = createCheckoutService(createOrmStore(orm))
		await before.updateCart(ANN, { productId: CANDLE, count: 5 })
		const result = await before.checkout(ANN)
		expect(result.ok).toBe(true)

		// A new store and service, like after a restart: everything comes from the database.
		const after = createCheckoutService(createOrmStore(orm))
		expect((await after.getCart(ANN)).cart.items).toEqual([])
		const [order] = await after.listOrders(ANN)
		expect(order).toEqual(result.ok ? result.value.order : undefined)
		expect(order?.total).toBe(69.94) // 19.99 + 5 × 9.99
	})

	it('keeps the price of an order when the product price changes later', async () => {
		const service = createCheckoutService(createOrmStore(orm))
		await service.checkout(ANN)
		await sql('update products set price = 1 where id = ?', [CANDLE])

		const [order] = await service.listOrders(ANN)
		expect(order?.items.find(({ product }) => product.id === CANDLE)?.product.price).toBe(9.99)
		expect(order?.total).toBe(49.96)
	})

	it('lets a user have only one active cart', async () => {
		await expect(
			sql('insert into carts (id, user_id) values (gen_random_uuid(), ?)', [ANN]),
		).rejects.toThrow('carts_one_active_per_user')
	})
})
