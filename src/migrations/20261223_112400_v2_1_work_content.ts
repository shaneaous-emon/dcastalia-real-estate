import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'
import { updateWorks } from '../content/sync'

/**
 * Data only. Selected work gets the agreed 20 projects in order (Fortress first), all visible at
 * once in the compact grid. Brissie, Green Land and Besthome are unpublished, not deleted. Does
 * nothing on an empty database (the seed fills that).
 */
export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  await updateWorks({ payload, req })
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // Content changes are not rolled back: edit or reorder them in the admin.
}
