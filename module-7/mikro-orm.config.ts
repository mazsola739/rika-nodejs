/**
 * MikroORM for module 7: PostgreSQL, the database of docker-compose.yml by default. Another
 * database can be given in DATABASE_URL, e.g. postgres://user:password@localhost:5432/name.
 * The MikroORM CLI (npm run module-7:migrate) reads this file too.
 */
import 'reflect-metadata'
import { Migrator } from '@mikro-orm/migrations'
import { defineConfig } from '@mikro-orm/postgresql'
import { join } from 'node:path'
import * as entities from './entities'

export const DEFAULT_DATABASE_URL = 'postgres://node_gmp:password123@localhost:5432/node_gmp'

export default defineConfig({
	clientUrl: process.env.DATABASE_URL ?? DEFAULT_DATABASE_URL,
	entities: Object.values(entities),
	extensions: [Migrator],
	migrations: {
		path: join(__dirname, 'migrations'),
		pathTs: join(__dirname, 'migrations'),
		snapshot: false,
	},
	debug: process.env.DEBUG_SQL === '1',
})
