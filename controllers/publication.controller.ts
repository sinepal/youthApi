
import { Request, Response } from "express";
import mongoose from "mongoose";

import Publication, {
  PUBLICATION_CATEGORIES,
} from "../models/Publication";

import { deleteDocument } from "../services/cloudinary.service";

const CLOUDINARY_FOLDER = "youth-initiative/publications";

const ALLOWED_DOCUMENT_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

interface PublicationFile {
  url: string;
  publicId: string;
  originalName: string;
  mimeType: string;
  format: string;
  size: number;
}

// Validate document metadata received from the frontend
const isValidPublicationFile = (
  file: unknown
): file is PublicationFile => {
  if (!file || typeof file !== "object") {
    return false;
  }

  const document = file as Record<string, unknown>;

  if (
    typeof document.url !== "string" ||
    typeof document.publicId !== "string" ||
    typeof document.originalName !== "string" ||
    typeof document.mimeType !== "string" ||
    typeof document.format !== "string" ||
    typeof document.size !== "number"
  ) {
    return false;
  }

  if (
    !document.url.startsWith("https://res.cloudinary.com/") ||
    !document.publicId.startsWith(`${CLOUDINARY_FOLDER}/`) ||
    !document.originalName.trim() ||
    !ALLOWED_DOCUMENT_TYPES.includes(document.mimeType) ||
    !["PDF", "DOC", "DOCX"].includes(document.format) ||
    !Number.isSafeInteger(document.size) ||
    document.size <= 0
  ) {
    return false;
  }

  return true;
};

// Get all publications
export const getPublications = async (
  _req: Request,
  res: Response
): Promise<void> => {
  try {
    const publications = await Publication.find().sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      count: publications.length,
      data: publications,
    });
  } catch (error) {
    console.error("Get publications error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch publications",
    });
  }
};

// Get a single publication
export const getPublicationById = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid publication ID",
      });
      return;
    }

    const publication = await Publication.findById(id);

    if (!publication) {
      res.status(404).json({
        success: false,
        message: "Publication not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: publication,
    });
  } catch (error) {
    console.error("Get publication error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch publication",
    });
  }
};

// Create publication using JSON
export const createPublication = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const {
      title,
      category,
      description,
      format,
      year,
      file,
    } = req.body;

    if (
      typeof title !== "string" ||
      !title.trim() ||
      typeof description !== "string" ||
      !description.trim() ||
      typeof category !== "string"
    ) {
      res.status(400).json({
        success: false,
        message: "Title, category and description are required",
      });
      return;
    }

    if (
      !PUBLICATION_CATEGORIES.includes(
        category as (typeof PUBLICATION_CATEGORIES)[number]
      )
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid publication category",
      });
      return;
    }

    if (
      (format !== undefined && typeof format !== "string") ||
      (year !== undefined && typeof year !== "string")
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid format or year",
      });
      return;
    }

    if (file !== undefined && !isValidPublicationFile(file)) {
      res.status(400).json({
        success: false,
        message: "Invalid document metadata",
      });
      return;
    }

    const publication = await Publication.create({
      title: title.trim(),
      category,
      description: description.trim(),
      format:
        typeof format === "string" && format.trim()
          ? format.trim()
          : file
            ? `${file.format} document`
            : "Document availability to be confirmed",
      year: typeof year === "string" ? year.trim() : "",
      file: file || undefined,
    });

    res.status(201).json({
      success: true,
      message: "Publication created successfully",
      data: publication,
    });
  } catch (error) {
    console.error("Create publication error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to create publication",
    });
  }
};

// Update publication using JSON
export const updatePublication = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    const {
      title,
      category,
      description,
      format,
      year,
      file,
      removeFile,
    } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid publication ID",
      });
      return;
    }

    if (file !== undefined && removeFile === true) {
      res.status(400).json({
        success: false,
        message: "Upload or remove a document, not both",
      });
      return;
    }

    if (
      title !== undefined &&
      (typeof title !== "string" || !title.trim())
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid title",
      });
      return;
    }

    if (
      description !== undefined &&
      (typeof description !== "string" || !description.trim())
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid description",
      });
      return;
    }

    if (
      category !== undefined &&
      (
        typeof category !== "string" ||
        !PUBLICATION_CATEGORIES.includes(
          category as (typeof PUBLICATION_CATEGORIES)[number]
        )
      )
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid publication category",
      });
      return;
    }

    if (
      (format !== undefined && typeof format !== "string") ||
      (year !== undefined && typeof year !== "string")
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid format or year",
      });
      return;
    }

    if (
      removeFile !== undefined &&
      typeof removeFile !== "boolean"
    ) {
      res.status(400).json({
        success: false,
        message: "removeFile must be a boolean",
      });
      return;
    }

    if (file !== undefined && !isValidPublicationFile(file)) {
      res.status(400).json({
        success: false,
        message: "Invalid document metadata",
      });
      return;
    }

    const publication = await Publication.findById(id);

    if (!publication) {
      res.status(404).json({
        success: false,
        message: "Publication not found",
      });
      return;
    }

    const oldPublicId = publication.file?.publicId;

    if (title !== undefined) {
      publication.title = title.trim();
    }

    if (category !== undefined) {
      publication.category = category;
    }

    if (description !== undefined) {
      publication.description = description.trim();
    }

    if (format !== undefined) {
      publication.format = format.trim();
    }

    if (year !== undefined) {
      publication.year = year.trim();
    }

    // Replace document metadata
    if (file !== undefined) {
      publication.file = file;
      publication.format = `${file.format} document`;
    }

    // Remove existing document
    if (removeFile === true) {
      publication.set("file", undefined);
      publication.format = "Document availability to be confirmed";
    }

    await publication.save();

    // Delete previous Cloudinary document after database update
    if (
      oldPublicId &&
      (file !== undefined || removeFile === true)
    ) {
      try {
        await deleteDocument(oldPublicId);
      } catch (cleanupError) {
        console.error(
          "Old publication document cleanup error:",
          cleanupError
        );
      }
    }

    res.status(200).json({
      success: true,
      message: "Publication updated successfully",
      data: publication,
    });
  } catch (error) {
    console.error("Update publication error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update publication",
    });
  }
};

// Delete publication
export const deletePublication = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid publication ID",
      });
      return;
    }

    const publication = await Publication.findById(id);

    if (!publication) {
      res.status(404).json({
        success: false,
        message: "Publication not found",
      });
      return;
    }

    const publicId = publication.file?.publicId;

    await publication.deleteOne();

    if (publicId) {
      try {
        await deleteDocument(publicId);
      } catch (cleanupError) {
        console.error(
          "Cloudinary document cleanup error:",
          cleanupError
        );
      }
    }

    res.status(200).json({
      success: true,
      message: "Publication deleted successfully",
    });
  } catch (error) {
    console.error("Delete publication error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete publication",
    });
  }
};
