
import { Request, Response } from "express";
import mongoose from "mongoose";
import News, {
  newsCategories,
  newsLanguages,
  NewsCategory,
  NewsLanguage,
} from "../models/News";
import { deleteImage } from "../services/cloudinary.service";

type NewsImage = {
  url: string;
  publicId: string;
};

// Validation helpers
const isNonEmptyString = (
  value: unknown
): value is string => {
  return typeof value === "string" && value.trim().length > 0;
};

const isNewsCategory = (
  value: unknown
): value is NewsCategory => {
  return (
    typeof value === "string" &&
    (newsCategories as readonly string[]).includes(value)
  );
};

const isNewsLanguage = (
  value: unknown
): value is NewsLanguage => {
  return (
    typeof value === "string" &&
    (newsLanguages as readonly string[]).includes(value)
  );
};

const isValidNewsImage = (
  value: unknown
): value is NewsImage => {
  if (
    typeof value !== "object" ||
    value === null ||
    Array.isArray(value)
  ) {
    return false;
  }

  const image = value as Record<string, unknown>;

  if (
    !isNonEmptyString(image.url) ||
    !isNonEmptyString(image.publicId)
  ) {
    return false;
  }

  try {
    const imageUrl = new URL(image.url);

    return (
      imageUrl.protocol === "https:" &&
      imageUrl.hostname === "res.cloudinary.com"
    );
  } catch {
    return false;
  }
};

// GET /api/news
export const getNews = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { category, language } = req.query;

    const filter: Record<string, unknown> = {};

    if (category !== undefined) {
      if (!isNewsCategory(category)) {
        res.status(400).json({
          success: false,
          message: "Invalid news category.",
        });
        return;
      }

      filter.category = category;
    }

    if (language !== undefined) {
      if (!isNewsLanguage(language)) {
        res.status(400).json({
          success: false,
          message: "Invalid news language.",
        });
        return;
      }

      filter.language = language;
    }

    const news = await News.find(filter).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      count: news.length,
      data: news,
    });
  } catch (error) {
    console.error("Get news error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch news.",
    });
  }
};

// GET /api/news/:id
export const getNewsById = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid news ID.",
      });
      return;
    }

    const news = await News.findById(id);

    if (!news) {
      res.status(404).json({
        success: false,
        message: "News item not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: news,
    });
  } catch (error) {
    console.error("Get news by ID error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch news item.",
    });
  }
};

// POST /api/news
export const createNews = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const {
      title,
      publication,
      date,
      category,
      language,
      image,
      url,
      description,
    } = req.body;

    // Validate required fields
    if (
      !isNonEmptyString(title) ||
      !isNonEmptyString(publication) ||
      !isNonEmptyString(date) ||
      !isNonEmptyString(description)
    ) {
      res.status(400).json({
        success: false,
        message:
          "Title, publication, date and description are required.",
      });
      return;
    }

    // Validate category
    if (!isNewsCategory(category)) {
      res.status(400).json({
        success: false,
        message: "Invalid news category.",
      });
      return;
    }

    // Validate language
    if (!isNewsLanguage(language)) {
      res.status(400).json({
        success: false,
        message: "Invalid news language.",
      });
      return;
    }

    // Validate uploaded Cloudinary image metadata
    if (!isValidNewsImage(image)) {
      res.status(400).json({
        success: false,
        message: "A valid Cloudinary image URL and publicId are required.",
      });
      return;
    }

    // Validate optional news URL
    if (url !== undefined && typeof url !== "string") {
      res.status(400).json({
        success: false,
        message: "Invalid news URL.",
      });
      return;
    }

    const news = await News.create({
      title: title.trim(),
      publication: publication.trim(),
      date: date.trim(),
      category,
      language,
      image: {
        url: image.url,
        publicId: image.publicId,
      },
      url: typeof url === "string" ? url.trim() : "",
      description: description.trim(),
    });

    res.status(201).json({
      success: true,
      message: "News created successfully.",
      data: news,
    });
  } catch (error) {
    console.error("Create news error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to create news.",
    });
  }
};

// PUT /api/news/:id
export const updateNews = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid news ID.",
      });
      return;
    }

    const news = await News.findById(id);

    if (!news) {
      res.status(404).json({
        success: false,
        message: "News item not found.",
      });
      return;
    }

    const {
      title,
      publication,
      date,
      category,
      language,
      image,
      url,
      description,
    } = req.body;

    // Validate title
    if (
      title !== undefined &&
      !isNonEmptyString(title)
    ) {
      res.status(400).json({
        success: false,
        message: "Title cannot be empty.",
      });
      return;
    }

    // Validate publication
    if (
      publication !== undefined &&
      !isNonEmptyString(publication)
    ) {
      res.status(400).json({
        success: false,
        message: "Publication cannot be empty.",
      });
      return;
    }

    // Validate date
    if (
      date !== undefined &&
      !isNonEmptyString(date)
    ) {
      res.status(400).json({
        success: false,
        message: "Date cannot be empty.",
      });
      return;
    }

    // Validate category
    if (
      category !== undefined &&
      !isNewsCategory(category)
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid news category.",
      });
      return;
    }

    // Validate language
    if (
      language !== undefined &&
      !isNewsLanguage(language)
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid news language.",
      });
      return;
    }

    // Validate description
    if (
      description !== undefined &&
      !isNonEmptyString(description)
    ) {
      res.status(400).json({
        success: false,
        message: "Description cannot be empty.",
      });
      return;
    }

    // Validate optional URL
    if (
      url !== undefined &&
      typeof url !== "string"
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid news URL.",
      });
      return;
    }

    // Validate replacement image if provided
    if (
      image !== undefined &&
      !isValidNewsImage(image)
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid Cloudinary image metadata.",
      });
      return;
    }

    // Update text fields
    if (title !== undefined) {
      news.title = title.trim();
    }

    if (publication !== undefined) {
      news.publication = publication.trim();
    }

    if (date !== undefined) {
      news.date = date.trim();
    }

    if (category !== undefined) {
      news.category = category;
    }

    if (language !== undefined) {
      news.language = language;
    }

    if (description !== undefined) {
      news.description = description.trim();
    }

    if (url !== undefined) {
      news.url = url.trim();
    }

    // Replace image metadata if a new image was uploaded
    const oldPublicId =
      image !== undefined ? news.image.publicId : null;

    if (image !== undefined) {
      news.image = {
        url: image.url,
        publicId: image.publicId,
      };
    }

    // Save database changes first
    await news.save();

    // Delete previous Cloudinary image after successful save
    if (
      oldPublicId &&
      oldPublicId !== news.image.publicId
    ) {
      try {
        await deleteImage(oldPublicId);
      } catch (cleanupError) {
        console.error(
          "Failed to delete previous news image:",
          cleanupError
        );
      }
    }

    res.status(200).json({
      success: true,
      message: "News updated successfully.",
      data: news,
    });
  } catch (error) {
    console.error("Update news error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update news.",
    });
  }
};

// DELETE /api/news/:id
export const deleteNews = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid news ID.",
      });
      return;
    }

    const news = await News.findById(id);

    if (!news) {
      res.status(404).json({
        success: false,
        message: "News item not found.",
      });
      return;
    }

    const publicId = news.image.publicId;

    // Delete database record first
    await news.deleteOne();

    // Then delete associated Cloudinary image
    try {
      await deleteImage(publicId);
    } catch (cleanupError) {
      console.error(
        "Failed to delete news image from Cloudinary:",
        cleanupError
      );
    }

    res.status(200).json({
      success: true,
      message: "News deleted successfully.",
    });
  } catch (error) {
    console.error("Delete news error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete news.",
    });
  }
};
