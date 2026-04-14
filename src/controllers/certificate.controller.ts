/**
 * Certificate Controller
 * Handles certificate generation API endpoints
 */

import { Request, Response } from "express";
import { catchAsync } from "../utils/CatchAsync";
import { matchedData } from "express-validator";
import {
  generateBaptismCertificate,
  generateMarriageCertificate,
  generateMembershipCertificate,
} from "../services/certificate.service";
import { CertificateType } from "../types";
import path from "path";
import fs from "fs";
import { logger } from "../utils/logger";

export class CertificateController {
  /**
   * Generate a certificate (general handler)
   * POST /api/v1/certificates/generate
   */
  static generateCertificate = catchAsync(async (req: Request, res: Response) => {
    const data = matchedData(req) as any;
    const { type } = data;

    let result;

    switch (type) {
      case CertificateType.BAPTISM:
        result = await generateBaptismCertificate({
          recipientName: data.recipientName,
          dateOfBirth: data.dateOfBirth,
          placeOfBirth: data.placeOfBirth,
          parentsNames: data.parentsNames,
          godparentsNames: data.godparentsNames,
          baptismDate: data.baptismDate,
          officiatingMinister: data.officiatingMinister,
          ceremonyLocation: data.ceremonyLocation,
          churchName: data.churchName,
          churchAddress: data.churchAddress,
          pastorName: data.pastorName,
          pastorTitle: data.pastorTitle,
          signatureUrl: data.signatureUrl,
          includeSeal: data.includeSeal,
        });
        break;

      case CertificateType.MARRIAGE:
        result = await generateMarriageCertificate({
          groomName: data.groomName,
          groomFatherName: data.groomFatherName,
          groomMotherName: data.groomMotherName,
          brideName: data.brideName,
          brideFatherName: data.brideFatherName,
          brideMotherName: data.brideMotherName,
          marriageDate: data.marriageDate,
          marriageLocation: data.marriageLocation,
          witness1Name: data.witness1Name,
          witness2Name: data.witness2Name,
          witness1Phone: data.witness1Phone,
          witness2Phone: data.witness2Phone,
          officiatingMinister: data.officiatingMinister,
          churchName: data.churchName,
          churchAddress: data.churchAddress,
          pastorName: data.pastorName,
          pastorTitle: data.pastorTitle,
          signatureUrl: data.signatureUrl,
          includeSeal: data.includeSeal,
        });
        break;

      case CertificateType.MEMBERSHIP:
        result = await generateMembershipCertificate({
          memberName: data.memberName,
          membershipDate: data.membershipDate,
          membershipType: data.membershipType,
          cellGroup: data.cellGroup,
          churchName: data.churchName,
          churchAddress: data.churchAddress,
          pastorName: data.pastorName,
          pastorTitle: data.pastorTitle,
          signatureUrl: data.signatureUrl,
          includeSeal: data.includeSeal,
        });
        break;

      default:
        return res.status(400).json({
          success: false,
          message: `Unsupported certificate type: ${type}`,
        });
    }

    res.status(201).json({
      success: true,
      data: {
        certificateNumber: result.certificateNumber,
        filePath: result.filePath,
        fileUrl: result.fileUrl,
        downloadUrl: `/api/v1/certificates/download/${encodeURIComponent(path.basename(result.filePath))}`,
      },
    });
  });

  /**
   * Download a generated certificate PDF
   * GET /api/v1/certificates/download/:filename
   */
  static downloadCertificate = catchAsync(async (req: Request, res: Response) => {
    const { filename } = req.params;

    // Sanitize filename to prevent directory traversal
    const sanitizedFilename = path.basename(filename);
    const CERTIFICATES_DIR = process.env.CERTIFICATES_DIR || path.join(process.cwd(), "certificates");
    const filePath = path.join(CERTIFICATES_DIR, sanitizedFilename);

    // Check if file exists
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        message: "Certificate file not found",
      });
    }

    // Set appropriate headers for PDF download
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="${sanitizedFilename}"`);

    // Stream the file
    const fileStream = fs.createReadStream(filePath);
    fileStream.pipe(res);

    logger.info(`Certificate downloaded: ${sanitizedFilename}`);
  });

  /**
   * Generate baptism certificate (specific endpoint)
   * POST /api/v1/certificates/baptism
   */
  static generateBaptismCertificate = catchAsync(async (req: Request, res: Response) => {
    const data = matchedData(req) as any;

    const result = await generateBaptismCertificate({
      recipientName: data.recipientName,
      dateOfBirth: data.dateOfBirth,
      placeOfBirth: data.placeOfBirth,
      parentsNames: data.parentsNames,
      godparentsNames: data.godparentsNames,
      baptismDate: data.baptismDate,
      officiatingMinister: data.officiatingMinister,
      ceremonyLocation: data.ceremonyLocation,
      churchName: data.churchName,
      churchAddress: data.churchAddress,
      pastorName: data.pastorName,
      pastorTitle: data.pastorTitle,
      signatureUrl: data.signatureUrl,
      includeSeal: data.includeSeal,
    });

    res.status(201).json({
      success: true,
      data: {
        certificateNumber: result.certificateNumber,
        filePath: result.filePath,
        fileUrl: result.fileUrl,
        downloadUrl: `/api/v1/certificates/download/${encodeURIComponent(path.basename(result.filePath))}`,
      },
    });
  });

  /**
   * Generate marriage certificate (specific endpoint)
   * POST /api/v1/certificates/marriage
   */
  static generateMarriageCertificate = catchAsync(async (req: Request, res: Response) => {
    const data = matchedData(req) as any;

    const result = await generateMarriageCertificate({
      groomName: data.groomName,
      groomFatherName: data.groomFatherName,
      groomMotherName: data.groomMotherName,
      brideName: data.brideName,
      brideFatherName: data.brideFatherName,
      brideMotherName: data.brideMotherName,
      marriageDate: data.marriageDate,
      marriageLocation: data.marriageLocation,
      witness1Name: data.witness1Name,
      witness2Name: data.witness2Name,
      witness1Phone: data.witness1Phone,
      witness2Phone: data.witness2Phone,
      officiatingMinister: data.officiatingMinister,
      churchName: data.churchName,
      churchAddress: data.churchAddress,
      pastorName: data.pastorName,
      pastorTitle: data.pastorTitle,
      signatureUrl: data.signatureUrl,
      includeSeal: data.includeSeal,
    });

    res.status(201).json({
      success: true,
      data: {
        certificateNumber: result.certificateNumber,
        filePath: result.filePath,
        fileUrl: result.fileUrl,
        downloadUrl: `/api/v1/certificates/download/${encodeURIComponent(path.basename(result.filePath))}`,
      },
    });
  });

  /**
   * Generate membership certificate (specific endpoint)
   * POST /api/v1/certificates/membership
   */
  static generateMembershipCertificate = catchAsync(async (req: Request, res: Response) => {
    const data = matchedData(req) as any;

    const result = await generateMembershipCertificate({
      memberName: data.memberName,
      membershipDate: data.membershipDate,
      membershipType: data.membershipType,
      cellGroup: data.cellGroup,
      churchName: data.churchName,
      churchAddress: data.churchAddress,
      pastorName: data.pastorName,
      pastorTitle: data.pastorTitle,
      signatureUrl: data.signatureUrl,
      includeSeal: data.includeSeal,
    });

    res.status(201).json({
      success: true,
      data: {
        certificateNumber: result.certificateNumber,
        filePath: result.filePath,
        fileUrl: result.fileUrl,
        downloadUrl: `/api/v1/certificates/download/${encodeURIComponent(path.basename(result.filePath))}`,
      },
    });
  });
}