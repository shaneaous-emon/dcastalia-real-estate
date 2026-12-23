import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "page_content" ADD COLUMN "hero_pixel_labels" varchar DEFAULT E'Project\\nWebsite\\nSales software\\nApp';`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "page_content" DROP COLUMN "hero_pixel_labels";`)
}
