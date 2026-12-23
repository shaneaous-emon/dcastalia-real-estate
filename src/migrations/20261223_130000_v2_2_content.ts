import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'
import { updateV22 } from '../content/sync'

/**
 * Data only. Adds ten more real estate reviews from Dcastalia's Clutch profile for the reviews
 * slider, and puts the Fortress cover with the site's opening screen in place. Does nothing on an
 * empty database (the seed fills that). Nothing is deleted.
 */
export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  await updateV22({ payload, req })
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // Content changes are not rolled back: edit or reorder them in the admin.
}
