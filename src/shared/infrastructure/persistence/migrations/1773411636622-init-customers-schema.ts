import { MigrationInterface, QueryRunner } from "typeorm";

export class InitCustomersSchema1773411636622 implements MigrationInterface {
    name = 'InitCustomersSchema1773411636622'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "customers" ("id" integer PRIMARY KEY NOT NULL, "first_name" varchar NOT NULL, "last_name" varchar NOT NULL, "email" varchar NOT NULL, "gender" varchar NOT NULL, "ip_address" varchar NOT NULL, "company" varchar NOT NULL, "city" varchar NOT NULL, "title" varchar NOT NULL, "website" varchar NOT NULL)`);
        await queryRunner.query(`CREATE INDEX "idx_customers_last_name" ON "customers" ("last_name") `);
        await queryRunner.query(`CREATE INDEX "idx_customers_email" ON "customers" ("email") `);
        await queryRunner.query(`CREATE INDEX "idx_customers_company" ON "customers" ("company") `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "idx_customers_company"`);
        await queryRunner.query(`DROP INDEX "idx_customers_email"`);
        await queryRunner.query(`DROP INDEX "idx_customers_last_name"`);
        await queryRunner.query(`DROP TABLE "customers"`);
    }

}
