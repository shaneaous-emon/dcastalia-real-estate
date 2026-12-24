import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'
import { updateV27 } from '../content/sync'

/** Data only: puts the supplied WebP covers on the 20 projects. Earlier covers stay in Media. */
export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  await updateV27({ payload, req })
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // Content changes are not rolled back: pick the earlier cover in the admin (it is still in Media).
}
