-- AlterTable
ALTER TABLE "users" ADD COLUMN     "istwofactore" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "two_factor_secret" VARCHAR(255);
