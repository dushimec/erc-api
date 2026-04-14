-- Add certificateUrl column to baptism_certifications table
ALTER TABLE "baptism_certifications" ADD COLUMN "certificateUrl" TEXT;

-- Add certificateUrl column to marriage_certificates table
ALTER TABLE "marriage_certificates" ADD COLUMN "certificateUrl" TEXT;

-- Add certificateUrl column to marriage_requests table
ALTER TABLE "marriage_requests" ADD COLUMN "certificateUrl" TEXT;