import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'
import { updateContent } from '../content/sync'

/**
 * Data only, no schema change. Brings an existing database up to v1.2:
 * clients in the agreed sequence with the logos from the Figma branding file, case-study covers
 * on Selected work, and the shorter services copy. Does nothing on an empty database (the seed
 * fills that). Nothing is deleted, and links or text edited in the admin are kept.
 */
export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  await updateContent({ payload, req })
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // Content changes are not rolled back: edit or reorder them in the admin.
}
