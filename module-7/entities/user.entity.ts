import { Entity, PrimaryKey } from '@mikro-orm/core'

/** The API only needs to know that a user exists: the id comes in the x-user-id header. */
@Entity({ tableName: 'users' })
export class UserEntity {
	@PrimaryKey({ type: 'uuid' })
	id!: string
}
