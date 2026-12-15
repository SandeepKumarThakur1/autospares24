/*
  Warnings:

  - Made the column `details` on table `Return` required. This step will fail if there are existing NULL values in that column.

*/
-- DropIndex
DROP INDEX "Return_orderId_idx";

-- AlterTable
ALTER TABLE "Return" ALTER COLUMN "details" SET NOT NULL,
ALTER COLUMN "details" SET DEFAULT '';
