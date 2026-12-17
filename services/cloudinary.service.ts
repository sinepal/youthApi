
import { UploadApiResponse } from "cloudinary";
import cloudinary from "../config/cloudinary";
import { randomUUID } from "node:crypto";
import { extname } from "node:path";

interface UploadImageResult {
  url: string;
  publicId: string;
}

interface UploadDocumentResult {
  url: string;
  publicId: string;
  originalName: string;
  mimeType: string;
  format: string;
  size: number;
}

// Upload image buffer to Cloudinary
export const uploadImage = (
  fileBuffer: Buffer
): Promise<UploadImageResult> => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "youth-initiative/programs",
        resource_type: "image",
      },
      (error, result?: UploadApiResponse) => {
        if (error || !result) {
          reject(error || new Error("Image upload failed"));
          return;
        }

        resolve({
          url: result.secure_url,
          publicId: result.public_id,
        });
      }
    );

    uploadStream.end(fileBuffer);
  });
};

// Delete image from Cloudinary
export const deleteImage = async (
  publicId: string
): Promise<void> => {
  const result = await cloudinary.uploader.destroy(publicId, {
    resource_type: "image",
  });

  if (
    result.result !== "ok" &&
    result.result !== "not found"
  ) {
    throw new Error(
      `Cloudinary image deletion failed: ${result.result}`
    );
  }
};

// Upload document buffer to Cloudinary
export const uploadDocument = (
  fileBuffer: Buffer,
  originalName: string,
  mimeType: string
): Promise<UploadDocumentResult> => {
  return new Promise((resolve, reject) => {
    const extension = extname(originalName).toLowerCase();

    const publicId = `${randomUUID()}${extension}`;

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "youth-initiative/publications",
        resource_type: "raw",
        public_id: publicId,
      },
      (error, result?: UploadApiResponse) => {
        if (error || !result) {
          reject(error || new Error("Document upload failed"));
          return;
        }

        resolve({
          url: result.secure_url,
          publicId: result.public_id,
          originalName,
          mimeType,
          format: extension.replace(".", "").toUpperCase(),
          size: result.bytes,
        });
      }
    );

    uploadStream.end(fileBuffer);
  });
};

// Delete document from Cloudinary
export const deleteDocument = async (
  publicId: string
): Promise<void> => {
  const result = await cloudinary.uploader.destroy(publicId, {
    resource_type: "raw",
  });

  if (
    result.result !== "ok" &&
    result.result !== "not found"
  ) {
    throw new Error(
      `Cloudinary document deletion failed: ${result.result}`
    );
  }
};
