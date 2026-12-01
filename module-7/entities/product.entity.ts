import { DecimalType, Entity, PrimaryKey, Property } from '@mikro-orm/core'

@Entity({ tableName: 'products' })
export class ProductEntity {
	@PrimaryKey({ type: 'uuid' })
	id!: string

	@Property({ type: 'text' })
	title!: string

	@Property({ type: 'text' })
	description!: string

	/** numeric(10, 2) in the database, a number in JavaScript. */
	@Property({ type: new DecimalType('number'), precision: 10, scale: 2 })
	price!: number
}
