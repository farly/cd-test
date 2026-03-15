import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateCustomersSearchIndex1773412630000 implements MigrationInterface {
  name = "CreateCustomersSearchIndex1773412630000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE VIRTUAL TABLE "customers_search" USING fts5(
      "first_name",
      "last_name",
      "email",
      "company",
      "city",
      "title",
      tokenize='trigram'
    )`);
    await queryRunner.query(`INSERT INTO "customers_search" (
      rowid,
      "first_name",
      "last_name",
      "email",
      "company",
      "city",
      "title"
    )
    SELECT
      "id",
      "first_name",
      "last_name",
      "email",
      "company",
      "city",
      "title"
    FROM "customers"`);
    await queryRunner.query(`CREATE TRIGGER "customers_search_ai"
      AFTER INSERT ON "customers"
      BEGIN
        INSERT INTO "customers_search" (
          rowid,
          "first_name",
          "last_name",
          "email",
          "company",
          "city",
          "title"
        )
        VALUES (
          new."id",
          new."first_name",
          new."last_name",
          new."email",
          new."company",
          new."city",
          new."title"
        );
      END`);
    await queryRunner.query(`CREATE TRIGGER "customers_search_ad"
      AFTER DELETE ON "customers"
      BEGIN
        DELETE FROM "customers_search" WHERE rowid = old."id";
      END`);
    await queryRunner.query(`CREATE TRIGGER "customers_search_au"
      AFTER UPDATE ON "customers"
      BEGIN
        DELETE FROM "customers_search" WHERE rowid = old."id";
        INSERT INTO "customers_search" (
          rowid,
          "first_name",
          "last_name",
          "email",
          "company",
          "city",
          "title"
        )
        VALUES (
          new."id",
          new."first_name",
          new."last_name",
          new."email",
          new."company",
          new."city",
          new."title"
        );
      END`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TRIGGER "customers_search_au"`);
    await queryRunner.query(`DROP TRIGGER "customers_search_ad"`);
    await queryRunner.query(`DROP TRIGGER "customers_search_ai"`);
    await queryRunner.query(`DROP TABLE "customers_search"`);
  }
}
