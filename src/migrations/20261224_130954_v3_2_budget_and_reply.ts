import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "email_settings" ALTER COLUMN "from_name" SET DEFAULT 'Client enquiry';
  ALTER TABLE "leads" ADD COLUMN "budget" varchar;
  ALTER TABLE "page_content" ADD COLUMN "email_required" boolean DEFAULT true;
  ALTER TABLE "page_content" ADD COLUMN "show_budget" boolean DEFAULT true;
  ALTER TABLE "page_content" ADD COLUMN "budget_label" varchar DEFAULT 'Your budget';
  ALTER TABLE "page_content" ADD COLUMN "budget_bdt" varchar DEFAULT '50,000
75,000
1,00,000
1,50,000
2,00,000
2,50,000
3,00,000
3,50,000
4,00,000
5,00,000
6,00,000
8,00,000
10,00,000
12,00,000
15,00,000
20,00,000
25,00,000
30,00,000
40,00,000
50,00,000';
  ALTER TABLE "page_content" ADD COLUMN "budget_usd" varchar DEFAULT '500
750
1,000
1,500
2,000
2,500
3,000
4,000
5,000
6,000
8,000
10,000
12,000
15,000
20,000
25,000
30,000
40,000
50,000';
  ALTER TABLE "email_settings" ADD COLUMN "reply_subject" varchar DEFAULT 'Your enquiry to Dcastalia';
  ALTER TABLE "email_settings" ADD COLUMN "reply_text" varchar DEFAULT 'Hi {name},

Thank you for getting in touch with Dcastalia. This is about the enquiry you sent us:

{enquiry}

I would like to know a little more about your project before I suggest a solution. When is a good time for a short call?

Best regards,
Dcastalia Limited';`)

  // Data: alerts arrive from "Client enquiry", and the enquiry list opens with its new Budget column.
  await db.execute(sql`
  UPDATE "email_settings" SET "from_name" = 'Client enquiry' WHERE "from_name" = 'Dcastalia Real Estate' OR "from_name" IS NULL;
  DELETE FROM "payload_preferences" WHERE "key" = 'collection-leads';`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "email_settings" ALTER COLUMN "from_name" SET DEFAULT 'Dcastalia Real Estate';
  ALTER TABLE "leads" DROP COLUMN "budget";
  ALTER TABLE "page_content" DROP COLUMN "email_required";
  ALTER TABLE "page_content" DROP COLUMN "show_budget";
  ALTER TABLE "page_content" DROP COLUMN "budget_label";
  ALTER TABLE "page_content" DROP COLUMN "budget_bdt";
  ALTER TABLE "page_content" DROP COLUMN "budget_usd";
  ALTER TABLE "email_settings" DROP COLUMN "reply_subject";
  ALTER TABLE "email_settings" DROP COLUMN "reply_text";`)
}
