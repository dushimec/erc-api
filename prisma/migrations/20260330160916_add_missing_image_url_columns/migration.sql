/*
  Warnings:

  - You are about to drop the column `cell` on the `cell_recommendations` table. All the data in the column will be lost.
  - You are about to drop the column `cell` on the `church_recommendations` table. All the data in the column will be lost.
  - You are about to drop the column `marenName` on the `marriage_certificates` table. All the data in the column will be lost.
  - You are about to drop the column `parenName` on the `marriage_certificates` table. All the data in the column will be lost.
  - You are about to drop the column `parentAddress` on the `marriage_certificates` table. All the data in the column will be lost.
  - You are about to drop the column `cell` on the `youth_forms` table. All the data in the column will be lost.
  - Added the required column `sector` to the `cell_recommendations` table without a default value. This is not possible if the table is not empty.
  - Added the required column `sector` to the `church_recommendations` table without a default value. This is not possible if the table is not empty.
  - Added the required column `email` to the `youth_forms` table without a default value. This is not possible if the table is not empty.
  - Added the required column `sector` to the `youth_forms` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "public"."AboutSectionType" AS ENUM ('WHO_WE_ARE', 'MISSION', 'VISION', 'HISTORY', 'START_UP');

-- AlterEnum
ALTER TYPE "public"."RequestStatus" ADD VALUE 'COMPLETED';

-- DropForeignKey
ALTER TABLE "public"."baptism_requests" DROP CONSTRAINT "baptism_requests_requesterId_fkey";

-- DropForeignKey
ALTER TABLE "public"."counseling_appointments" DROP CONSTRAINT "counseling_appointments_memberId_fkey";

-- DropForeignKey
ALTER TABLE "public"."counseling_appointments" DROP CONSTRAINT "counseling_appointments_pastorId_fkey";

-- DropForeignKey
ALTER TABLE "public"."marriage_requests" DROP CONSTRAINT "marriage_requests_brideId_fkey";

-- DropForeignKey
ALTER TABLE "public"."marriage_requests" DROP CONSTRAINT "marriage_requests_groomId_fkey";

-- DropForeignKey
ALTER TABLE "public"."marriage_requests" DROP CONSTRAINT "marriage_requests_requesterId_fkey";

-- DropForeignKey
ALTER TABLE "public"."prayer_requests" DROP CONSTRAINT "prayer_requests_memberId_fkey";

-- AlterTable
ALTER TABLE "public"."baptism_certifications" ADD COLUMN     "status" "public"."RequestStatus" NOT NULL DEFAULT 'PENDING';

-- AlterTable
ALTER TABLE "public"."baptism_requests" ADD COLUMN     "rejectionReason" TEXT,
ADD COLUMN     "requesterEmail" TEXT,
ADD COLUMN     "requesterName" TEXT,
ADD COLUMN     "requesterNationalId" TEXT,
ADD COLUMN     "requesterPhone" TEXT,
ALTER COLUMN "requesterId" DROP NOT NULL;

-- AlterTable
ALTER TABLE "public"."cell_recommendations" DROP COLUMN "cell",
ADD COLUMN     "sector" TEXT NOT NULL,
ADD COLUMN     "status" "public"."RequestStatus" NOT NULL DEFAULT 'PENDING';

-- AlterTable
ALTER TABLE "public"."church_recommendations" DROP COLUMN "cell",
ADD COLUMN     "sector" TEXT NOT NULL,
ADD COLUMN     "status" "public"."RequestStatus" NOT NULL DEFAULT 'PENDING';

-- AlterTable
ALTER TABLE "public"."counseling_appointments" ADD COLUMN     "requesterEmail" TEXT,
ADD COLUMN     "requesterName" TEXT,
ADD COLUMN     "requesterPhone" TEXT,
ALTER COLUMN "memberId" DROP NOT NULL,
ALTER COLUMN "pastorId" DROP NOT NULL;

-- AlterTable
ALTER TABLE "public"."events" ADD COLUMN     "imageUrl" TEXT;

-- AlterTable
ALTER TABLE "public"."marriage_certificates" DROP COLUMN "marenName",
DROP COLUMN "parenName",
DROP COLUMN "parentAddress",
ADD COLUMN     "status" "public"."RequestStatus" NOT NULL DEFAULT 'PENDING';

-- AlterTable
ALTER TABLE "public"."marriage_requests" ADD COLUMN     "brideEmail" TEXT,
ADD COLUMN     "brideName" TEXT,
ADD COLUMN     "brideNationalId" TEXT,
ADD COLUMN     "bridePhone" TEXT,
ADD COLUMN     "groomEmail" TEXT,
ADD COLUMN     "groomName" TEXT,
ADD COLUMN     "groomNationalId" TEXT,
ADD COLUMN     "groomPhone" TEXT,
ADD COLUMN     "rejectionReason" TEXT,
ADD COLUMN     "requesterEmail" TEXT,
ADD COLUMN     "requesterName" TEXT,
ADD COLUMN     "requesterNationalId" TEXT,
ADD COLUMN     "requesterPhone" TEXT,
ALTER COLUMN "requesterId" DROP NOT NULL,
ALTER COLUMN "brideId" DROP NOT NULL,
ALTER COLUMN "groomId" DROP NOT NULL;

-- AlterTable
ALTER TABLE "public"."prayer_requests" ADD COLUMN     "requesterEmail" TEXT,
ADD COLUMN     "requesterName" TEXT,
ALTER COLUMN "memberId" DROP NOT NULL;

-- AlterTable
ALTER TABLE "public"."services" ADD COLUMN     "imageUrl" TEXT;

-- AlterTable
ALTER TABLE "public"."youth_forms" DROP COLUMN "cell",
ADD COLUMN     "email" TEXT NOT NULL,
ADD COLUMN     "sector" TEXT NOT NULL,
ADD COLUMN     "status" "public"."RequestStatus" NOT NULL DEFAULT 'PENDING';

-- CreateTable
CREATE TABLE "public"."about_sections" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "type" "public"."AboutSectionType" NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "about_sections_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."leadership" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "email" TEXT,
    "phone" TEXT,
    "imageUrl" TEXT,
    "sequence" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "leadership_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."contact_messages" (
    "id" TEXT NOT NULL,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "read" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "contact_messages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."contact_info" (
    "id" TEXT NOT NULL,
    "helpTitle" TEXT DEFAULT 'How can we help?',
    "helpDescription" TEXT,
    "description" TEXT NOT NULL,
    "address" TEXT,
    "phone" TEXT,
    "email" TEXT,
    "logoUrl" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "contact_info_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "about_sections_type_key" ON "public"."about_sections"("type");

-- AddForeignKey
ALTER TABLE "public"."marriage_requests" ADD CONSTRAINT "marriage_requests_requesterId_fkey" FOREIGN KEY ("requesterId") REFERENCES "public"."users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."marriage_requests" ADD CONSTRAINT "marriage_requests_brideId_fkey" FOREIGN KEY ("brideId") REFERENCES "public"."users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."marriage_requests" ADD CONSTRAINT "marriage_requests_groomId_fkey" FOREIGN KEY ("groomId") REFERENCES "public"."users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."baptism_requests" ADD CONSTRAINT "baptism_requests_requesterId_fkey" FOREIGN KEY ("requesterId") REFERENCES "public"."users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."prayer_requests" ADD CONSTRAINT "prayer_requests_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES "public"."users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."counseling_appointments" ADD CONSTRAINT "counseling_appointments_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES "public"."users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."counseling_appointments" ADD CONSTRAINT "counseling_appointments_pastorId_fkey" FOREIGN KEY ("pastorId") REFERENCES "public"."users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
