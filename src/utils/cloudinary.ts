import { v2 as cloudinary, UploadApiResponse } from "cloudinary";
import { logger } from "./logger";
import { createErrorMessage } from "./AppError";

const svgToDataUrl = (svgContent: string): string => {
  const encodedSvg = Buffer.from(svgContent).toString("base64");
  return `data:image/svg+xml;base64,${encodedSvg}`;
};

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export const uploadToCloudinary = async (
  file: string,
  isSvg: boolean = false
): Promise<UploadApiResponse> => {
  try {

    if (isSvg) {
      const dataUrl = svgToDataUrl(file);

      return await cloudinary.uploader.upload(dataUrl, {
        folder: "church/profiles",
        public_id: `avatar_${Date.now()}`,
        resource_type: "image",
        format: "svg",
      });
    };

    // Log the start of the file string to debug
    console.error(`[DEBUG] Cloudinary Utils: Uploading file. Length: ${file.length}, Start: ${file.substring(0, 50)}...`);

    return await cloudinary.uploader.upload(file, {
      folder: "churchDocument/profiles",
      resource_type: "auto",
    });
  } catch (error) {
    logger.error("Failed to upload image to Cloudinary", { action: "cloudinary_upload", error: (error as Error).message });
    logger.debug(`Failed file content (truncated): ${file.substring(0, 100)}...`);
    throw new Error(createErrorMessage("AVATAR_UPLOAD_FAILED"));
  }
};

export default cloudinary;
