import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "page_content" ALTER COLUMN "services_title" SET DEFAULT 'From first render
to final handover.';
  ALTER TABLE "page_content" ALTER COLUMN "services_subtitle" SET DEFAULT 'Brand, website and software for property developers, from one team.';`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "page_content" ALTER COLUMN "services_title" SET DEFAULT 'One partner,
brand to software.';
  ALTER TABLE "page_content" ALTER COLUMN "services_subtitle" SET DEFAULT 'We help real estate developers showcase their projects, connect with buyers and landowners, and manage sales and customer service.';`)
}
