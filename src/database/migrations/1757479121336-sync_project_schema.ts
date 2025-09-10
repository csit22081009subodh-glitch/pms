import { MigrationInterface, QueryRunner } from "typeorm";

export class SyncProjectSchema1757479121336 implements MigrationInterface {
  name = "SyncProjectSchema1757479121336";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "project_members" DROP CONSTRAINT "FK_ccc2cce75631b89c5c6523c790b"`);
    await queryRunner.query(`ALTER TABLE "project_members" DROP CONSTRAINT "FK_8e3e28ca2f7e86f5a48f154becc"`);
    await queryRunner.query(`ALTER TABLE "projects" DROP CONSTRAINT "FK_30f70ec4c2d480f78aa55925777"`);

    await queryRunner.query(`DROP INDEX IF EXISTS "public"."IDX_8c05688bf007417cfdc8943868"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "public"."UQ_user_email_notnull"`);
    await queryRunner.query(`ALTER TABLE "project_members" DROP CONSTRAINT IF EXISTS "uq_project_user"`);

    await queryRunner.query(`ALTER TABLE "project_members" DROP CONSTRAINT "PK_de84ec8c2af0ffe4efe0426ba38"`);
    await queryRunner.query(`ALTER TABLE "project_members" DROP COLUMN "project_member_id"`);
    await queryRunner.query(`ALTER TABLE "project_members" DROP COLUMN "projectProjectId"`);
    await queryRunner.query(`ALTER TABLE "project_members" DROP COLUMN "userUserId"`);

    await queryRunner.query(`ALTER TABLE "project_members" ADD "id" uuid NOT NULL DEFAULT uuid_generate_v4()`);
    await queryRunner.query(`ALTER TABLE "project_members" ADD CONSTRAINT "PK_0b2f46f804be4aea9234c78bcc9" PRIMARY KEY ("id")`);
    await queryRunner.query(`ALTER TABLE "project_members" ADD "project_id" uuid NOT NULL`);
    await queryRunner.query(`ALTER TABLE "project_members" ADD "user_id" uuid NOT NULL`);
    await queryRunner.query(`ALTER TABLE "project_members" ADD "joined_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()`);
    await queryRunner.query(`ALTER TABLE "project_members" ADD "deleted_at" TIMESTAMP WITH TIME ZONE`);

    await queryRunner.query(`ALTER TABLE "project_members" DROP COLUMN "role"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "public"."project_members_role_enum"`);
    await queryRunner.query(`ALTER TABLE "project_members" ADD "role" character varying(30) NOT NULL`);

    await queryRunner.query(`ALTER TABLE "project_members" DROP COLUMN "created_at"`);
    await queryRunner.query(`ALTER TABLE "project_members" ADD "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()`);
    await queryRunner.query(`ALTER TABLE "project_members" DROP COLUMN "updated_at"`);
    await queryRunner.query(`ALTER TABLE "project_members" ADD "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()`);

    // *** DO NOT drop/recreate user.email here ***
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

    await queryRunner.query(`ALTER TABLE "projects" ALTER COLUMN "project_roles" SET NOT NULL`);
    await queryRunner.query(`ALTER TABLE "projects" DROP COLUMN "project_status"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "public"."projects_project_status_enum"`);
    await queryRunner.query(`ALTER TABLE "projects" ADD "project_status" character varying(30) NOT NULL DEFAULT 'ON_PROGRESS'`);
    await queryRunner.query(`ALTER TABLE "projects" ALTER COLUMN "ownerUserId" SET NOT NULL`);
    await queryRunner.query(`ALTER TABLE "projects" DROP COLUMN "created_at"`);
    await queryRunner.query(`ALTER TABLE "projects" ADD "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()`);
    await queryRunner.query(`ALTER TABLE "projects" DROP COLUMN "updated_at"`);
    await queryRunner.query(`ALTER TABLE "projects" ADD "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()`);
    await queryRunner.query(`ALTER TABLE "projects" DROP COLUMN "deleted_at"`);
    await queryRunner.query(`ALTER TABLE "projects" ADD "deleted_at" TIMESTAMP WITH TIME ZONE`);

    await queryRunner.query(`CREATE INDEX "IDX_b5729113570c20c7e214cf3f58" ON "project_members" ("project_id")`);
    await queryRunner.query(`CREATE INDEX "IDX_e89aae80e010c2faa72e6a49ce" ON "project_members" ("user_id")`);
    await queryRunner.query(`CREATE INDEX "IDX_30f70ec4c2d480f78aa5592577" ON "projects" ("ownerUserId")`);

    await queryRunner.query(`ALTER TABLE "project_members" ADD CONSTRAINT "UQ_project_member_unique" UNIQUE ("project_id","user_id")`);
    await queryRunner.query(`ALTER TABLE "project_members" ADD CONSTRAINT "FK_b5729113570c20c7e214cf3f58d" FOREIGN KEY ("project_id") REFERENCES "projects"("project_id") ON DELETE RESTRICT ON UPDATE CASCADE`);
    await queryRunner.query(`ALTER TABLE "project_members" ADD CONSTRAINT "FK_e89aae80e010c2faa72e6a49ce8" FOREIGN KEY ("user_id") REFERENCES "user"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE`);
    await queryRunner.query(`ALTER TABLE "projects" ADD CONSTRAINT "FK_30f70ec4c2d480f78aa55925777" FOREIGN KEY ("ownerUserId") REFERENCES "user"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "projects" DROP CONSTRAINT "FK_30f70ec4c2d480f78aa55925777"`);
    await queryRunner.query(`ALTER TABLE "project_members" DROP CONSTRAINT "FK_e89aae80e010c2faa72e6a49ce8"`);
    await queryRunner.query(`ALTER TABLE "project_members" DROP CONSTRAINT "FK_b5729113570c20c7e214cf3f58d"`);
    await queryRunner.query(`ALTER TABLE "project_members" DROP CONSTRAINT "UQ_project_member_unique"`);

    await queryRunner.query(`DROP INDEX IF EXISTS "public"."IDX_30f70ec4c2d480f78aa5592577"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "public"."IDX_e89aae80e010c2faa72e6a49ce"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "public"."IDX_b5729113570c20c7e214cf3f58"`);

    await queryRunner.query(`ALTER TABLE "projects" DROP COLUMN "deleted_at"`);
    await queryRunner.query(`ALTER TABLE "projects" ADD "deleted_at" TIMESTAMP`);
    await queryRunner.query(`ALTER TABLE "projects" DROP COLUMN "updated_at"`);
    await queryRunner.query(`ALTER TABLE "projects" ADD "updated_at" TIMESTAMP NOT NULL DEFAULT now()`);
    await queryRunner.query(`ALTER TABLE "projects" DROP COLUMN "created_at"`);
    await queryRunner.query(`ALTER TABLE "projects" ADD "created_at" TIMESTAMP NOT NULL DEFAULT now()`);
    await queryRunner.query(`ALTER TABLE "projects" ALTER COLUMN "ownerUserId" DROP NOT NULL`);
    await queryRunner.query(`ALTER TABLE "projects" DROP COLUMN "project_status"`);
    await queryRunner.query(`CREATE TYPE "public"."projects_project_status_enum" AS ENUM('COMPLETED','ON_HOLD','PENDING','PENDJNG')`);
    await queryRunner.query(`ALTER TABLE "projects" ADD "project_status" "public"."projects_project_status_enum" NOT NULL DEFAULT 'PENDING'`);
    await queryRunner.query(`ALTER TABLE "projects" ALTER COLUMN "project_roles" DROP NOT NULL`);

    await queryRunner.query(`ALTER TABLE "project_members" DROP COLUMN "updated_at"`);
    await queryRunner.query(`ALTER TABLE "project_members" ADD "updated_at" TIMESTAMP NOT NULL DEFAULT now()`);
    await queryRunner.query(`ALTER TABLE "project_members" DROP COLUMN "created_at"`);
    await queryRunner.query(`ALTER TABLE "project_members" ADD "created_at" TIMESTAMP NOT NULL DEFAULT now()`);
    await queryRunner.query(`ALTER TABLE "project_members" DROP COLUMN "role"`);
    await queryRunner.query(`CREATE TYPE "public"."project_members_role_enum" AS ENUM('TEAM_LEAD','DEVELOPER','QA','DESIGNER','PRODUCT_MANAGER','STAKEHOLDER')`);
    await queryRunner.query(`ALTER TABLE "project_members" ADD "role" "public"."project_members_role_enum" NOT NULL`);
    await queryRunner.query(`ALTER TABLE "project_members" DROP COLUMN "deleted_at"`);
    await queryRunner.query(`ALTER TABLE "project_members" DROP COLUMN "joined_at"`);
    await queryRunner.query(`ALTER TABLE "project_members" DROP COLUMN "user_id"`);
    await queryRunner.query(`ALTER TABLE "project_members" DROP COLUMN "project_id"`);
    await queryRunner.query(`ALTER TABLE "project_members" DROP CONSTRAINT "PK_0b2f46f804be4aea9234c78bcc9"`);
    await queryRunner.query(`ALTER TABLE "project_members" DROP COLUMN "id"`);
    await queryRunner.query(`ALTER TABLE "project_members" ADD "userUserId" uuid`);
    await queryRunner.query(`ALTER TABLE "project_members" ADD "projectProjectId" uuid`);
    await queryRunner.query(`ALTER TABLE "project_members" ADD "project_member_id" uuid NOT NULL DEFAULT uuid_generate_v4()`);
    await queryRunner.query(`ALTER TABLE "project_members" ADD CONSTRAINT "PK_de84ec8c2af0ffe4efe0426ba38" PRIMARY KEY ("project_member_id")`);
    await queryRunner.query(`ALTER TABLE "project_members" ADD CONSTRAINT "uq_project_user" UNIQUE ("projectProjectId","userUserId")`);

    await queryRunner.query(`CREATE UNIQUE INDEX "UQ_user_email_notnull" ON "user" ("email") WHERE (email IS NOT NULL)`);
    await queryRunner.query(`CREATE INDEX "IDX_8c05688bf007417cfdc8943868" ON "project_members" ("role")`);

    await queryRunner.query(`ALTER TABLE "projects" ADD CONSTRAINT "FK_30f70ec4c2d480f78aa55925777" FOREIGN KEY ("ownerUserId") REFERENCES "user"("user_id") ON DELETE SET NULL ON UPDATE NO ACTION`);
    await queryRunner.query(`ALTER TABLE "project_members" ADD CONSTRAINT "FK_8e3e28ca2f7e86f5a48f154becc" FOREIGN KEY ("userUserId") REFERENCES "user"("user_id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    await queryRunner.query(`ALTER TABLE "project_members" ADD CONSTRAINT "FK_ccc2cce75631b89c5c6523c790b" FOREIGN KEY ("projectProjectId") REFERENCES "projects"("project_id") ON DELETE CASCADE ON UPDATE NO ACTION`);
  }
}
