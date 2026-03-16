/*
  Warnings:

  - The primary key for the `news` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `body` on the `news` table. All the data in the column will be lost.
  - You are about to drop the column `image_url` on the `news` table. All the data in the column will be lost.
  - You are about to drop the column `published_at` on the `news` table. All the data in the column will be lost.
  - The `id` column on the `news` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - Added the required column `updated_at` to the `news` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "news" DROP CONSTRAINT "news_pkey",
DROP COLUMN "body",
DROP COLUMN "image_url",
DROP COLUMN "published_at",
ADD COLUMN     "date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "images" TEXT[],
ADD COLUMN     "text" TEXT,
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL,
DROP COLUMN "id",
ADD COLUMN     "id" SERIAL NOT NULL,
ADD CONSTRAINT "news_pkey" PRIMARY KEY ("id");
