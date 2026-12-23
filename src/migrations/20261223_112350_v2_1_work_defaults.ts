import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "page_content" ALTER COLUMN "work_subtitle" SET DEFAULT 'Recent websites for developers across Bangladesh.';
  ALTER TABLE "page_content" ALTER COLUMN "works_desktop_initial" SET DEFAULT 20;
  ALTER TABLE "page_content" ALTER COLUMN "works_mobile_initial" SET DEFAULT 20;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "page_content" ALTER COLUMN "work_subtitle" SET DEFAULT 'A look at recent engagements spanning luxury residential websites, interactive maps, and integrated buyer platforms.';
  ALTER TABLE "page_content" ALTER COLUMN "works_desktop_initial" SET DEFAULT 6;
  ALTER TABLE "page_content" ALTER COLUMN "works_mobile_initial" SET DEFAULT 4;`)
}
