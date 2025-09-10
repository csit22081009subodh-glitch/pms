import { MigrationInterface, QueryRunner } from 'typeorm';

export class FixUserEntity1757316772759 implements MigrationInterface {
  name = 'FixUserEntity1757316772759';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // only drop if the column exists
    const hasIsDefault = await queryRunner.hasColumn('user', 'isDefaultPassword');
    if (hasIsDefault) {
      await queryRunner.query(`ALTER TABLE "user" DROP COLUMN "isDefaultPassword"`);
    }

    // email: make sure NOT NULL + unique, but don't recreate the column
    // (pre-fill nulls so NOT NULL won't fail)
    await queryRunner.query(`
      UPDATE "user"
      SET "email" = CONCAT('unknown+', "user_id", '@example.invalid')
      WHERE "email" IS NULL
    `);
    await queryRunner.query(`ALTER TABLE "user" ALTER COLUMN "email" TYPE VARCHAR`);
    await queryRunner.query(`ALTER TABLE "user" ALTER COLUMN "email" SET NOT NULL`);
    await queryRunner.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_indexes
          WHERE schemaname = 'public' AND indexname = 'UQ_e12875dfb3b1d92d7d7c5377e22'
        ) THEN
          ALTER TABLE "user" ADD CONSTRAINT "UQ_e12875dfb3b1d92d7d7c5377e22" UNIQUE ("email");
        END IF;
      END$$;
    `);

    // password -> varchar(255) NOT NULL
    const hasPassword = await queryRunner.hasColumn('user', 'password');
    if (!hasPassword) {
      await queryRunner.query(`ALTER TABLE "user" ADD COLUMN "password" VARCHAR(255)`);
    } else {
      await queryRunner.query(`ALTER TABLE "user" ALTER COLUMN "password" TYPE VARCHAR(255)`);
    }
    await queryRunner.query(`ALTER TABLE "user" ALTER COLUMN "password" SET NOT NULL`);

    // optional reset fields
    const hasToken = await queryRunner.hasColumn('user', 'passwordResetToken');
    if (!hasToken) {
      await queryRunner.query(`ALTER TABLE "user" ADD COLUMN "passwordResetToken" VARCHAR(255)`);
    }
    const hasExpires = await queryRunner.hasColumn('user', 'passwordResetExpires');
    if (!hasExpires) {
      await queryRunner.query(`ALTER TABLE "user" ADD COLUMN "passwordResetExpires" TIMESTAMPTZ`);
    }

    // isActive default false (add if missing)
    const hasIsActive = await queryRunner.hasColumn('user', 'isActive');
    if (!hasIsActive) {
      await queryRunner.query(`ALTER TABLE "user" ADD COLUMN "isActive" boolean NOT NULL DEFAULT false`);
    } else {
      await queryRunner.query(`ALTER TABLE "user" ALTER COLUMN "isActive" SET DEFAULT false`);
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // keep it minimal/safe
    const hasIsActive = await queryRunner.hasColumn('user', 'isActive');
    if (hasIsActive) {
      await queryRunner.query(`ALTER TABLE "user" ALTER COLUMN "isActive" SET DEFAULT true`);
    }
    const hasExpires = await queryRunner.hasColumn('user', 'passwordResetExpires');
    if (hasExpires) {
      await queryRunner.query(`ALTER TABLE "user" DROP COLUMN "passwordResetExpires"`);
    }
    const hasToken = await queryRunner.hasColumn('user', 'passwordResetToken');
    if (hasToken) {
      await queryRunner.query(`ALTER TABLE "user" DROP COLUMN "passwordResetToken"`);
    }
  }
}
