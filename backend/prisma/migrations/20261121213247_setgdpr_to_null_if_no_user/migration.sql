-- DropForeignKey
ALTER TABLE "gdpr_requests" DROP CONSTRAINT "gdpr_requests_user_id_fkey";

-- AlterTable
ALTER TABLE "gdpr_requests" ALTER COLUMN "user_id" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "gdpr_requests" ADD CONSTRAINT "gdpr_requests_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
