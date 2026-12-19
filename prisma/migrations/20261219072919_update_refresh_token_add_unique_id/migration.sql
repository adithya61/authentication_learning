/*
  Warnings:

  - The primary key for the `Refresh_Tokens` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - The required column `id` was added to the `Refresh_Tokens` table with a prisma-level default value. This is not possible if the table is not empty. Please add this column as optional, then populate it before making it required.

*/
-- AlterTable
ALTER TABLE "Refresh_Tokens" DROP CONSTRAINT "Refresh_Tokens_pkey",
ADD COLUMN     "id" TEXT NOT NULL,
ADD CONSTRAINT "Refresh_Tokens_pkey" PRIMARY KEY ("id");
