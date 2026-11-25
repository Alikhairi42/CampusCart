/*
  Warnings:

  - You are about to drop the column `status` on the `products` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "products_status_idx";

-- AlterTable
ALTER TABLE "products" DROP COLUMN "status";

-- DropEnum
DROP TYPE "ProductStatus";
