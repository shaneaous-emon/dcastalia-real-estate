import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'
import { updateContentV11 } from '../content/sync'

/**
 * v1.1 content update (data only, no schema change). Runs once per database:
 * adds the missing real estate clients and their logos, swaps the Selected work screenshots for
 * case-study covers, and replaces the generic services list with the real estate copy.
 * It adds and fills in; it does not delete clients or overwrite text edited in the admin.
 */
export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  await updateContentV11({ payload, req })
}

export async function down(_: MigrateDownArgs): Promise<void> {
  // Content changes are not rolled back automatically. Remove or edit them in the admin if needed.
}
