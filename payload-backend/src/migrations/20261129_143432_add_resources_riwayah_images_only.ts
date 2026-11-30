import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "resources" ADD COLUMN "riwayah_images_only" varchar;
  ALTER TABLE "resources" ADD COLUMN "riwayah_images_only_en" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "resources" DROP COLUMN "riwayah_images_only";
  ALTER TABLE "resources" DROP COLUMN "riwayah_images_only_en";`)
}
