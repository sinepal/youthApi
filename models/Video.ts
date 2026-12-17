
import mongoose, { Document, Schema } from "mongoose";

export interface IVideo extends Document {
  title: string;
  slug: string;
  description: string;
  youtubeUrl: string;
  videoId: string;
  available: boolean;
}

const videoSchema = new Schema<IVideo>(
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
      trim: true,
    },

    description: {
      type: String,
      default: "",
      trim: true,
    },

    youtubeUrl: {
      type: String,
      required: true,
      trim: true,
    },

    videoId: {
      type: String,
      required: true,
      trim: true,
    },

    available: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const Video = mongoose.model<IVideo>("Video", videoSchema);

export default Video;
