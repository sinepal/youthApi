
import { Schema, model, models } from "mongoose";

export const PROCUREMENT_CATEGORIES = [
  "Tender Notices",
  "Request for Quotations",
  "Vacancy Notices",
  "Other Notices",
] as const;

const procurementFileSchema = new Schema(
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

const procurementSchema = new Schema(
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
      enum: [...PROCUREMENT_CATEGORIES],
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 3000,
    },
    publishedDate: {
      type: String,
      trim: true,
      default: "",
    },
    deadline: {
      type: String,
      trim: true,
      default: "",
    },
    file: {
      type: procurementFileSchema,
      default: undefined,
    },
  },
  {
    timestamps: true,
  }
);

const Procurement =
  models.Procurement ||
  model("Procurement", procurementSchema);

export default Procurement;
