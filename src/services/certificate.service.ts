/**
 * Certificate Generation Service
 * Uses React + react-dom/server to render certificate to HTML
 * Uses Puppeteer to generate PDF from the HTML
 */

import puppeteer, { Browser, Page } from "puppeteer";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import path from "path";
import fs from "fs";
import { v4 as uuidv4 } from "uuid";
import { logger } from "../utils/logger";
import { CertificateType } from "../types";
import { uploadToCloudinary } from "../utils/cloudinary";
import { uploadFileToR2, isR2Enabled } from "../utils/storage";

// Import the Certificate component
import { Certificate } from "../components/Certificate";

// Environment configuration
const CERTIFICATES_DIR = process.env.CERTIFICATES_DIR || path.join(process.cwd(), "certificates");
const STORAGE_PROVIDER = process.env.STORAGE_PROVIDER?.toLowerCase() || "r2";
const ENABLE_CLOUDINARY_UPLOAD = STORAGE_PROVIDER === "cloudinary" && process.env.ENABLE_CLOUDINARY_UPLOAD?.toLowerCase() !== "false";
const CHURCH_NAME = process.env.CHURCH_NAME || "The Redeemed Christian Church of God";
const CHURCH_ADDRESS = process.env.CHURCH_ADDRESS || "Your Church Address";
const DEFAULT_PASTOR_NAME = process.env.DEFAULT_PASTOR_NAME || "Pastor Name";
const DEFAULT_PASTOR_TITLE = process.env.DEFAULT_PASTOR_TITLE || "Senior Pastor";

// Ensure certificates directory exists
const ensureCertificatesDir = (): void => {
  if (!fs.existsSync(CERTIFICATES_DIR)) {
    fs.mkdirSync(CERTIFICATES_DIR, { recursive: true });
    logger.info(`Created certificates directory: ${CERTIFICATES_DIR}`);
  }
};

// Generate unique certificate number
const generateCertificateNumber = (type: CertificateType): string => {
  const prefix = type.substring(0, 3).toUpperCase();
  const year = new Date().getFullYear();
  const uuid = uuidv4().split("-")[0].toUpperCase();
  return `${prefix}-${year}-${uuid}`;
};

// Sanitize filename
const sanitizeFilename = (name: string): string => {
  return name
    .replace(/[^a-zA-Z0-9\-_]/g, "_")
    .replace(/_{2,}/g, "_")
    .substring(0, 100);
};

// Certificate data interface
interface CertificateData {
  type: CertificateType;
  recipientName?: string;
  churchName?: string;
  churchAddress?: string;
  pastorName?: string;
  pastorTitle?: string;
  signatureUrl?: string;
  includeSeal?: boolean;
  // Baptism specific
  dateOfBirth?: string;
  parentsNames?: string;
  godparentsNames?: string;
  baptismDate?: string;
  officiatingMinister?: string;
  ceremonyLocation?: string;
  // Marriage specific
  groomName?: string;
  brideName?: string;
  marriageDate?: string;
  marriageLocation?: string;
  witness1Name?: string;
  witness2Name?: string;
  witness1Phone?: string;
  witness2Phone?: string;
  // Membership specific
  membershipDate?: string;
  membershipType?: string;
  cellGroup?: string;
  // Approver info
  approverName?: string;
}

// Puppeteer browser instance (lazy initialization)
let browser: Browser | null = null;

// Get or create Puppeteer browser
const getBrowser = async (): Promise<Browser> => {
  // If browser exists and is connected, try to use it
  if (browser && browser.connected) {
    try {
      // Test if browser is still responsive
      await browser.version();
      return browser;
    } catch {
      // Browser is disconnected, close and recreate
      logger.warn("Puppeteer browser disconnected, creating new instance...");
      browser = null;
    }
  }

  logger.info("Initializing Puppeteer browser...");
  
  // Let Puppeteer manage userDataDir automatically (uses temp directory internally)
  browser = await puppeteer.launch({
    headless: true,
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-dev-shm-usage",
      "--disable-gpu",
      "--font-render-hinting: none",
    ],
  });
  logger.info("Puppeteer browser initialized successfully");
  return browser;
};

// Close browser connection
export const closeBrowser = async (): Promise<void> => {
  if (browser) {
    await browser.close();
    browser = null;
    logger.info("Puppeteer browser closed");
  }
};

// Render certificate component to HTML string
const renderCertificateToHTML = (data: CertificateData): string => {
  const certificateNumber = generateCertificateNumber(data.type);
  const issuedDate = new Date();

  // Build props for Certificate component
  const certificateProps = {
    type: data.type,
    certificateNumber,
    churchName: data.churchName || CHURCH_NAME,
    churchAddress: data.churchAddress || CHURCH_ADDRESS,
    issuedDate,
    recipientName: data.recipientName,
    pastorName: data.pastorName || DEFAULT_PASTOR_NAME,
    pastorTitle: data.pastorTitle || DEFAULT_PASTOR_TITLE,
    signatureUrl: data.signatureUrl,
    includeSeal: data.includeSeal !== false,
    // Baptism
    dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth) : undefined,
    parentsNames: data.parentsNames,
    godparentsNames: data.godparentsNames,
    baptismDate: data.baptismDate ? new Date(data.baptismDate) : undefined,
    officiatingMinister: data.officiatingMinister,
    ceremonyLocation: data.ceremonyLocation,
    // Marriage
    groomName: data.groomName,
    brideName: data.brideName,
    marriageDate: data.marriageDate ? new Date(data.marriageDate) : undefined,
    marriageLocation: data.marriageLocation,
    witness1Name: data.witness1Name,
    witness2Name: data.witness2Name,
    // Membership
    membershipDate: data.membershipDate ? new Date(data.membershipDate) : undefined,
    membershipType: data.membershipType,
    // Approver
    approverName: data.approverName,
  };

  // Render React component to static HTML
  const htmlContent = renderToStaticMarkup(React.createElement(Certificate, certificateProps));
  return htmlContent;
};

// Generate PDF from HTML
const generatePDF = async (htmlContent: string, filename: string): Promise<string> => {
  const browserInstance = await getBrowser();
  
  // Create new page
  const page: Page = await browserInstance.newPage();
  
  try {
    // Set viewport for landscape A4
    await page.setViewport({
      width: 1123,
      height: 794,
      deviceScaleFactor: 1,
    });

    // Set content with increased timeout
    await page.setContent(htmlContent, {
      waitUntil: "domcontentloaded",
      timeout: 60000, // 60 seconds timeout
    });

    // Wait for fonts to load
    await page.evaluate(async () => {
      return document.fonts.ready;
    });

    // Generate PDF
    const pdfBuffer = await page.pdf({
      format: "A4",
      landscape: true,
      printBackground: true,
      margin: {
        top: "0px",
        right: "0px",
        bottom: "0px",
        left: "0px",
      },
    });

    // Save PDF to file
    const filePath = path.join(CERTIFICATES_DIR, filename);
    fs.writeFileSync(filePath, pdfBuffer);
    
    logger.info(`Certificate PDF generated: ${filePath}`);
    return filePath;
  } finally {
    await page.close();
  }
};

// Main function to generate certificate
export const generateCertificate = async (
  data: CertificateData
): Promise<{
  certificateNumber: string;
  filePath: string;
  fileUrl: string;
  cloudinaryUrl?: string;
}> => {
  try {
    // Ensure certificates directory exists
    ensureCertificatesDir();

    // Validate certificate type
    if (!Object.values(CertificateType).includes(data.type)) {
      throw new Error(`Invalid certificate type: ${data.type}`);
    }

    // Generate certificate number
    const certificateNumber = generateCertificateNumber(data.type);

    // Sanitize filename
    const sanitizedName = sanitizeFilename(data.recipientName || data.groomName || data.brideName || "certificate");
    const filename = `${certificateNumber}-${sanitizedName}.pdf`;

    // Render certificate to HTML
    logger.info(`Rendering ${data.type} certificate to HTML...`);
    const htmlContent = renderCertificateToHTML(data);

    // Generate PDF
    logger.info(`Generating PDF for certificate: ${certificateNumber}`);
    const filePath = await generatePDF(htmlContent, filename);

    // Upload to storage based on configuration.
    let cloudinaryUrl: string | undefined;

    if (ENABLE_CLOUDINARY_UPLOAD) {
      try {
        logger.info(`Uploading certificate to Cloudinary: ${certificateNumber}`);
        const uploadResult = await uploadToCloudinary(filePath, false);
        cloudinaryUrl = uploadResult.secure_url;
        logger.info(`Certificate uploaded to Cloudinary: ${cloudinaryUrl}`);
      } catch (uploadError) {
        logger.warn("Failed to upload certificate to Cloudinary, continuing with local file", uploadError);
      }
    }

    if (!cloudinaryUrl && STORAGE_PROVIDER === "r2" && isR2Enabled()) {
      try {
        logger.info(`Uploading certificate to Cloudflare R2: ${certificateNumber}`);
        cloudinaryUrl = await uploadFileToR2(filePath, path.basename(filePath));
        logger.info(`Certificate uploaded to Cloudflare R2: ${cloudinaryUrl}`);
      } catch (uploadError) {
        logger.warn("Failed to upload certificate to Cloudflare R2, continuing with local file", uploadError);
      }
    }

    // Generate file URL (adjust based on your server config)
    const fileUrl = cloudinaryUrl || `/api/v1/certificates/download/${encodeURIComponent(path.basename(filePath))}`;

    logger.info(`Certificate generated successfully: ${certificateNumber}`);

    return {
      certificateNumber,
      filePath,
      fileUrl,
      cloudinaryUrl,
    };
  } catch (error) {
    logger.error("Error generating certificate:", error);
    throw error;
  }
};

// Generate baptism certificate
export const generateBaptismCertificate = async (data: {
  recipientName: string;
  dateOfBirth: string;
  placeOfBirth?: string;
  parentsNames: string;
  godparentsNames?: string;
  baptismDate: string;
  officiatingMinister: string;
  ceremonyLocation: string;
  churchName?: string;
  churchAddress?: string;
  pastorName?: string;
  pastorTitle?: string;
  signatureUrl?: string;
  includeSeal?: boolean;
  approverName?: string;
}) => {
  return generateCertificate({
    type: CertificateType.BAPTISM,
    ...data,
  });
};

// Generate marriage certificate
export const generateMarriageCertificate = async (data: {
  groomName: string;
  groomFatherName?: string;
  groomMotherName?: string;
  brideName: string;
  brideFatherName?: string;
  brideMotherName?: string;
  marriageDate: string;
  marriageLocation: string;
  witness1Name: string;
  witness2Name: string;
  witness1Phone?: string;
  witness2Phone?: string;
  officiatingMinister: string;
  churchName?: string;
  churchAddress?: string;
  pastorName?: string;
  pastorTitle?: string;
  signatureUrl?: string;
  includeSeal?: boolean;
  approverName?: string;
}) => {
  return generateCertificate({
    type: CertificateType.MARRIAGE,
    ...data,
  });
};

// Generate membership certificate
export const generateMembershipCertificate = async (data: {
  memberName: string;
  membershipDate: string;
  membershipType?: string;
  cellGroup?: string;
  churchName?: string;
  churchAddress?: string;
  pastorName?: string;
  pastorTitle?: string;
  signatureUrl?: string;
  includeSeal?: boolean;
}) => {
  return generateCertificate({
    type: CertificateType.MEMBERSHIP,
    recipientName: data.memberName,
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
};

// Cleanup function for graceful shutdown
export const cleanupCertificateService = async (): Promise<void> => {
  await closeBrowser();
  logger.info("Certificate service cleanup completed");
};

export default {
  generateCertificate,
  generateBaptismCertificate,
  generateMarriageCertificate,
  generateMembershipCertificate,
  cleanupCertificateService,
  closeBrowser,
};