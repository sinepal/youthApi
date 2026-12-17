
import mongoose, { Schema } from "mongoose";

export interface IProgram {
  title: string;
  slug: string;
  description: string;
  programDate: Date;
  image: {
    url: string;
    publicId: string;
  };
}

const programSchema = new Schema<IProgram>(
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
    description: {
      type: String,
      required: true,
      trim: true,
    },
    programDate: {
      type: Date,
      required: true,
    },
    image: {
      url: {
        type: String,
        required: true,
      },
      publicId: {
        type: String,
        required: true,
      },
    },
  },
  {
    timestamps: true,
  }
);

const Program = mongoose.model<IProgram>(
  "Program",
  programSchema
);

export default Program;
