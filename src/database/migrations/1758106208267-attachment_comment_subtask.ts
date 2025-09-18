import { MigrationInterface, QueryRunner } from "typeorm";

export class AttachmentCommentSubtask1758106208267 implements MigrationInterface {
    name = 'AttachmentCommentSubtask1758106208267'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "subtasks" DROP COLUMN "file_url"`);
        await queryRunner.query(`ALTER TABLE "attachments" DROP CONSTRAINT "FK_8c06b12c64701f1c4f5235288b0"`);
        await queryRunner.query(`ALTER TABLE "attachments" ALTER COLUMN "subtask_id" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "comments" DROP CONSTRAINT "FK_e6d38899c31997c45d128a8973b"`);
        await queryRunner.query(`ALTER TABLE "comments" ALTER COLUMN "author_id" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "attachments" ADD CONSTRAINT "FK_8c06b12c64701f1c4f5235288b0" FOREIGN KEY ("subtask_id") REFERENCES "subtasks"("subtask_id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "comments" ADD CONSTRAINT "FK_e6d38899c31997c45d128a8973b" FOREIGN KEY ("author_id") REFERENCES "user"("user_id") ON DELETE SET NULL ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "comments" ADD CONSTRAINT "FK_93ce08bdbea73c0c7ee673ec35a" FOREIGN KEY ("parent_comment_id") REFERENCES "comments"("comment_id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "comments" DROP CONSTRAINT "FK_93ce08bdbea73c0c7ee673ec35a"`);
        await queryRunner.query(`ALTER TABLE "comments" DROP CONSTRAINT "FK_e6d38899c31997c45d128a8973b"`);
        await queryRunner.query(`ALTER TABLE "attachments" DROP CONSTRAINT "FK_8c06b12c64701f1c4f5235288b0"`);
        await queryRunner.query(`ALTER TABLE "comments" ALTER COLUMN "author_id" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "comments" ADD CONSTRAINT "FK_e6d38899c31997c45d128a8973b" FOREIGN KEY ("author_id") REFERENCES "user"("user_id") ON DELETE SET NULL ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "attachments" ALTER COLUMN "subtask_id" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "attachments" ADD CONSTRAINT "FK_8c06b12c64701f1c4f5235288b0" FOREIGN KEY ("subtask_id") REFERENCES "subtasks"("subtask_id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "subtasks" ADD "file_url" text`);
    }

}
