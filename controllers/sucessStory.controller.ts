
import { Request, Response } from "express";
import mongoose from "mongoose";

import SuccessStory from "../models/SucessStory";
import { deleteImage } from "../services/cloudinary.service";

// Generate slug from title
const generateSlug = (title: string): string => {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
};

// Parse story paragraphs
const parseStory = (value: unknown): string[] | null => {
  try {
    const paragraphs =
      typeof value === "string" ? JSON.parse(value) : value;

    if (
      !Array.isArray(paragraphs) ||
      paragraphs.length === 0 ||
      !paragraphs.every(
        (paragraph) =>
          typeof paragraph === "string" &&
          paragraph.trim().length > 0
      )
    ) {
      return null;
    }

    return paragraphs.map((paragraph: string) => paragraph.trim());
  } catch {
    return null;
  }
};

// Validate image object received from the upload API
const isValidImage = (
  image: unknown
): image is { url: string; publicId: string } => {
  if (!image || typeof image !== "object") {
    return false;
  }

  const value = image as {
    url?: unknown;
    publicId?: unknown;
  };

  return (
    typeof value.url === "string" &&
    value.url.trim().length > 0 &&
    typeof value.publicId === "string" &&
    value.publicId.trim().length > 0
  );
};

// GET ALL SUCCESS STORIES
export const getSuccessStories = async (
  req: Request,
  res: Response
) => {
  try {
    const stories = await SuccessStory.find().sort({
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      count: stories.length,
      data: stories,
    });
  } catch (error) {
    console.error("Get success stories error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch success stories.",
    });
  }
};

// GET SINGLE SUCCESS STORY BY SLUG
export const getSuccessStoryBySlug = async (
  req: Request,
  res: Response
) => {
  try {
    const slug = Array.isArray(req.params.slug)
      ? req.params.slug[0]
      : req.params.slug;

    const story = await SuccessStory.findOne({ slug });

    if (!story) {
      return res.status(404).json({
        success: false,
        message: "Success story not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: story,
    });
  } catch (error) {
    console.error("Get success story error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch success story.",
    });
  }
};

// CREATE SUCCESS STORY
export const createSuccessStory = async (
  req: Request,
  res: Response
) => {
  try {
    const {
      title,
      category,
      excerpt,
      story,
      image,
      period,
    } = req.body;

    const paragraphs = parseStory(story);

    if (
      typeof title !== "string" ||
      !title.trim() ||
      typeof category !== "string" ||
      !category.trim() ||
      typeof excerpt !== "string" ||
      !excerpt.trim() ||
      !paragraphs
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required success story fields.",
      });
    }

    if (!isValidImage(image)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid success story image.",
      });
    }

    const slug = generateSlug(title);

    if (!slug) {
      return res.status(400).json({
        success: false,
        message: "A valid title is required to generate the slug.",
      });
    }

    const existingStory = await SuccessStory.findOne({ slug });

    if (existingStory) {
      return res.status(409).json({
        success: false,
        message: "A success story with this title already exists.",
      });
    }

    const newStory = await SuccessStory.create({
      title: title.trim(),
      slug,
      category: category.trim(),
      excerpt: excerpt.trim(),
      story: paragraphs,
      image: {
        url: image.url.trim(),
        publicId: image.publicId.trim(),
      },
      period:
        typeof period === "string"
          ? period.trim() || undefined
          : undefined,
    });

    return res.status(201).json({
      success: true,
      message: "Success story created successfully.",
      data: newStory,
    });
  } catch (error) {
    console.error("Create success story error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create success story.",
    });
  }
};

// UPDATE SUCCESS STORY
export const updateSuccessStory = async (
  req: Request,
  res: Response
) => {
  try {
    const id = Array.isArray(req.params.id)
      ? req.params.id[0]
      : req.params.id;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid success story ID.",
      });
    }

    const existingStory = await SuccessStory.findById(id);

    if (!existingStory) {
      return res.status(404).json({
        success: false,
        message: "Success story not found.",
      });
    }

    const {
      title,
      category,
      excerpt,
      story,
      image,
      period,
    } = req.body;

    // Update title and generate a new slug
    if (title !== undefined) {
      if (typeof title !== "string" || !title.trim()) {
        return res.status(400).json({
          success: false,
          message: "Title cannot be empty.",
        });
      }

      const newSlug = generateSlug(title);

      if (!newSlug) {
        return res.status(400).json({
          success: false,
          message: "A valid title is required.",
        });
      }

      const duplicateStory = await SuccessStory.findOne({
        slug: newSlug,
        _id: { $ne: id },
      });

      if (duplicateStory) {
        return res.status(409).json({
          success: false,
          message: "A success story with this title already exists.",
        });
      }

      existingStory.title = title.trim();
      existingStory.slug = newSlug;
    }

    if (category !== undefined) {
      if (typeof category !== "string" || !category.trim()) {
        return res.status(400).json({
          success: false,
          message: "Category cannot be empty.",
        });
      }

      existingStory.category = category.trim();
    }

    if (excerpt !== undefined) {
      if (typeof excerpt !== "string" || !excerpt.trim()) {
        return res.status(400).json({
          success: false,
          message: "Excerpt cannot be empty.",
        });
      }

      existingStory.excerpt = excerpt.trim();
    }

    if (story !== undefined) {
      const paragraphs = parseStory(story);

      if (!paragraphs) {
        return res.status(400).json({
          success: false,
          message: "At least one valid story paragraph is required.",
        });
      }

      existingStory.story = paragraphs;
    }

    if (period !== undefined) {
      existingStory.period =
        typeof period === "string"
          ? period.trim() || undefined
          : undefined;
    }

    // Replace image only when a new image object is provided
    let oldImagePublicId: string | null = null;

    if (image !== undefined) {
      if (!isValidImage(image)) {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid success story image.",
        });
      }

      oldImagePublicId = existingStory.image.publicId;

      existingStory.image = {
        url: image.url.trim(),
        publicId: image.publicId.trim(),
      };
    }

    await existingStory.save();

    // Delete old Cloudinary image after successful database update
    if (oldImagePublicId) {
      try {
        await deleteImage(oldImagePublicId);
      } catch (deleteError) {
        console.error(
          "Old Cloudinary image deletion error:",
          deleteError
        );
      }
    }

    return res.status(200).json({
      success: true,
      message: "Success story updated successfully.",
      data: existingStory,
    });
  } catch (error) {
    console.error("Update success story error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update success story.",
    });
  }
};

// DELETE SUCCESS STORY
export const deleteSuccessStory = async (
  req: Request,
  res: Response
) => {
  try {
    const id = Array.isArray(req.params.id)
      ? req.params.id[0]
      : req.params.id;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid success story ID.",
      });
    }

    const story = await SuccessStory.findById(id);

    if (!story) {
      return res.status(404).json({
        success: false,
        message: "Success story not found.",
      });
    }

    // Delete image from Cloudinary
    await deleteImage(story.image.publicId);

    // Delete story from MongoDB
    await story.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Success story and image deleted successfully.",
    });
  } catch (error) {
    console.error("Delete success story error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete success story.",
    });
  }
};
