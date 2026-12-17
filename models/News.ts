
import mongoose, { Document, Schema } from "mongoose";

export const newsCategories = [
  "Governance",
  "Civic Engagement",
  "Youth Participation",
  "Other Coverage",
] as const;

export const newsLanguages = [
  "English",
  "Nepali",
] as const;

export type NewsCategory =
  (typeof newsCategories)[number];

export type NewsLanguage =
  (typeof newsLanguages)[number];

export interface INews extends Document {
  title: string;
  publication: string;
  date: string;
  category: NewsCategory;
  language: NewsLanguage;
  image: {
    url: string;
    publicId: string;
  };
  url?: string;
  description: string;
}

const newsSchema = new Schema<INews>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    publication: {
      type: String,
      required: true,
      trim: true,
    },
    date: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      enum: newsCategories,
    },
    language: {
      type: String,
      required: true,
      enum: newsLanguages,
    },
    image: {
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
    url: {
      type: String,
      trim: true,
      default: "",
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

const News = mongoose.model<INews>("News", newsSchema);

export default News;
