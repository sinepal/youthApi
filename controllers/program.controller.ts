
import { Request, Response } from "express";
import mongoose from "mongoose";

import Program from "../models/Program";
import { deleteImage } from "../services/cloudinary.service";

interface ProgramImage {
  url: string;
  publicId: string;
}

// Validate image information returned by Cloudinary
const isValidProgramImage = (
  image: unknown
): image is ProgramImage => {
  if (
    typeof image !== "object" ||
    image === null ||
    !("url" in image) ||
    !("publicId" in image)
  ) {
    return false;
  }

  const candidate = image as Record<string, unknown>;

  return (
    typeof candidate.url === "string" &&
    candidate.url.startsWith("https://res.cloudinary.com/") &&
    typeof candidate.publicId === "string" &&
    candidate.publicId.startsWith("youth-initiative/programs/") &&
    !candidate.publicId.includes("..")
  );
};

// Validate and parse activity date
const parseProgramDate = (value: unknown): Date | null => {
  if (typeof value !== "string" || !value.trim()) {
    return null;
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return date;
};

// Generate URL-friendly slug
const generateSlug = (value: string): string => {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
};

// Format program response
const formatProgram = (program: any) => ({
  id: program._id.toString(),
  title: program.title,
  slug: program.slug,
  description: program.description,
  programDate: program.programDate,
  image: {
    url: program.image.url,
    publicId: program.image.publicId,
  },
  createdAt: program.createdAt,
  updatedAt: program.updatedAt,
});

// GET: All programs - Latest activities first
export const getPrograms = async (
  _req: Request,
  res: Response
): Promise<void> => {
  try {
    const programs = await Program.find().sort({
      programDate: -1,
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      count: programs.length,
      programs: programs.map(formatProgram),
    });
  } catch (error) {
    console.error("Get programs error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch programs",
    });
  }
};

// GET: Single program by slug
export const getProgramBySlug = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const program = await Program.findOne({
      slug: req.params.slug,
    });

    if (!program) {
      res.status(404).json({
        success: false,
        message: "Program not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      program: formatProgram(program),
    });
  } catch (error) {
    console.error("Get program error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch program",
    });
  }
};

// POST: Create program
export const createProgram = async (
  req: Request,
  res: Response
): Promise<void> => {
  let uploadedPublicId: string | null = null;

  try {
    const {
      title,
      description,
      slug,
      image,
      programDate,
    } = req.body;

    if (
      typeof title !== "string" ||
      !title.trim() ||
      typeof description !== "string" ||
      !description.trim()
    ) {
      res.status(400).json({
        success: false,
        message: "Title and description are required",
      });
      return;
    }

    // Validate activity date
    const parsedDate = parseProgramDate(programDate);

    if (!parsedDate) {
      res.status(400).json({
        success: false,
        message: "A valid program date is required",
      });
      return;
    }

    if (!isValidProgramImage(image)) {
      res.status(400).json({
        success: false,
        message: "A valid Cloudinary program image is required",
      });
      return;
    }

    const programSlug = generateSlug(
      typeof slug === "string" && slug.trim()
        ? slug
        : title
    );

    if (!programSlug) {
      res.status(400).json({
        success: false,
        message: "A valid program slug is required",
      });
      return;
    }

    const existingProgram = await Program.findOne({
      slug: programSlug,
    });

    if (existingProgram) {
      res.status(409).json({
        success: false,
        message: "A program with this slug already exists",
      });
      return;
    }

    uploadedPublicId = image.publicId;

    const program = await Program.create({
      title: title.trim(),
      slug: programSlug,
      description: description.trim(),
      programDate: parsedDate,
      image: {
        url: image.url,
        publicId: image.publicId,
      },
    });

    uploadedPublicId = null;

    res.status(201).json({
      success: true,
      message: "Program created successfully",
      program: formatProgram(program),
    });
  } catch (error) {
    if (uploadedPublicId) {
      try {
        await deleteImage(uploadedPublicId);
      } catch (cleanupError) {
        console.error("Cloudinary cleanup failed:", cleanupError);
      }
    }

    console.error("Create program error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to create program",
    });
  }
};

// PUT: Update program
export const updateProgram = async (
  req: Request,
  res: Response
): Promise<void> => {
  let newImagePublicId: string | null = null;
  let oldImagePublicId: string | null = null;

  try {
    const { id } = req.params;

    const {
      title,
      description,
      slug,
      image,
      programDate,
    } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid program ID",
      });
      return;
    }

    const program = await Program.findById(id);

    if (!program) {
      res.status(404).json({
        success: false,
        message: "Program not found",
      });
      return;
    }

    const newTitle =
      title !== undefined ? title.trim() : program.title;

    const newDescription =
      description !== undefined
        ? description.trim()
        : program.description;

    if (
      typeof newTitle !== "string" ||
      !newTitle ||
      typeof newDescription !== "string" ||
      !newDescription
    ) {
      res.status(400).json({
        success: false,
        message: "Title and description cannot be empty",
      });
      return;
    }

    const newSlug = generateSlug(
      typeof slug === "string" && slug.trim()
        ? slug
        : newTitle
    );

    if (!newSlug) {
      res.status(400).json({
        success: false,
        message: "A valid program slug is required",
      });
      return;
    }

    const existingProgram = await Program.findOne({
      slug: newSlug,
      _id: { $ne: program._id },
    });

    if (existingProgram) {
      res.status(409).json({
        success: false,
        message: "A program with this slug already exists",
      });
      return;
    }

    // Update activity date only when provided
    if (programDate !== undefined) {
      const parsedDate = parseProgramDate(programDate);

      if (!parsedDate) {
        res.status(400).json({
          success: false,
          message: "A valid program date is required",
        });
        return;
      }

      program.programDate = parsedDate;
    }

    // Replace image only if a new image was provided
    if (image !== undefined) {
      if (!isValidProgramImage(image)) {
        res.status(400).json({
          success: false,
          message: "Invalid Cloudinary image information",
        });
        return;
      }

      if (image.publicId !== program.image.publicId) {
        oldImagePublicId = program.image.publicId;
        newImagePublicId = image.publicId;
      }

      program.image = {
        url: image.url,
        publicId: image.publicId,
      };
    }

    program.title = newTitle;
    program.description = newDescription;
    program.slug = newSlug;

    // Save new information before deleting old image
    await program.save();

    newImagePublicId = null;

    // Delete old image after successful database update
    if (oldImagePublicId) {
      try {
        await deleteImage(oldImagePublicId);
      } catch (cleanupError) {
        console.error(
          "Old Cloudinary image cleanup failed:",
          cleanupError
        );
      }
    }

    res.status(200).json({
      success: true,
      message: "Program updated successfully",
      program: formatProgram(program),
    });
  } catch (error) {
    if (newImagePublicId) {
      try {
        await deleteImage(newImagePublicId);
      } catch (cleanupError) {
        console.error("New image cleanup failed:", cleanupError);
      }
    }

    console.error("Update program error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update program",
    });
  }
};

// DELETE: Delete program
export const deleteProgram = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid program ID",
      });
      return;
    }

    const program = await Program.findById(id);

    if (!program) {
      res.status(404).json({
        success: false,
        message: "Program not found",
      });
      return;
    }

    const publicId = program.image.publicId;

    await Program.findByIdAndDelete(id);

    try {
      await deleteImage(publicId);
    } catch (cleanupError) {
      console.error(
        "Cloudinary image cleanup failed:",
        cleanupError
      );
    }

    res.status(200).json({
      success: true,
      message: "Program deleted successfully",
    });
  } catch (error) {
    console.error("Delete program error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete program",
    });
  }
};
