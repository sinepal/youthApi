
import mongoose, { Document, Schema } from "mongoose";

export interface ISuccessStory extends Document {
  title: string;
  slug: string;
  category: string;
  excerpt: string;
  story: string[];
  image: {
    url: string;
    publicId: string;
  };
 
  period?: string;
}

const successStorySchema = new Schema<ISuccessStory>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
    },
    excerpt: {
      type: String,
      required: true,
      trim: true,
    },
    story: {
      type: [String],
      required: true,
      validate: {
        validator: (value: string[]) =>
          value.length > 0 &&
          value.every((paragraph) => paragraph.trim().length > 0),
        message: "At least one valid story paragraph is required.",
      },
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
   
    period: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

const SuccessStory = mongoose.model<ISuccessStory>(
  "SuccessStory",
  successStorySchema
);

export default SuccessStory;
