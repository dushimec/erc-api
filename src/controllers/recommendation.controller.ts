/**
 * Recommendation Controller
 * Handles recommendation letter PDF download endpoints
 */

import { Request, Response } from "express";
import { catchAsync } from "../utils/CatchAsync";
import path from "path";
import fs from "fs";
import { logger } from "../utils/logger";

export class RecommendationController {
  /**
   * Download a generated recommendation PDF
   * GET /api/v1/certifications/recommendations/download/:filename
   */
  static downloadRecommendation = catchAsync(async (req: Request, res: Response) => {
    const { filename } = req.params;

    // Sanitize filename to prevent directory traversal
    const sanitizedFilename = path.basename(filename);
    const RECOMMENDATIONS_DIR =
      process.env.RECOMMENDATIONS_DIR || path.join(process.cwd(), "recommendations");
    const filePath = path.join(RECOMMENDATIONS_DIR, sanitizedFilename);

    // Check if file exists
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        message: "Recommendation file not found",
      });
    }

    // Set appropriate headers for PDF download
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="${sanitizedFilename}"`);

    // Stream the file
    const fileStream = fs.createReadStream(filePath);
    fileStream.pipe(res);

    logger.info(`Recommendation downloaded: ${sanitizedFilename}`);
  });
}

export default RecommendationController;