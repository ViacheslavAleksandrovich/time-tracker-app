-- CreateEnum
CREATE TYPE "AuthProvider" AS ENUM ('GOOGLE', 'GITHUB');

-- AlterTable
ALTER TABLE "user" ADD COLUMN     "auth_provider" "AuthProvider",
ADD COLUMN     "avatar_url" TEXT,
ADD COLUMN     "provider_id" TEXT;
