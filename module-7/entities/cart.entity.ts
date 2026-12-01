import {
	Collection,
	Entity,
	ManyToOne,
	OneToMany,
	PrimaryKey,
	Property,
	Unique,
} from '@mikro-orm/core'
import { randomUUID } from 'node:crypto'
import { ProductEntity } from './product.entity'
import { UserEntity } from './user.entity'

@Entity({ tableName: 'carts' })
export class CartEntity {
	@PrimaryKey({ type: 'uuid' })
	id: string = randomUUID()

	@ManyToOne({ entity: () => UserEntity })
	user!: UserEntity

	/** Soft delete: an order may still point to the cart. */
	@Property({ type: 'boolean', default: false })
	isDeleted = false

	@OneToMany({ entity: () => CartItemEntity, mappedBy: 'cart', orderBy: { id: 'asc' } })
	items = new Collection<CartItemEntity>(this)
}

@Entity({ tableName: 'cart_items' })
@Unique({ properties: ['cart', 'product'] })
export class CartItemEntity {
	/** A serial id keeps the items in the order they were added. */
	@PrimaryKey({ type: 'integer', autoincrement: true })
	id!: number

	@ManyToOne({ entity: () => CartEntity, deleteRule: 'cascade' })
	cart!: CartEntity

	@ManyToOne({ entity: () => ProductEntity })
	product!: ProductEntity

	@Property({ type: 'integer' })
	count!: number
}
