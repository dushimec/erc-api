import fs from "fs";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { logger } from "./logger";

const STORAGE_PROVIDER = process.env.STORAGE_PROVIDER?.toLowerCase() || "r2";
const R2_BUCKET = process.env.R2_BUCKET || "";
const R2_ENDPOINT = process.env.R2_ENDPOINT || "";
const R2_PUBLIC_URL = process.env.R2_PUBLIC_URL || "";
const R2_REGION = process.env.R2_REGION || "auto";
const R2_ACCESS_KEY_ID = process.env.R2_ACCESS_KEY_ID || "";
const R2_SECRET_ACCESS_KEY = process.env.R2_SECRET_ACCESS_KEY || "";

const isR2Provider = STORAGE_PROVIDER === "r2" || STORAGE_PROVIDER === "cloudflare";

const isR2Configured = (): boolean => {
  return (
    isR2Provider &&
    R2_BUCKET !== "" &&
    R2_ENDPOINT !== "" &&
    R2_PUBLIC_URL !== "" &&
    R2_ACCESS_KEY_ID !== "" &&
    R2_SECRET_ACCESS_KEY !== ""
  );
};

const getR2Client = (): S3Client => {
  if (!isR2Configured()) {
    throw new Error("Cloudflare R2 is not configured properly.");
  }

  return new S3Client({
    region: R2_REGION,
    endpoint: R2_ENDPOINT,
    credentials: {
      accessKeyId: R2_ACCESS_KEY_ID,
      secretAccessKey: R2_SECRET_ACCESS_KEY,
    },
  });
};

export const isR2Enabled = (): boolean => isR2Configured();

export const getR2PublicUrl = (key: string): string => {
  return `${R2_PUBLIC_URL.replace(/\/$/, "")}/${encodeURI(key)}`;
};

export const uploadFileToR2 = async (
  filePath: string,
  key: string,
  contentType = "application/pdf"
): Promise<string> => {
  const client = getR2Client();
  const body = fs.readFileSync(filePath);

  const command = new PutObjectCommand({
    Bucket: R2_BUCKET,
    Key: key,
    Body: body,
    ContentType: contentType,
  });

  await client.send(command);
  const publicUrl = getR2PublicUrl(key);
  logger.info(`Uploaded file to Cloudflare R2: ${publicUrl}`);
  return publicUrl;
};
