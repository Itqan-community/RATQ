import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "resources" ADD COLUMN "taxonomy_type" varchar;
  ALTER TABLE "resources" ADD COLUMN "taxonomy_category" varchar;
  ALTER TABLE "resources" ADD COLUMN "taxonomy_subcategory" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "resources" DROP COLUMN "taxonomy_type";
  ALTER TABLE "resources" DROP COLUMN "taxonomy_category";
  ALTER TABLE "resources" DROP COLUMN "taxonomy_subcategory";`)
}
