-- CreateEnum
CREATE TYPE "MediaCategory" AS ENUM ('AVATAR', 'EVIDENCE', 'PROJECT', 'GENERAL');

-- AlterTable
ALTER TABLE "Profile"
ADD COLUMN "focusVi" TEXT NOT NULL DEFAULT '',
ADD COLUMN "focusEn" TEXT NOT NULL DEFAULT '',
ADD COLUMN "availabilityVi" TEXT NOT NULL DEFAULT '',
ADD COLUMN "availabilityEn" TEXT NOT NULL DEFAULT '',
ADD COLUMN "contactNoteVi" TEXT NOT NULL DEFAULT '',
ADD COLUMN "contactNoteEn" TEXT NOT NULL DEFAULT '';

-- CreateTable
CREATE TABLE "MediaAsset" (
    "id" TEXT NOT NULL,
    "filename" TEXT NOT NULL,
    "originalName" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "sizeBytes" INTEGER NOT NULL,
    "sha256" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "category" "MediaCategory" NOT NULL DEFAULT 'GENERAL',
    "altVi" TEXT,
    "altEn" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MediaAsset_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "MediaAsset_filename_key" ON "MediaAsset"("filename");

-- CreateIndex
CREATE UNIQUE INDEX "MediaAsset_url_key" ON "MediaAsset"("url");
