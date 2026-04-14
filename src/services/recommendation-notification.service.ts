/**
 * Recommendation Notification Service
 * Handles recommendation letter generation and email notification when pastor approves a request
 */

import { prisma } from "../config/database";
import { sendRecommendationEmail } from "../config/email";
import { RequestStatus } from "@prisma/client";
import { logger } from "../utils/logger";
import puppeteer, { Browser, Page } from "puppeteer";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import path from "path";
import fs from "fs";
import { v4 as uuidv4 } from "uuid";
import { RecommendationType } from "../components/RecommendationLetter";
import { uploadFileToR2, isR2Enabled } from "../utils/storage";

// Import the RecommendationLetter component
import { RecommendationLetter } from "../components/RecommendationLetter";

// Environment configuration
const RECOMMENDATIONS_DIR = process.env.RECOMMENDATIONS_DIR || path.join(process.cwd(), "recommendations");
const STORAGE_PROVIDER = process.env.STORAGE_PROVIDER?.toLowerCase() || "r2";
const CHURCH_NAME = process.env.CHURCH_NAME || "The Redeemed Christian Church of God";
const CHURCH_ADDRESS = process.env.CHURCH_ADDRESS || "Your Church Address";
const DEFAULT_PASTOR_NAME = process.env.DEFAULT_PASTOR_NAME || "Pastor";
const DEFAULT_PASTOR_TITLE = process.env.DEFAULT_PASTOR_TITLE || "Senior Pastor";

// Ensure recommendations directory exists
const ensureRecommendationsDir = (): void => {
  if (!fs.existsSync(RECOMMENDATIONS_DIR)) {
    fs.mkdirSync(RECOMMENDATIONS_DIR, { recursive: true });
    logger.info(`Created recommendations directory: ${RECOMMENDATIONS_DIR}`);
  }
};

// Generate unique recommendation number
const generateRecommendationNumber = (type: RecommendationType): string => {
  const prefix = type === RecommendationType.CELL ? "CELL" : "CHR";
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

  logger.info("Initializing Puppeteer browser for recommendations...");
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
    logger.info("Recommendation Puppeteer browser closed");
  }
};

// Render recommendation letter to HTML string
const renderRecommendationToHTML = (data: {
  type: RecommendationType;
  recommendationNumber: string;
  churchName: string;
  churchAddress: string;
  issuedDate: Date;
  memberName: string;
  memberIdNumber: string;
  memberPhone?: string;
  memberEmail?: string;
  district?: string;
  sector?: string;
  churchCellName?: string;
  recommendationType?: string;
  cellRecommendation?: string;
  youthRecommendation?: string;
  pastorName?: string;
  pastorTitle?: string;
  approverName?: string;
}): string => {
  // Build props for RecommendationLetter component
  const letterProps = {
    type: data.type,
    recommendationNumber: data.recommendationNumber,
    churchName: data.churchName || CHURCH_NAME,
    churchAddress: data.churchAddress || CHURCH_ADDRESS,
    issuedDate: data.issuedDate,
    memberName: data.memberName,
    memberIdNumber: data.memberIdNumber,
    memberPhone: data.memberPhone,
    memberEmail: data.memberEmail,
    district: data.district,
    sector: data.sector,
    churchCellName: data.churchCellName,
    recommendationType: data.recommendationType,
    cellRecommendation: data.cellRecommendation,
    youthRecommendation: data.youthRecommendation,
    pastorName: data.pastorName || DEFAULT_PASTOR_NAME,
    pastorTitle: data.pastorTitle || DEFAULT_PASTOR_TITLE,
    approverName: data.approverName,
  };

  // Render React component to static HTML
  const htmlContent = renderToStaticMarkup(React.createElement(RecommendationLetter, letterProps));
  return htmlContent;
};

// Generate PDF from HTML
const generatePDF = async (htmlContent: string, filename: string): Promise<string> => {
  ensureRecommendationsDir();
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
    const filePath = path.join(RECOMMENDATIONS_DIR, filename);
    fs.writeFileSync(filePath, pdfBuffer);

    logger.info(`Recommendation PDF generated: ${filePath}`);
    return filePath;
  } finally {
    await page.close();
  }
};

// Interface for certificate request data
interface RecommendationRequestData {
  requestId: string;
  requestType: "cell-recommendation" | "church-recommendation";
  pastorName?: string;
  pastorTitle?: string;
  approverName?: string;
}

export const generateRecommendationAndNotify = async (data: RecommendationRequestData) => {
  const { requestId, requestType, pastorName, pastorTitle, approverName } = data;

  let result: { certificateNumber: string; filePath: string; fileUrl: string; cloudinaryUrl?: string } | undefined;
  let recipientEmail = "";
  let recipientName = "";

  if (requestType === "cell-recommendation") {
    // Get cell recommendation with details
    const cellRecommendation = await prisma.cellRecommendation.findUnique({
      where: { id: requestId },
    });

    if (!cellRecommendation) {
      throw new Error("Cell recommendation not found");
    }

    if (cellRecommendation.status !== RequestStatus.APPROVED) {
      throw new Error("Cell recommendation is not approved yet");
    }

    // Generate recommendation number
    const recommendationNumber = generateRecommendationNumber(RecommendationType.CELL);
    const issuedDate = new Date();

    // Render to HTML
    logger.info(`Rendering Cell Recommendation to HTML...`);
    const htmlContent = renderRecommendationToHTML({
      type: RecommendationType.CELL,
      recommendationNumber,
      churchName: CHURCH_NAME,
      churchAddress: CHURCH_ADDRESS,
      issuedDate,
      memberName: cellRecommendation.names,
      memberIdNumber: cellRecommendation.idNumber,
      memberPhone: cellRecommendation.phone || undefined,
      memberEmail: cellRecommendation.email || undefined,
      district: cellRecommendation.district,
      sector: cellRecommendation.sector,
      churchCellName: cellRecommendation.churchCellName,
      pastorName,
      pastorTitle,
      approverName,
    });

    // Generate PDF
    const sanitizedName = sanitizeFilename(cellRecommendation.names);
    const filename = `${recommendationNumber}-${sanitizedName}.pdf`;
    const filePath = await generatePDF(htmlContent, filename);

    let cloudinaryUrl: string | undefined;
    if (STORAGE_PROVIDER === "r2" && isR2Enabled()) {
      try {
        logger.info(`Uploading recommendation to Cloudflare R2: ${recommendationNumber}`);
        cloudinaryUrl = await uploadFileToR2(filePath, path.basename(filePath));
        logger.info(`Recommendation uploaded to Cloudflare R2: ${cloudinaryUrl}`);
      } catch (uploadError) {
        logger.warn("Failed to upload recommendation to Cloudflare R2, continuing with local file", uploadError);
      }
    }

    result = {
      certificateNumber: recommendationNumber,
      filePath,
      fileUrl: cloudinaryUrl || `/api/v1/certifications/recommendations/download/${encodeURIComponent(path.basename(filePath))}`,
      cloudinaryUrl,
    };

    recipientEmail = cellRecommendation.email || "";
    recipientName = cellRecommendation.names;
  } else if (requestType === "church-recommendation") {
    // Get church recommendation with details
    const churchRecommendation = await prisma.churchRecommendation.findUnique({
      where: { id: requestId },
    });

    if (!churchRecommendation) {
      throw new Error("Church recommendation not found");
    }

    if (churchRecommendation.status !== RequestStatus.APPROVED) {
      throw new Error("Church recommendation is not approved yet");
    }

    // Generate recommendation number
    const recommendationNumber = generateRecommendationNumber(RecommendationType.CHURCH);
    const issuedDate = new Date();

    // Render to HTML
    logger.info(`Rendering Church Recommendation to HTML...`);
    const htmlContent = renderRecommendationToHTML({
      type: RecommendationType.CHURCH,
      recommendationNumber,
      churchName: CHURCH_NAME,
      churchAddress: CHURCH_ADDRESS,
      issuedDate,
      memberName: churchRecommendation.name,
      memberIdNumber: churchRecommendation.idNumber,
      memberPhone: churchRecommendation.phone || undefined,
      memberEmail: churchRecommendation.email || undefined,
      district: churchRecommendation.district,
      sector: churchRecommendation.sector,
      recommendationType: churchRecommendation.type,
      cellRecommendation: churchRecommendation.cellRecommendation,
      youthRecommendation: churchRecommendation.youthRecommendation || undefined,
      pastorName,
      pastorTitle,
      approverName,
    });

    // Generate PDF
    const sanitizedName = sanitizeFilename(churchRecommendation.name);
    const filename = `${recommendationNumber}-${sanitizedName}.pdf`;
    const filePath = await generatePDF(htmlContent, filename);

    let cloudinaryUrl: string | undefined;
    if (STORAGE_PROVIDER === "r2" && isR2Enabled()) {
      try {
        logger.info(`Uploading recommendation to Cloudflare R2: ${recommendationNumber}`);
        cloudinaryUrl = await uploadFileToR2(filePath, path.basename(filePath));
        logger.info(`Recommendation uploaded to Cloudflare R2: ${cloudinaryUrl}`);
      } catch (uploadError) {
        logger.warn("Failed to upload recommendation to Cloudflare R2, continuing with local file", uploadError);
      }
    }

    result = {
      certificateNumber: recommendationNumber,
      filePath,
      fileUrl: cloudinaryUrl || `/api/v1/certifications/recommendations/download/${encodeURIComponent(path.basename(filePath))}`,
      cloudinaryUrl,
    };

    recipientEmail = churchRecommendation.email || "";
    recipientName = churchRecommendation.name;
  }

  // Handle case where result is undefined
  if (!result) {
    throw new Error("Failed to generate recommendation");
  }

  // Send email notification
  if (recipientEmail) {
    const downloadUrl = result.cloudinaryUrl || `${process.env.BASE_URL || "http://localhost:3000"}${result.fileUrl}`;

    await sendRecommendationEmail(
      recipientEmail,
      recipientName,
      requestType === "cell-recommendation" ? "Cell" : "Church",
      result.certificateNumber,
      downloadUrl
    );

    logger.info(
      `Recommendation email sent to ${recipientEmail} for ${requestType} recommendation`
    );
  }

  return {
    success: true,
    recommendationNumber: result.certificateNumber,
    filePath: result.filePath,
    fileUrl: result.fileUrl,
    downloadUrl: `${process.env.BASE_URL || "http://localhost:3000"}${result.fileUrl}`,
    recipientEmail,
  };
};

export default {
  generateRecommendationAndNotify,
  closeBrowser,
};