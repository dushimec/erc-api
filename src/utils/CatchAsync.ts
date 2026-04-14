import { NextFunction, Request, Response } from "express";
import { logger } from "./logger";


type AsyncRequestHandler = (
  req: Request,
  res: Response,
  next: NextFunction
) => Promise<any>;

export const catchAsync = (fn: AsyncRequestHandler) => {
  return (req: Request, res: Response, next: NextFunction) => {
    fn(req, res, next).catch((error: any) => {
      let message = error?.message || "Internal server error.";
      const errorMsg = error.message?.toLowerCase() || "";
      const isTimeout = errorMsg.includes("timeout") || error.code === "P2024";

      if (isTimeout) {
        // Detailed log for the server
        logger.error(`[CRITICAL TIMEOUT] Path: ${req.path}, Code: ${error.code}, Message: ${error.message}`);

        if (errorMsg.includes("pool")) {
          message = "Database is busy (Render connection limit). Please try again in 5 seconds.";
        } else {
          message = "The server is taking too long to respond. This might be a database delay.";
        }
      }

      return res.status(500).json({
        success: false,
        message
      });
    });



  };
};
