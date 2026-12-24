import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "leads_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"enquiry_files_id" integer
  );
  
  CREATE TABLE "enquiry_files" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"original" varchar,
  	"_objectkey" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric
  );
  
  ALTER TABLE "email_settings" ALTER COLUMN "recipients" SET DEFAULT 'emon@dcastalia.com, turzo@dcastalia.com';
  ALTER TABLE "leads" ADD COLUMN "details" varchar;
  ALTER TABLE "leads" ADD COLUMN "token" varchar;
  ALTER TABLE "leads" ADD COLUMN "replies" jsonb;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "enquiry_files_id" integer;
  ALTER TABLE "page_content" ADD COLUMN "show_message" boolean DEFAULT true;
  ALTER TABLE "page_content" ADD COLUMN "show_files" boolean DEFAULT true;
  ALTER TABLE "email_settings" ADD COLUMN "confirm_client" boolean DEFAULT true;
  ALTER TABLE "email_settings" ADD COLUMN "confirm_subject" varchar DEFAULT 'We have received your enquiry';
  ALTER TABLE "email_settings" ADD COLUMN "confirm_text" varchar DEFAULT 'Hi {name},

Thank you for contacting Dcastalia. We have received your enquiry and will get back to you within one working day.

{enquiry}

If you want to add something, just reply to this email.

Dcastalia Limited';
  ALTER TABLE "leads_rels" ADD CONSTRAINT "leads_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."leads"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "leads_rels" ADD CONSTRAINT "leads_rels_enquiry_files_fk" FOREIGN KEY ("enquiry_files_id") REFERENCES "public"."enquiry_files"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "leads_rels_order_idx" ON "leads_rels" USING btree ("order");
  CREATE INDEX "leads_rels_parent_idx" ON "leads_rels" USING btree ("parent_id");
  CREATE INDEX "leads_rels_path_idx" ON "leads_rels" USING btree ("path");
  CREATE INDEX "leads_rels_enquiry_files_id_idx" ON "leads_rels" USING btree ("enquiry_files_id");
  CREATE INDEX "enquiry_files_updated_at_idx" ON "enquiry_files" USING btree ("updated_at");
  CREATE INDEX "enquiry_files_created_at_idx" ON "enquiry_files" USING btree ("created_at");
  CREATE UNIQUE INDEX "enquiry_files_filename_idx" ON "enquiry_files" USING btree ("filename");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_enquiry_files_fk" FOREIGN KEY ("enquiry_files_id") REFERENCES "public"."enquiry_files"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "leads_token_idx" ON "leads" USING btree ("token");
  CREATE INDEX "payload_locked_documents_rels_enquiry_files_id_idx" ON "payload_locked_documents_rels" USING btree ("enquiry_files_id");`)

  // Every enquiry gets its own address, Turzo gets the alerts too, and projects whose live site is
  // Dcastalia's work open that site. Each line only touches what is still as v3.2 left it.
  await db.execute(sql`
  UPDATE "leads" SET "token" = replace(gen_random_uuid()::text, '-', '') WHERE "token" IS NULL;
  UPDATE "email_settings" SET "recipients" = 'emon@dcastalia.com, turzo@dcastalia.com' WHERE trim("recipients") = 'emon@dcastalia.com';
  UPDATE "works" w SET "link_type" = 'live', "url" = v.url FROM (VALUES
    ('Sheltech', 'https://www.sheltech-bd.com/'),
    ('JCX Developments', 'https://jcxbd.com/'),
    ('Rupayan City', 'https://rupayancity.com/'),
    ('Rancon Real Estate', 'https://rrelbd.com/'),
    ('Rangs Properties', 'https://rangsproperties.com/')
  ) AS v(name, url) WHERE w."name" = v.name AND w."link_type" IN ('behance', 'case');`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "leads_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "enquiry_files" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "leads_rels" CASCADE;
  DROP TABLE "enquiry_files" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_enquiry_files_fk";
  
  DROP INDEX "leads_token_idx";
  DROP INDEX "payload_locked_documents_rels_enquiry_files_id_idx";
  ALTER TABLE "email_settings" ALTER COLUMN "recipients" SET DEFAULT 'emon@dcastalia.com';
  ALTER TABLE "leads" DROP COLUMN "details";
  ALTER TABLE "leads" DROP COLUMN "token";
  ALTER TABLE "leads" DROP COLUMN "replies";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "enquiry_files_id";
  ALTER TABLE "page_content" DROP COLUMN "show_message";
  ALTER TABLE "page_content" DROP COLUMN "show_files";
  ALTER TABLE "email_settings" DROP COLUMN "confirm_client";
  ALTER TABLE "email_settings" DROP COLUMN "confirm_subject";
  ALTER TABLE "email_settings" DROP COLUMN "confirm_text";`)
}
