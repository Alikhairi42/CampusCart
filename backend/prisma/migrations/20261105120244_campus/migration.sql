-- Preserve existing values. Unknown campus names must be resolved before migration.
CREATE TYPE "Campus" AS ENUM ('KHOURIBGA', 'BENGUERIR', 'TETOUAN', 'RABAT');

ALTER TABLE "products" ALTER COLUMN "location" TYPE "Campus"
USING upper(trim("location"))::"Campus";

ALTER TABLE "users" ALTER COLUMN "campus" TYPE "Campus"
USING upper(trim("campus"))::"Campus";
