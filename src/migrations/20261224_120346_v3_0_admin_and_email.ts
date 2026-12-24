import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_leads_alert" AS ENUM('sent', 'failed', 'off');
  CREATE TABLE "email_settings" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"recipients" varchar DEFAULT 'emon@dcastalia.com' NOT NULL,
  	"from_name" varchar DEFAULT 'Dcastalia Real Estate',
  	"from_address" varchar DEFAULT 'onboarding@resend.dev',
  	"key_secret" varchar,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "site_settings" ALTER COLUMN "canonical_url" DROP DEFAULT;
  ALTER TABLE "works" ALTER COLUMN "description" DROP NOT NULL;
  ALTER TABLE "leads" ADD COLUMN "alert" "enum_leads_alert" DEFAULT 'off';
  ALTER TABLE "leads" ADD COLUMN "alert_note" varchar;
  ALTER TABLE "page_content" ADD COLUMN "show_marquee" boolean DEFAULT true;
  ALTER TABLE "page_content" ADD COLUMN "show_work" boolean DEFAULT true;
  ALTER TABLE "page_content" ADD COLUMN "work_menu" varchar DEFAULT 'Work';
  ALTER TABLE "page_content" ADD COLUMN "show_services" boolean DEFAULT true;
  ALTER TABLE "page_content" ADD COLUMN "services_menu" varchar DEFAULT 'Services';
  ALTER TABLE "page_content" ADD COLUMN "show_clients" boolean DEFAULT true;
  ALTER TABLE "page_content" ADD COLUMN "clients_menu" varchar DEFAULT 'Clients';
  ALTER TABLE "page_content" ADD COLUMN "show_reviews" boolean DEFAULT true;
  ALTER TABLE "page_content" ADD COLUMN "contact_menu" varchar DEFAULT 'Contact';
  ALTER TABLE "page_content" ADD COLUMN "form_needs" varchar DEFAULT 'New website
Website redesign
Interactive map or virtual tour
CRM or sales software
ERP system
Customer or landowner portal
Mobile app
Branding & content
Something else';
  ALTER TABLE "site_settings" ADD COLUMN "meeting_label" varchar DEFAULT 'Book a meeting';`)
  // The old "notify_email" column stays in the database on purpose: the version that is live while
  // this runs, and any earlier version we may go back to, still reads it.

  // Data: enquiry alerts go to Emon, the page names its own address to Google (the old value pointed
  // to a page that does not exist), and the lists open with their new columns.
  await db.execute(sql`
  INSERT INTO "email_settings" ("recipients", "updated_at", "created_at") VALUES ('emon@dcastalia.com', now(), now());
  UPDATE "site_settings" SET "canonical_url" = NULL WHERE "canonical_url" = 'https://dcastalia.com/real-estate';
  DELETE FROM "payload_preferences" WHERE "key" IN ('collection-clients', 'collection-works', 'collection-testimonials', 'collection-leads', 'collection-media', 'collection-users');`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "email_settings" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "email_settings" CASCADE;
  ALTER TABLE "site_settings" ALTER COLUMN "canonical_url" SET DEFAULT 'https://dcastalia.com/real-estate';
  UPDATE "works" SET "description" = "name" WHERE "description" IS NULL;
  ALTER TABLE "works" ALTER COLUMN "description" SET NOT NULL;
  ALTER TABLE "site_settings" ADD COLUMN IF NOT EXISTS "notify_email" varchar DEFAULT 'info@dcastalia.com';
  ALTER TABLE "leads" DROP COLUMN "alert";
  ALTER TABLE "leads" DROP COLUMN "alert_note";
  ALTER TABLE "page_content" DROP COLUMN "show_marquee";
  ALTER TABLE "page_content" DROP COLUMN "show_work";
  ALTER TABLE "page_content" DROP COLUMN "work_menu";
  ALTER TABLE "page_content" DROP COLUMN "show_services";
  ALTER TABLE "page_content" DROP COLUMN "services_menu";
  ALTER TABLE "page_content" DROP COLUMN "show_clients";
  ALTER TABLE "page_content" DROP COLUMN "clients_menu";
  ALTER TABLE "page_content" DROP COLUMN "show_reviews";
  ALTER TABLE "page_content" DROP COLUMN "contact_menu";
  ALTER TABLE "page_content" DROP COLUMN "form_needs";
  ALTER TABLE "site_settings" DROP COLUMN "meeting_label";
  DROP TYPE "public"."enum_leads_alert";`)
}
