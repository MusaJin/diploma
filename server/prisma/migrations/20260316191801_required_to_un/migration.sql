/*
  Warnings:

  - You are about to drop the column `author_id` on the `news` table. All the data in the column will be lost.
  - You are about to drop the column `author_id` on the `resources` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "news" DROP CONSTRAINT "news_author_id_fkey";

-- DropForeignKey
ALTER TABLE "resources" DROP CONSTRAINT "resources_author_id_fkey";

-- AlterTable
ALTER TABLE "news" DROP COLUMN "author_id",
ALTER COLUMN "body" DROP NOT NULL;

-- AlterTable
ALTER TABLE "resources" DROP COLUMN "author_id";

-- AlterTable
ALTER TABLE "users" ALTER COLUMN "full_name" DROP NOT NULL;
