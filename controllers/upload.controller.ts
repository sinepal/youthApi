
import { Request, Response } from "express";

import {
  uploadImage,
  uploadDocument,
} from "../services/cloudinary.service";

// Upload program image
export const uploadProgramImage = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.file) {
      res.status(400).json({
        success: false,
        message: "Please select an image",
      });
      return;
    }

    const image = await uploadImage(req.file.buffer);

    res.status(201).json({
      success: true,
      message: "Image uploaded successfully",
      image: {
        url: image.url,
        publicId: image.publicId,
      },
    });
  } catch (error) {
    console.error("Image upload error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to upload image",
    });
  }
};

// Upload publication document
export const uploadPublicationDocument = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.file) {
      res.status(400).json({
        success: false,
        message: "Please select a document",
      });
      return;
    }

    const document = await uploadDocument(
      req.file.buffer,
      req.file.originalname,
      req.file.mimetype
    );

    res.status(201).json({
      success: true,
      message: "Document uploaded successfully",
      document,
    });
  } catch (error) {
    console.error("Document upload error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to upload document",
    });
  }
};
