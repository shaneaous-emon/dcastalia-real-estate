import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'
import { useMobileGrid } from '../content/sync'

/** Data only. Phones show Selected work as the two-column grid instead of the swipe row. */
export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  await useMobileGrid({ payload, req })
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // Switch it back under Page content > Selected work > Mobile layout mode.
}
