
import { Schema, model, models } from "mongoose";

export const PUBLICATION_CATEGORIES = [
  "Policies & Guidelines",
  "Research & Learning",
  "Training Materials",
] as const;

const publicationFileSchema = new Schema(
  {
    url: {
      type: String,
      required: true,
    },
    publicId: {
      type: String,
      required: true,
    },
    originalName: {
      type: String,
      required: true,
    },
    mimeType: {
      type: String,
      required: true,
    },
    format: {
      type: String,
      required: true,
    },
    size: {
      type: Number,
      required: true,
    },
  },
  { _id: false }
);

const publicationSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    category: {
      type: String,
      required: true,
      enum: [...PUBLICATION_CATEGORIES],
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 3000,
    },
    format: {
      type: String,
      trim: true,
      default: "Document availability to be confirmed",
      maxlength: 100,
    },
    year: {
      type: String,
      trim: true,
      default: "",
      maxlength: 50,
    },
    file: {
      type: publicationFileSchema,
      default: undefined,
    },
  },
  {
    timestamps: true,
  }
);

const Publication =
  models.Publication ||
  model("Publication", publicationSchema);

export default Publication;
