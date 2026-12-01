/**
 * Module 7 – databases: the checkout data in PostgreSQL, through MikroORM. It implements the same
 * CheckoutStore as the in-memory store of module 6, so the routes, the middleware and the service
 * are reused unchanged.
 */
import type { EntityManager, MikroORM } from '@mikro-orm/postgresql'
import type { Cart, CheckoutStore, Order, Product, Seed } from '../module-6/store'
import { seed } from '../module-6/store'
import {
	CartEntity,
	CartItemEntity,
	OrderEntity,
	OrderItemEntity,
	ProductEntity,
	UserEntity,
} from './entities'

const toProduct = ({ id, title, description, price }: ProductEntity): Product => ({
	id,
	title,
	description,
	price,
})

const toCart = (cart: CartEntity): Cart => ({
	id: cart.id,
	userId: cart.user.id,
	isDeleted: cart.isDeleted,
	items: cart.items
		.getItems()
		.map(({ product, count }) => ({ product: toProduct(product), count })),
})

const toOrder = (order: OrderEntity): Order => ({
	id: order.id,
	userId: order.user.id,
	cartId: order.cart.id,
	items: order.items.getItems().map(({ product, title, description, price, count }) => ({
		product: { id: product.id, title, description, price },
		count,
	})),
	payment: order.payment,
	delivery: order.delivery,
	comments: order.comments,
	status: order.status,
	total: order.total,
})

/** Fills an empty database with the seed data: users, products and a cart for each user. */
export const seedIfEmpty = async (orm: MikroORM, initial: Seed = seed) => {
	const em = orm.em.fork()
	if ((await em.count(ProductEntity)) > 0) return

	await em.transactional(async (tx) => {
		for (const { id } of initial.users) tx.create(UserEntity, { id })
		for (const product of initial.products) tx.create(ProductEntity, product)
		for (const cart of initial.carts) {
			const entity = tx.create(CartEntity, {
				id: cart.id,
				user: cart.userId,
				isDeleted: cart.isDeleted,
			})
			for (const { productId, count } of cart.items) {
				tx.create(CartItemEntity, { cart: entity, product: productId, count })
			}
		}
	})
}

/**
 * Every call works in its own EntityManager fork: nothing is shared between requests, and every
 * answer comes fresh from the database.
 */
export const createOrmStore = (orm: MikroORM): CheckoutStore => {
	const em = (): EntityManager => orm.em.fork()

	const loadCart = (manager: EntityManager, where: Record<string, unknown>) =>
		manager.findOne(CartEntity, where, { populate: ['items.product'] })

	return {
		async findUser(id) {
			const user = await em().findOne(UserEntity, { id })
			return user ? { id: user.id } : undefined
		},

		async listProducts() {
			return (await em().find(ProductEntity, {}, { orderBy: { title: 'asc' } })).map(toProduct)
		},

		async findProduct(id) {
			const product = await em().findOne(ProductEntity, { id })
			return product ? toProduct(product) : undefined
		},

		async findActiveCart(userId) {
			const cart = await loadCart(em(), { user: userId, isDeleted: false })
			return cart ? toCart(cart) : undefined
		},

		async createCart(userId) {
			const manager = em()
			const cart = manager.create(CartEntity, { user: userId, isDeleted: false })
			await manager.flush()
			return toCart(cart)
		},

		async setItemCount(cartId, productId, count) {
			const manager = em()
			const item = await manager.findOne(CartItemEntity, { cart: cartId, product: productId })
			if (count === 0) {
				if (item) manager.remove(item)
			} else if (item) item.count = count
			else manager.create(CartItemEntity, { cart: cartId, product: productId, count })
			await manager.flush()
		},

		async deleteCart(cartId) {
			await em().nativeUpdate(CartEntity, { id: cartId }, { isDeleted: true })
		},

		async saveOrder(order) {
			await em().transactional(async (tx) => {
				const entity = tx.create(OrderEntity, {
					id: order.id,
					user: order.userId,
					cart: order.cartId,
					payment: order.payment,
					delivery: order.delivery,
					comments: order.comments,
					status: order.status,
					total: order.total,
				})
				for (const { product, count } of order.items) {
					tx.create(OrderItemEntity, {
						order: entity,
						product: product.id,
						title: product.title,
						description: product.description,
						price: product.price,
						count,
					})
				}
			})
		},

		async listOrders(userId) {
			const orders = await em().find(
				OrderEntity,
				{ user: userId },
				{ populate: ['items'], orderBy: { createdAt: 'asc' } },
			)
			return orders.map(toOrder)
		},
	}
}
