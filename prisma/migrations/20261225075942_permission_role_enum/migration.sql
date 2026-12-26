-- Ensure enum exists (if not already created)
DO $$ BEGIN
  CREATE TYPE "Role" AS ENUM ('USER', 'MODERATOR', 'ADMIN');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- Optional: inspect any rows that won't cast cleanly
-- SELECT DISTINCT role FROM "PermissionTable" WHERE role NOT IN ('USER', 'MODERATOR', 'ADMIN');

ALTER TABLE "PermissionTable"
  ALTER COLUMN "role" TYPE "Role"
  USING "role"::"Role";