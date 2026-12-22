import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "page_content" ALTER COLUMN "services_title" SET DEFAULT 'From first render
to final handover.';
  ALTER TABLE "page_content" ALTER COLUMN "services_subtitle" SET DEFAULT 'Three problems every developer brings us, and what we design and build to solve each one.';
  ALTER TABLE "clients" ADD COLUMN "logo_on_dark" boolean DEFAULT false;
  ALTER TABLE "page_content_service_groups" ADD COLUMN "problem" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "page_content" ALTER COLUMN "services_title" SET DEFAULT 'One partner,
brand to software.';
  ALTER TABLE "page_content" ALTER COLUMN "services_subtitle" SET DEFAULT 'We help real estate developers showcase their projects, connect with buyers and landowners, and manage sales and customer service.';
  ALTER TABLE "clients" DROP COLUMN "logo_on_dark";
  ALTER TABLE "page_content_service_groups" DROP COLUMN "problem";`)
}
