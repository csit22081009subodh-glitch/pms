import { MigrationInterface, QueryRunner } from "typeorm";

export class ProjectEntityAndProjectMemberEntityModified1756879726480 implements MigrationInterface {
    name = 'ProjectEntityAndProjectMemberEntityModified1756879726480'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "project_members" DROP CONSTRAINT "FK_b5729113570c20c7e214cf3f58d"`);
        await queryRunner.query(`ALTER TABLE "project_members" DROP CONSTRAINT "FK_e89aae80e010c2faa72e6a49ce8"`);
        await queryRunner.query(`ALTER TABLE "projects" DROP CONSTRAINT "FK_30f70ec4c2d480f78aa55925777"`);
        await queryRunner.query(`ALTER TABLE "project_members" DROP CONSTRAINT "UQ_b3f491d3a3f986106d281d8eb4b"`);
        await queryRunner.query(`ALTER TABLE "project_members" DROP CONSTRAINT "PK_0b2f46f804be4aea9234c78bcc9"`);
        await queryRunner.query(`ALTER TABLE "project_members" DROP COLUMN "id"`);
        await queryRunner.query(`ALTER TABLE "project_members" DROP COLUMN "project_id"`);
        await queryRunner.query(`ALTER TABLE "project_members" DROP COLUMN "user_id"`);
        await queryRunner.query(`ALTER TABLE "projects" DROP COLUMN "project_roles"`);
        await queryRunner.query(`ALTER TABLE "project_members" ADD "project_member_id" uuid NOT NULL DEFAULT uuid_generate_v4()`);
        await queryRunner.query(`ALTER TABLE "project_members" ADD CONSTRAINT "PK_de84ec8c2af0ffe4efe0426ba38" PRIMARY KEY ("project_member_id")`);
        await queryRunner.query(`CREATE TYPE "public"."project_members_role_enum" AS ENUM('TEAM_LEAD', 'DEVELOPER', 'QA', 'DESIGNER', 'PRODUCT_MANAGER', 'STAKEHOLDER')`);
        await queryRunner.query(`ALTER TABLE "project_members" ADD "role" "public"."project_members_role_enum" NOT NULL`);
        await queryRunner.query(`ALTER TABLE "project_members" ADD "created_at" TIMESTAMP NOT NULL DEFAULT now()`);
        await queryRunner.query(`ALTER TABLE "project_members" ADD "updated_at" TIMESTAMP NOT NULL DEFAULT now()`);
        await queryRunner.query(`ALTER TABLE "project_members" ADD "projectProjectId" uuid`);
        await queryRunner.query(`ALTER TABLE "project_members" ADD "userUserId" uuid`);
        await queryRunner.query(`ALTER TABLE "projects" ADD "created_at" TIMESTAMP NOT NULL DEFAULT now()`);
        await queryRunner.query(`ALTER TABLE "projects" ADD "updated_at" TIMESTAMP NOT NULL DEFAULT now()`);
        await queryRunner.query(`ALTER TABLE "projects" ADD "deleted_at" TIMESTAMP`);
        await queryRunner.query(`ALTER TABLE "user" DROP COLUMN "user_role"`);
        await queryRunner.query(`CREATE TYPE "public"."user_role_enum" AS ENUM('ADMIN', 'USER')`);
        await queryRunner.query(`ALTER TABLE "user" ADD "user_role" "public"."user_role_enum" NOT NULL DEFAULT 'USER'`);
        await queryRunner.query(`ALTER TABLE "projects" DROP COLUMN "title"`);
        await queryRunner.query(`ALTER TABLE "projects" ADD "title" character varying(255) NOT NULL`);
        await queryRunner.query(`CREATE INDEX "IDX_8c05688bf007417cfdc8943868" ON "project_members" ("role") `);
        await queryRunner.query(`CREATE INDEX "IDX_2117ba29bd245f2b53c42f429c" ON "projects" ("title") `);
        await queryRunner.query(`ALTER TABLE "project_members" ADD CONSTRAINT "uq_project_user" UNIQUE ("projectProjectId", "userUserId")`);
        await queryRunner.query(`ALTER TABLE "project_members" ADD CONSTRAINT "FK_ccc2cce75631b89c5c6523c790b" FOREIGN KEY ("projectProjectId") REFERENCES "projects"("project_id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "project_members" ADD CONSTRAINT "FK_8e3e28ca2f7e86f5a48f154becc" FOREIGN KEY ("userUserId") REFERENCES "user"("user_id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "projects" ADD CONSTRAINT "FK_30f70ec4c2d480f78aa55925777" FOREIGN KEY ("ownerUserId") REFERENCES "user"("user_id") ON DELETE SET NULL ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "projects" DROP CONSTRAINT "FK_30f70ec4c2d480f78aa55925777"`);
        await queryRunner.query(`ALTER TABLE "project_members" DROP CONSTRAINT "FK_8e3e28ca2f7e86f5a48f154becc"`);
        await queryRunner.query(`ALTER TABLE "project_members" DROP CONSTRAINT "FK_ccc2cce75631b89c5c6523c790b"`);
        await queryRunner.query(`ALTER TABLE "project_members" DROP CONSTRAINT "uq_project_user"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_2117ba29bd245f2b53c42f429c"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_8c05688bf007417cfdc8943868"`);
        await queryRunner.query(`ALTER TABLE "projects" DROP COLUMN "title"`);
        await queryRunner.query(`ALTER TABLE "projects" ADD "title" character varying NOT NULL`);
        await queryRunner.query(`ALTER TABLE "user" DROP COLUMN "user_role"`);
        await queryRunner.query(`DROP TYPE "public"."user_role_enum"`);
        await queryRunner.query(`ALTER TABLE "user" ADD "user_role" character varying(40) NOT NULL`);
        await queryRunner.query(`ALTER TABLE "projects" DROP COLUMN "deleted_at"`);
        await queryRunner.query(`ALTER TABLE "projects" DROP COLUMN "updated_at"`);
        await queryRunner.query(`ALTER TABLE "projects" DROP COLUMN "created_at"`);
        await queryRunner.query(`ALTER TABLE "project_members" DROP COLUMN "userUserId"`);
        await queryRunner.query(`ALTER TABLE "project_members" DROP COLUMN "projectProjectId"`);
        await queryRunner.query(`ALTER TABLE "project_members" DROP COLUMN "updated_at"`);
        await queryRunner.query(`ALTER TABLE "project_members" DROP COLUMN "created_at"`);
        await queryRunner.query(`ALTER TABLE "project_members" DROP COLUMN "role"`);
        await queryRunner.query(`DROP TYPE "public"."project_members_role_enum"`);
        await queryRunner.query(`ALTER TABLE "project_members" DROP CONSTRAINT "PK_de84ec8c2af0ffe4efe0426ba38"`);
        await queryRunner.query(`ALTER TABLE "project_members" DROP COLUMN "project_member_id"`);
        await queryRunner.query(`ALTER TABLE "projects" ADD "project_roles" text`);
        await queryRunner.query(`ALTER TABLE "project_members" ADD "user_id" uuid`);
        await queryRunner.query(`ALTER TABLE "project_members" ADD "project_id" uuid`);
        await queryRunner.query(`ALTER TABLE "project_members" ADD "id" uuid NOT NULL DEFAULT uuid_generate_v4()`);
        await queryRunner.query(`ALTER TABLE "project_members" ADD CONSTRAINT "PK_0b2f46f804be4aea9234c78bcc9" PRIMARY KEY ("id")`);
        await queryRunner.query(`ALTER TABLE "project_members" ADD CONSTRAINT "UQ_b3f491d3a3f986106d281d8eb4b" UNIQUE ("project_id", "user_id")`);
        await queryRunner.query(`ALTER TABLE "projects" ADD CONSTRAINT "FK_30f70ec4c2d480f78aa55925777" FOREIGN KEY ("ownerUserId") REFERENCES "user"("user_id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "project_members" ADD CONSTRAINT "FK_e89aae80e010c2faa72e6a49ce8" FOREIGN KEY ("user_id") REFERENCES "user"("user_id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "project_members" ADD CONSTRAINT "FK_b5729113570c20c7e214cf3f58d" FOREIGN KEY ("project_id") REFERENCES "projects"("project_id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

}
