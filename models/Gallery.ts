
import mongoose, { Document, Schema } from "mongoose";

export const galleryCategories = [
  "Programs",
  "Workshops",
  "Events",
  "Community",
] as const;

export type GalleryCategory =
  (typeof galleryCategories)[number];

export interface IGalleryImage {
  url: string;
  publicId: string;
}

export interface IGallery extends Document {
  title: string;
  category: GalleryCategory;
  description: string;
  images: IGalleryImage[];
}

const gallerySchema = new Schema<IGallery>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      enum: galleryCategories,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    images: {
      type: [
        {
          url: {
            type: String,
            required: true,
            trim: true,
          },
          publicId: {
            type: String,
            required: true,
            trim: true,
          },
        },
      ],
      required: true,
      validate: {
        validator: (images: IGalleryImage[]) =>
          images.length > 0,
        message: "At least one gallery image is required.",
      },
    },
  },
  {
    timestamps: true,
  }
);

const Gallery = mongoose.model<IGallery>(
  "Gallery",
  gallerySchema
);

export default Gallery;
