
import { Request, Response } from "express";
import mongoose from "mongoose";

import Procurement, {
  PROCUREMENT_CATEGORIES,
} from "../models/Procurement";

import { deleteDocument } from "../services/cloudinary.service";

const CLOUDINARY_FOLDER = "youth-initiative/publications";

const ALLOWED_DOCUMENT_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

interface ProcurementFile {
  url: string;
  publicId: string;
  originalName: string;
  mimeType: string;
  format: string;
  size: number;
}

// Validate document metadata received from the frontend
const isValidProcurementFile = (
  file: unknown
): file is ProcurementFile => {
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

// Get all procurement notices
export const getProcurements = async (
  _req: Request,
  res: Response
): Promise<void> => {
  try {
    const procurements = await Procurement.find().sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      count: procurements.length,
      data: procurements,
    });
  } catch (error) {
    console.error("Get procurements error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch procurement notices",
    });
  }
};

// Get a single procurement notice
export const getProcurementById = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid procurement ID",
      });
      return;
    }

    const procurement = await Procurement.findById(id);

    if (!procurement) {
      res.status(404).json({
        success: false,
        message: "Procurement notice not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: procurement,
    });
  } catch (error) {
    console.error("Get procurement error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch procurement notice",
    });
  }
};

// Create procurement notice
export const createProcurement = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const {
      title,
      category,
      description,
      publishedDate,
      deadline,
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
      !PROCUREMENT_CATEGORIES.includes(
        category as (typeof PROCUREMENT_CATEGORIES)[number]
      )
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid procurement category",
      });
      return;
    }

    if (
      (publishedDate !== undefined &&
        typeof publishedDate !== "string") ||
      (deadline !== undefined &&
        typeof deadline !== "string")
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid procurement dates",
      });
      return;
    }

    if (file !== undefined && !isValidProcurementFile(file)) {
      res.status(400).json({
        success: false,
        message: "Invalid document metadata",
      });
      return;
    }

    const procurement = await Procurement.create({
      title: title.trim(),
      category,
      description: description.trim(),
      publishedDate:
        typeof publishedDate === "string"
          ? publishedDate.trim()
          : "",
      deadline:
        typeof deadline === "string"
          ? deadline.trim()
          : "",
      file: file || undefined,
    });

    res.status(201).json({
      success: true,
      message: "Procurement notice created successfully",
      data: procurement,
    });
  } catch (error) {
    console.error("Create procurement error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to create procurement notice",
    });
  }
};

// Update procurement notice
export const updateProcurement = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    const {
      title,
      category,
      description,
      publishedDate,
      deadline,
      file,
      removeFile,
    } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid procurement ID",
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
        !PROCUREMENT_CATEGORIES.includes(
          category as (typeof PROCUREMENT_CATEGORIES)[number]
        )
      )
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid procurement category",
      });
      return;
    }

    if (
      (publishedDate !== undefined &&
        typeof publishedDate !== "string") ||
      (deadline !== undefined &&
        typeof deadline !== "string")
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid procurement dates",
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

    if (file !== undefined && !isValidProcurementFile(file)) {
      res.status(400).json({
        success: false,
        message: "Invalid document metadata",
      });
      return;
    }

    const procurement = await Procurement.findById(id);

    if (!procurement) {
      res.status(404).json({
        success: false,
        message: "Procurement notice not found",
      });
      return;
    }

    const oldPublicId = procurement.file?.publicId;

    if (title !== undefined) {
      procurement.title = title.trim();
    }

    if (category !== undefined) {
      procurement.category = category;
    }

    if (description !== undefined) {
      procurement.description = description.trim();
    }

    if (publishedDate !== undefined) {
      procurement.publishedDate = publishedDate.trim();
    }

    if (deadline !== undefined) {
      procurement.deadline = deadline.trim();
    }

    // Replace existing document metadata
    if (file !== undefined) {
      procurement.file = file;
    }

    // Remove existing document
    if (removeFile === true) {
      procurement.set("file", undefined);
    }

    await procurement.save();

    // Delete previous Cloudinary document after successful database update
    if (
      oldPublicId &&
      (file !== undefined || removeFile === true)
    ) {
      try {
        await deleteDocument(oldPublicId);
      } catch (cleanupError) {
        console.error(
          "Old procurement document cleanup error:",
          cleanupError
        );
      }
    }

    res.status(200).json({
      success: true,
      message: "Procurement notice updated successfully",
      data: procurement,
    });
  } catch (error) {
    console.error("Update procurement error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update procurement notice",
    });
  }
};

// Delete procurement notice
export const deleteProcurement = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid procurement ID",
      });
      return;
    }

    const procurement = await Procurement.findById(id);

    if (!procurement) {
      res.status(404).json({
        success: false,
        message: "Procurement notice not found",
      });
      return;
    }

    const publicId = procurement.file?.publicId;

    await procurement.deleteOne();

    if (publicId) {
      try {
        await deleteDocument(publicId);
      } catch (cleanupError) {
        console.error(
          "Procurement Cloudinary cleanup error:",
          cleanupError
        );
      }
    }

    res.status(200).json({
      success: true,
      message: "Procurement notice deleted successfully",
    });
  } catch (error) {
    console.error("Delete procurement error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete procurement notice",
    });
  }
};
