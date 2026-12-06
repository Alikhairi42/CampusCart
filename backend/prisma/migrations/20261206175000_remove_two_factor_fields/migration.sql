-- Remove legacy 2FA data from existing databases.
ALTER TABLE "users"
  DROP COLUMN IF EXISTS "two_factor_secret",
  DROP COLUMN IF EXISTS "istwofactore";
