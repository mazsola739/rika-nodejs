/**
 * Module 7 – the checkout API of module 6, with the data in PostgreSQL through MikroORM: carts and
 * orders survive a restart. Run: npm run module-7:db (PostgreSQL in Docker), then npm run module-7.
 * The server brings the database up to date (migrations) and fills it with the seed data once.
 */
import { MikroORM } from '@mikro-orm/postgresql'
import { createApp } from '../module-6/app'
import config from './mikro-orm.config'
import { createOrmStore, seedIfEmpty } from './orm-store'

const port = Number(process.env.PORT ?? 3030)

const start = async () => {
	const orm = await MikroORM.init(config)
	await orm.getMigrator().up()
	await seedIfEmpty(orm)

	createApp(createOrmStore(orm)).listen(port, () =>
		console.log(`Checkout API (PostgreSQL) on http://localhost:${port}`),
	)
}

start().catch((error: Error) => {
	console.error(`Could not start: ${error.message}`)
	console.error('Is PostgreSQL running? Start it with: npm run module-7:db')
	process.exitCode = 1
})
