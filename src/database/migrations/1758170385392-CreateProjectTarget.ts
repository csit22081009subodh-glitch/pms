import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateProjectTarget1758170385392 implements MigrationInterface {
    name = 'CreateProjectTarget1758170385392'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "project_targets" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "month" date NOT NULL, "target_count" integer NOT NULL, CONSTRAINT "PK_5f1dda3db400285fe60c0d0dde4" PRIMARY KEY ("id"))`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "project_targets"`);
    }

}
