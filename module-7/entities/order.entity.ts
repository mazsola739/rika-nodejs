import {
	Collection,
	DecimalType,
	Entity,
	Enum,
	ManyToOne,
	OneToMany,
	PrimaryKey,
	Property,
} from '@mikro-orm/core'
import type { Order, OrderStatus } from '../../module-6/store'
import { CartEntity } from './cart.entity'
import { ProductEntity } from './product.entity'
import { UserEntity } from './user.entity'

@Entity({ tableName: 'orders' })
export class OrderEntity {
	@PrimaryKey({ type: 'uuid' })
	id!: string

	@ManyToOne({ entity: () => UserEntity })
	user!: UserEntity

	@ManyToOne({ entity: () => CartEntity })
	cart!: CartEntity

	@Property({ type: 'json' })
	payment!: Order['payment']

	@Property({ type: 'json' })
	delivery!: Order['delivery']

	@Property({ type: 'text' })
	comments!: string

	@Enum({ items: ['created', 'completed'] })
	status!: OrderStatus

	@Property({ type: new DecimalType('number'), precision: 10, scale: 2 })
	total!: number

	@Property({ type: 'datetime', defaultRaw: 'now()' })
	createdAt: Date = new Date()

	@OneToMany({ entity: () => OrderItemEntity, mappedBy: 'order', orderBy: { id: 'asc' } })
	items = new Collection<OrderItemEntity>(this)
}

/** A copy of the product as it was when ordered: a later price change must not change old orders. */
@Entity({ tableName: 'order_items' })
export class OrderItemEntity {
	@PrimaryKey({ type: 'integer', autoincrement: true })
	id!: number

	@ManyToOne({ entity: () => OrderEntity, deleteRule: 'cascade' })
	order!: OrderEntity

	@ManyToOne({ entity: () => ProductEntity })
	product!: ProductEntity

	@Property({ type: 'text' })
	title!: string

	@Property({ type: 'text' })
	description!: string

	@Property({ type: new DecimalType('number'), precision: 10, scale: 2 })
	price!: number

	@Property({ type: 'integer' })
	count!: number
}
