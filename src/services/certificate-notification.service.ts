/**
 * Certificate Notification Service
 * Handles certificate generation and email notification when pastor approves a request
 */

import { prisma } from "../config/database";
import { generateBaptismCertificate, generateMarriageCertificate } from "./certificate.service";
import { sendCertificateEmail } from "../config/email";
import { RequestStatus } from "@prisma/client";
import { logger } from "../utils/logger";

interface CertificateRequestData {
  requestId: string;
  requestType: "baptism" | "marriage" | "baptism-certification" | "marriage-certification";
  pastorName?: string;
  pastorTitle?: string;
  signatureUrl?: string;
  includeSeal?: boolean;
  approvedById?: string;
  approverName?: string;
}

export const generateCertificateAndNotify = async (data: CertificateRequestData) => {
  const { requestId, requestType, pastorName, pastorTitle, signatureUrl, includeSeal, approvedById } = data;

  // Fetch approver name if approvedById is provided
  let approverName: string | undefined;
  if (approvedById) {
    const approver = await prisma.user.findUnique({
      where: { id: approvedById },
      select: { firstName: true, lastName: true },
    });
    if (approver) {
      approverName = `${approver.firstName} ${approver.lastName}`;
    }
  }

  let result: Awaited<ReturnType<typeof generateBaptismCertificate>> | undefined;
  let recipientEmail = "";
  let recipientName = "";
  let certificateType = "";

  if (requestType === "baptism") {
    // Get baptism request with requester details
    const baptismRequest = await prisma.baptismRequest.findUnique({
      where: { id: requestId },
      include: {
        requester: { select: { email: true, firstName: true, lastName: true } },
      },
    });

    if (!baptismRequest) {
      throw new Error("Baptism request not found");
    }

    if (baptismRequest.status !== RequestStatus.APPROVED) {
      throw new Error("Baptism request is not approved yet");
    }

    // Generate certificate
    result = await generateBaptismCertificate({
      recipientName: baptismRequest.childName,
      dateOfBirth: baptismRequest.dateOfBirth.toISOString(),
      parentsNames: baptismRequest.requesterName || "N/A",
      baptismDate: (baptismRequest.scheduledDate || baptismRequest.approvedAt || new Date()).toISOString(),
      officiatingMinister: pastorName || "Pastor",
      ceremonyLocation: "Church",
      churchName: process.env.CHURCH_NAME,
      churchAddress: process.env.CHURCH_ADDRESS,
      pastorName,
      pastorTitle,
      signatureUrl,
      includeSeal,
      approverName,
    });

    recipientEmail = baptismRequest.requesterEmail || baptismRequest.requester?.email || "";
    recipientName = baptismRequest.requesterName || baptismRequest.requester?.firstName || "Member";
    certificateType = "Baptism";
  } else if (requestType === "baptism-certification") {
    // Handle baptism-certification form type
    const baptismCert = await prisma.baptismCertification.findUnique({
      where: { id: requestId },
    });

    if (!baptismCert) {
      throw new Error("Baptism certification not found");
    }

    if (baptismCert.status !== RequestStatus.APPROVED) {
      throw new Error("Baptism certification is not approved yet");
    }

    // Generate certificate
    result = await generateBaptismCertificate({
      recipientName: baptismCert.name,
      dateOfBirth: baptismCert.baptismDate.toISOString(),
      parentsNames: "N/A",
      baptismDate: baptismCert.baptismDate.toISOString(),
      officiatingMinister: pastorName || "Pastor",
      ceremonyLocation: "Church",
      churchName: process.env.CHURCH_NAME,
      churchAddress: process.env.CHURCH_ADDRESS,
      pastorName,
      pastorTitle,
      signatureUrl,
      includeSeal,
      approverName,
    });

    recipientEmail = baptismCert.email || "";
    recipientName = baptismCert.name;
    certificateType = "Baptism";
  } else if (requestType === "marriage") {
    // Get marriage request with requester details
    const marriageRequest = await prisma.marriageRequest.findUnique({
      where: { id: requestId },
      include: {
        bride: { select: { email: true, firstName: true, lastName: true } },
        groom: { select: { email: true, firstName: true, lastName: true } },
        requester: { select: { email: true, firstName: true, lastName: true } },
      },
    });

    if (!marriageRequest) {
      throw new Error("Marriage request not found");
    }

    if (marriageRequest.status !== RequestStatus.APPROVED) {
      throw new Error("Marriage request is not approved yet");
    }

    // Generate certificate - handle null values
    result = await generateMarriageCertificate({
      groomName: marriageRequest.groomName || "Groom",
      brideName: marriageRequest.brideName || "Bride",
      marriageDate: (marriageRequest.approvedAt || new Date()).toISOString(),
      marriageLocation: marriageRequest.location || "Church",
      witness1Name: marriageRequest.witness1Name,
      witness2Name: marriageRequest.witness2Name,
      witness1Phone: marriageRequest.witness1Phone,
      witness2Phone: marriageRequest.witness2Phone,
      officiatingMinister: pastorName || "Pastor",
      churchName: process.env.CHURCH_NAME,
      churchAddress: process.env.CHURCH_ADDRESS,
      pastorName,
      pastorTitle,
      signatureUrl,
      includeSeal,
      approverName,
    });

    // Use requester's email or either spouse's email
    recipientEmail = marriageRequest.requesterEmail || 
      marriageRequest.requester?.email || 
      marriageRequest.groom?.email || 
      marriageRequest.bride?.email || "";
    recipientName = marriageRequest.requesterName || marriageRequest.requester?.firstName || "Member";
    certificateType = "Marriage";
  } else if (requestType === "marriage-certification") {
    // Handle marriage-certification form type
    const marriageCert = await prisma.marriageCertificate.findUnique({
      where: { id: requestId },
    });

    if (!marriageCert) {
      throw new Error("Marriage certificate not found");
    }

    if (marriageCert.status !== RequestStatus.APPROVED) {
      throw new Error("Marriage certificate is not approved yet");
    }

    // Generate certificate
    result = await generateMarriageCertificate({
      groomName: marriageCert.groomName || "Groom",
      brideName: marriageCert.brideName || "Bride",
      marriageDate: (marriageCert.createdAt || new Date()).toISOString(),
      marriageLocation: "Church",
      witness1Name: "Witness 1",
      witness2Name: "Witness 2",
      officiatingMinister: pastorName || "Pastor",
      churchName: process.env.CHURCH_NAME,
      churchAddress: process.env.CHURCH_ADDRESS,
      pastorName,
      pastorTitle,
      signatureUrl,
      includeSeal,
      approverName,
    });

    // Send to both bride and groom
    if (marriageCert.brideEmail) {
      await sendCertificateEmail(
        marriageCert.brideEmail,
        marriageCert.brideName,
        "Marriage",
        result.certificateNumber,
        `${process.env.BASE_URL || "http://localhost:3000"}${result.fileUrl}`
      );
    }
    if (marriageCert.groomEmail) {
      await sendCertificateEmail(
        marriageCert.groomEmail,
        marriageCert.groomName,
        "Marriage",
        result.certificateNumber,
        `${process.env.BASE_URL || "http://localhost:3000"}${result.fileUrl}`
      );
    }
    recipientEmail = marriageCert.brideEmail || marriageCert.groomEmail || "";
    recipientName = marriageCert.brideName;
    certificateType = "Marriage";
  }

  // Handle case where result is undefined
  if (!result) {
    throw new Error("Failed to generate certificate");
  }

  // Update the database record with certificate URL (Cloudinary URL if available, otherwise local URL)
  const certificateUrl = result.cloudinaryUrl || result.fileUrl;
  
  try {
    if (requestType === "baptism") {
      await prisma.baptismRequest.update({
        where: { id: requestId },
        data: { certificateUrl },
      });
    } else if (requestType === "baptism-certification") {
      await prisma.baptismCertification.update({
        where: { id: requestId },
        data: { certificateUrl },
      });
    } else if (requestType === "marriage") {
      await prisma.marriageRequest.update({
        where: { id: requestId },
        data: { certificateUrl },
      });
    } else if (requestType === "marriage-certification") {
      await prisma.marriageCertificate.update({
        where: { id: requestId },
        data: { certificateUrl },
      });
    }
    logger.info(`Certificate URL saved to database for ${requestType} request ${requestId}`);
  } catch (dbError) {
    logger.warn("Failed to save certificate URL to database", dbError);
  }

  // Send email notification (skip if already sent for marriage-certification)
  if (recipientEmail && requestType !== "marriage-certification") {
    const downloadUrl = result.cloudinaryUrl || `${process.env.BASE_URL || "http://localhost:3000"}${result.fileUrl}`;
    
    await sendCertificateEmail(
      recipientEmail,
      recipientName,
      certificateType,
      result.certificateNumber,
      downloadUrl
    );

    logger.info(`Certificate email sent to ${recipientEmail} for ${certificateType} certificate`);
  }

  return {
    success: true,
    certificateNumber: result.certificateNumber,
    filePath: result.filePath,
    fileUrl: result.fileUrl,
    cloudinaryUrl: result.cloudinaryUrl,
    downloadUrl: result.cloudinaryUrl || `${process.env.BASE_URL || "http://localhost:3000"}${result.fileUrl}`,
    recipientEmail,
  };
};

export default {
  generateCertificateAndNotify,
};