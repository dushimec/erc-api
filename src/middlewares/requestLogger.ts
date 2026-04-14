import { logger } from "../utils/logger";
import { Request, Response, NextFunction } from "express";

export const requestLogger = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const start = Date.now();
  
  // Capture response finish event to log after request completes
  res.on('finish', () => {
    const duration = Date.now() - start;
    const logData = {
      method: req.method,
      url: req.originalUrl,
      path: req.path,
      query: req.query,
      params: req.params,
      headers: {
        'content-type': req.headers['content-type'],
        'authorization': req.headers['authorization'] ? '[REDACTED]' : undefined,
        'user-agent': req.headers['user-agent'],
      },
      ip: req.ip || req.socket.remoteAddress,
      statusCode: res.statusCode,
      duration: `${duration}ms`,
    };
    
    if (res.statusCode >= 400) {
      logger.warn(`Request completed with error: ${req.method} ${req.originalUrl} - Status: ${res.statusCode}`, { action: 'request_log', meta: logData });
    } else {
      logger.info(`⚡️[${req.method}] ${req.originalUrl} - ${res.statusCode} - ${duration}ms`, { action: 'request_log', meta: logData });
    }
  });

  next();
};
