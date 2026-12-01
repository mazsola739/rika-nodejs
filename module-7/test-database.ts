/**
 * The PostgreSQL tests need a database in DATABASE_URL (the CI starts one; locally:
 * npm run module-7:db). Without it they are skipped, and the in-memory tests still run.
 */
import { MikroORM } from '@mikro-orm/postgresql'
import config from './mikro-orm.config'
import { seedIfEmpty } from './orm-store'

export const hasDatabase = Boolean(process.env.DATABASE_URL)

/** `describe` with a database, `describe.skip` without one. */
export const describeWithDatabase = hasDatabase ? describe : describe.skip

/** Connects and builds the tables from the migrations, from scratch. */
export const openTestOrm = async () => {
	const orm = await MikroORM.init({ ...config, debug: false, logger: () => {} })
	await orm.schema.dropSchema({ dropMigrationsTable: true })
	await orm.getMigrator().up()
	return orm
}

/** Empties every table and puts the seed data back, so every test starts the same. */
export const resetDatabase = async (orm: MikroORM) => {
	await orm.em
		.getConnection()
		.execute(
			'truncate table "order_items", "orders", "cart_items", "carts", "products", "users" restart identity cascade',
		)
	await seedIfEmpty(orm)
}
