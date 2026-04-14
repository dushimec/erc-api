import "dotenv/config";
import "./types";
import cors from "cors";
import helmet from "helmet";
import express, { Express, Request, Response, NextFunction } from "express";
import fs from "fs";
import path from "path";
import { logger } from "./utils/logger";
import { languagePreference } from "./middlewares/languagePreference";
import { requestLogger } from "./middlewares/requestLogger";
import { prisma } from "./config/database";
import swaggerRoutes from "./routes/swagger.route";
import { initializeCronJobs } from "./config/cron";
import mainRouter from "./routes";

const port = process.env.PORT || 3000;

const app: Express = express();

app.get("/", (req: Request, res: Response) => {

  res.json({ message: "Welcome to the ERChurch Management API (Build V10 - Resend API Integrated)" });

});
app.use(helmet());
app.use(
  cors({
    origin: true, // Allow all origins (reflects the request origin)
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
  })
);

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

// Request logging middleware
app.use(requestLogger);

if (process.env.NODE_ENV !== "production") {
  initializeCronJobs();
}

app.use(languagePreference);
app.use("/api/v1", mainRouter);

// Ensure local directories for generated files exist and serve them statically.
const CERTIFICATES_DIR = process.env.CERTIFICATES_DIR || path.join(process.cwd(), "certificates");
const RECOMMENDATIONS_DIR = process.env.RECOMMENDATIONS_DIR || path.join(process.cwd(), "recommendations");
fs.mkdirSync(CERTIFICATES_DIR, { recursive: true });
fs.mkdirSync(RECOMMENDATIONS_DIR, { recursive: true });

app.use("/certificates", express.static(CERTIFICATES_DIR));
app.use("/recommendations", express.static(RECOMMENDATIONS_DIR));

app.use("/api-docs", swaggerRoutes);

app.get("/health", (req: Request, res: Response) => {
  res.status(200).json({ status: "OK" });
});
app.listen(port, () => {
  logger.info(`🚀 Server running on port ${port}`);
});
prisma.$connect().then(() => {
  logger.info("⚡️ Connected to the database");
});

export default app;
