import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_page_content_works_mobile_layout" AS ENUM('stack', 'slider');
  ALTER TABLE "page_content" ALTER COLUMN "reviews_link_url" SET DEFAULT 'https://clutch.co/profile/dcastalia-limited';
  ALTER TABLE "page_content" ADD COLUMN "marquee_speed" numeric DEFAULT 40;
  ALTER TABLE "page_content" ADD COLUMN "works_desktop_initial" numeric DEFAULT 6;
  ALTER TABLE "page_content" ADD COLUMN "works_mobile_initial" numeric DEFAULT 4;
  ALTER TABLE "page_content" ADD COLUMN "works_mobile_layout" "enum_page_content_works_mobile_layout" DEFAULT 'stack';
  ALTER TABLE "page_content" ADD COLUMN "works_more_label" varchar DEFAULT 'Show more projects';
  ALTER TABLE "page_content" ADD COLUMN "clients_mobile_initial" numeric DEFAULT 10;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "page_content" ALTER COLUMN "reviews_link_url" SET DEFAULT '';
  ALTER TABLE "page_content" DROP COLUMN "marquee_speed";
  ALTER TABLE "page_content" DROP COLUMN "works_desktop_initial";
  ALTER TABLE "page_content" DROP COLUMN "works_mobile_initial";
  ALTER TABLE "page_content" DROP COLUMN "works_mobile_layout";
  ALTER TABLE "page_content" DROP COLUMN "works_more_label";
  ALTER TABLE "page_content" DROP COLUMN "clients_mobile_initial";
  DROP TYPE "public"."enum_page_content_works_mobile_layout";`)
}
