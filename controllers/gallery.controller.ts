
import { Request, Response } from "express";
import mongoose from "mongoose";

import Gallery, {
  galleryCategories,
  GalleryCategory,
  IGalleryImage,
} from "../models/Gallery";

import { deleteImage } from "../services/cloudinary.service";

// Validate gallery category
const isValidCategory = (
  category: string
): category is GalleryCategory => {
  return galleryCategories.includes(
    category as GalleryCategory
  );
};

// Validate Cloudinary image references
const isValidGalleryImage = (
  image: unknown
): image is IGalleryImage => {
  if (
    typeof image !== "object" ||
    image === null ||
    Array.isArray(image)
  ) {
    return false;
  }

  const { url, publicId } = image as Record<string, unknown>;

  if (
    typeof url !== "string" ||
    typeof publicId !== "string" ||
    !url.trim() ||
    !publicId.trim()
  ) {
    return false;
  }

  try {
    const parsedUrl = new URL(url);

    return (
      parsedUrl.protocol === "https:" &&
      parsedUrl.hostname === "res.cloudinary.com" &&
      parsedUrl.pathname.includes("/image/upload/")
    );
  } catch {
    return false;
  }
};

// Validate multiple image references
const isValidGalleryImages = (
  images: unknown
): images is IGalleryImage[] => {
  if (!Array.isArray(images) || images.length === 0) {
    return false;
  }

  if (!images.every(isValidGalleryImage)) {
    return false;
  }

  const publicIds = images.map((image) => image.publicId.trim());

  return new Set(publicIds).size === publicIds.length;
};

// Validate image IDs to remove
const parseRemoveImages = (
  value: unknown
): string[] | null => {
  if (value === undefined) {
    return [];
  }

  if (
    !Array.isArray(value) ||
    !value.every(
      (id) => typeof id === "string" && id.trim().length > 0
    )
  ) {
    return null;
  }

  const imageIds = value.map((id) => id.trim());

  return [...new Set(imageIds)];
};

// GET /api/gallery
export const getGalleryItems = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { category } = req.query;

    const filter: Record<string, unknown> = {};

    if (category !== undefined) {
      if (
        typeof category !== "string" ||
        !isValidCategory(category)
      ) {
        res.status(400).json({
          success: false,
          message: "Invalid gallery category.",
        });
        return;
      }

      filter.category = category;
    }

    const galleryItems = await Gallery.find(filter).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      count: galleryItems.length,
      data: galleryItems,
    });
  } catch (error) {
    console.error("Get gallery error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch gallery items.",
    });
  }
};

// GET /api/gallery/:id
export const getGalleryItemById = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid gallery ID.",
      });
      return;
    }

    const galleryItem = await Gallery.findById(id);

    if (!galleryItem) {
      res.status(404).json({
        success: false,
        message: "Gallery item not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: galleryItem,
    });
  } catch (error) {
    console.error("Get gallery item error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch gallery item.",
    });
  }
};

// POST /api/gallery
export const createGalleryItem = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { title, category, description, images } = req.body;

    if (
      typeof title !== "string" ||
      !title.trim() ||
      typeof category !== "string" ||
      !category.trim() ||
      typeof description !== "string" ||
      !description.trim()
    ) {
      res.status(400).json({
        success: false,
        message: "Title, category and description are required.",
      });
      return;
    }

    if (!isValidCategory(category)) {
      res.status(400).json({
        success: false,
        message: "Invalid gallery category.",
      });
      return;
    }

    if (!isValidGalleryImages(images)) {
      res.status(400).json({
        success: false,
        message:
          "At least one valid Cloudinary image with URL and public ID is required. Duplicate image IDs are not allowed.",
      });
      return;
    }

    const galleryItem = await Gallery.create({
      title: title.trim(),
      category,
      description: description.trim(),
      images,
    });

    res.status(201).json({
      success: true,
      message: "Gallery item created successfully.",
      data: galleryItem,
    });
  } catch (error) {
    console.error("Create gallery item error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to create gallery item.",
    });
  }
};

// PUT /api/gallery/:id
export const updateGalleryItem = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;
    const { title, category, description, images } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid gallery ID.",
      });
      return;
    }

    const galleryItem = await Gallery.findById(id);

    if (!galleryItem) {
      res.status(404).json({
        success: false,
        message: "Gallery item not found.",
      });
      return;
    }

    // Validate title
    if (
      title !== undefined &&
      (typeof title !== "string" || !title.trim())
    ) {
      res.status(400).json({
        success: false,
        message: "Title cannot be empty.",
      });
      return;
    }

    // Validate category
    if (
      category !== undefined &&
      (typeof category !== "string" || !isValidCategory(category))
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid gallery category.",
      });
      return;
    }

    // Validate description
    if (
      description !== undefined &&
      (typeof description !== "string" || !description.trim())
    ) {
      res.status(400).json({
        success: false,
        message: "Description cannot be empty.",
      });
      return;
    }

    // Validate newly added images
    if (
      images !== undefined &&
      (!Array.isArray(images) ||
        !images.every(isValidGalleryImage))
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid gallery images.",
      });
      return;
    }

    // Validate images to remove
    const removeImageIds = parseRemoveImages(
      req.body.removeImages
    );

    if (removeImageIds === null) {
      res.status(400).json({
        success: false,
        message: "removeImages must be an array of image public IDs.",
      });
      return;
    }

    const existingImageIds = galleryItem.images.map(
      (image) => image.publicId
    );

    // Ensure requested image IDs belong to this album
    const invalidImageIds = removeImageIds.filter(
      (publicId) => !existingImageIds.includes(publicId)
    );

    if (invalidImageIds.length > 0) {
      res.status(400).json({
        success: false,
        message:
          "One or more images do not belong to this gallery item.",
      });
      return;
    }

    // Keep images that are not being removed
    const remainingImages = galleryItem.images.filter(
      (image) => !removeImageIds.includes(image.publicId)
    );

    // Newly added images
    const newImages: IGalleryImage[] = images ?? [];

    // Prevent duplicate image references
    const remainingImageIds = new Set(
      remainingImages.map((image) => image.publicId)
    );

    const hasDuplicateImages = newImages.some((image) =>
      remainingImageIds.has(image.publicId)
    );

    if (hasDuplicateImages) {
      res.status(400).json({
        success: false,
        message: "One or more images already exist in this album.",
      });
      return;
    }

    const updatedImages = [
      ...remainingImages,
      ...newImages,
    ];

    if (updatedImages.length === 0) {
      res.status(400).json({
        success: false,
        message: "A gallery item must contain at least one image.",
      });
      return;
    }

    // Update album details
    galleryItem.title =
      title !== undefined ? title.trim() : galleryItem.title;

    galleryItem.category =
      category !== undefined ? category : galleryItem.category;

    galleryItem.description =
      description !== undefined
        ? description.trim()
        : galleryItem.description;

    galleryItem.images = updatedImages as typeof galleryItem.images;

    await galleryItem.save();

    // Delete removed images from Cloudinary after successful save
    const deletionResults = await Promise.allSettled(
      removeImageIds.map((publicId) => deleteImage(publicId))
    );

    deletionResults.forEach((result) => {
      if (result.status === "rejected") {
        console.error(
          "Failed to delete an old gallery image from Cloudinary:",
          result.reason
        );
      }
    });

    res.status(200).json({
      success: true,
      message: "Gallery item updated successfully.",
      data: galleryItem,
    });
  } catch (error) {
    console.error("Update gallery item error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update gallery item.",
    });
  }
};

// DELETE /api/gallery/:id
export const deleteGalleryItem = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid gallery ID.",
      });
      return;
    }

    const galleryItem = await Gallery.findById(id);

    if (!galleryItem) {
      res.status(404).json({
        success: false,
        message: "Gallery item not found.",
      });
      return;
    }

    const images = galleryItem.images;

    await galleryItem.deleteOne();

    // Delete associated Cloudinary images
    const deletionResults = await Promise.allSettled(
      images.map((image) => deleteImage(image.publicId))
    );

    deletionResults.forEach((result) => {
      if (result.status === "rejected") {
        console.error(
          "Failed to delete a gallery image from Cloudinary:",
          result.reason
        );
      }
    });

    res.status(200).json({
      success: true,
      message: "Gallery item deleted successfully.",
    });
  } catch (error) {
    console.error("Delete gallery item error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete gallery item.",
    });
  }
};


 // DELETE /api/gallery/:id/images/:publicId
export const deleteGalleryImage = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id, publicId: rawPublicId } = req.params;

    // Validate route parameters
    if (
      typeof id !== "string" ||
      typeof rawPublicId !== "string"
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid gallery ID or image ID.",
      });
      return;
    }

    let publicId: string;

    try {
      publicId = decodeURIComponent(rawPublicId);
    } catch {
      res.status(400).json({
        success: false,
        message: "Invalid image ID encoding.",
      });
      return;
    }

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid gallery ID.",
      });
      return;
    }

    if (!publicId.trim()) {
      res.status(400).json({
        success: false,
        message: "Image public ID is required.",
      });
      return;
    }

    // Find gallery album
    const galleryItem = await Gallery.findById(id);

    if (!galleryItem) {
      res.status(404).json({
        success: false,
        message: "Gallery item not found.",
      });
      return;
    }

    // Check whether image belongs to this album
    const imageExists = galleryItem.images.some(
      (image) => image.publicId === publicId
    );

    if (!imageExists) {
      res.status(404).json({
        success: false,
        message: "Image not found in this gallery.",
      });
      return;
    }

    // Keep at least one image in the album
    if (galleryItem.images.length <= 1) {
      res.status(400).json({
        success: false,
        message:
          "A gallery album must contain at least one image. Add another image before deleting this one.",
      });
      return;
    }

    // Remove image from MongoDB
    galleryItem.images = galleryItem.images.filter(
      (image) => image.publicId !== publicId
    ) as typeof galleryItem.images;

    await galleryItem.save();

    // Delete image from Cloudinary
    try {
      await deleteImage(publicId);
    } catch (error) {
      console.error(
        "Failed to delete image from Cloudinary:",
        error
      );

      res.status(500).json({
        success: false,
        message:
          "Image was removed from the gallery, but Cloudinary deletion failed. Manual cleanup may be required.",
        data: galleryItem,
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Gallery image deleted successfully from MongoDB and Cloudinary.",
      data: galleryItem,
    });
  } catch (error) {
    console.error("Delete gallery image error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete gallery image.",
    });
  }
};
