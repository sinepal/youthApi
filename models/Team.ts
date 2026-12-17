
import mongoose, { Document, Schema } from "mongoose";

export const teamTypes = [
  "Executive Board",
  "Advisers",
  "Provincial Team",
  "Staff",
] as const;

export type TeamType = (typeof teamTypes)[number];

export const provinces = [
  "Koshi Province",
  "Madhesh Province",
  "Bagmati Province",
  "Gandaki Province",
  "Lumbini Province",
  "Karnali Province",
  "Sudurpashchim Province",
] as const;

export type Province = (typeof provinces)[number];

export interface ITeam extends Document {
  name: string;
  role: string;
  teamType: TeamType;
  province: Province | "";
  term: string;
  order: number;
  image: {
    url: string;
    publicId: string;
  };
  linkedinUrl: string;
}

const teamSchema = new Schema<ITeam>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    role: {
      type: String,
      required: true,
      trim: true,
    },
    teamType: {
      type: String,
      required: true,
      enum: teamTypes,
    },
    province: {
      type: String,
      enum: [...provinces, ""],
      default: "",
    },
    term: {
      type: String,
      trim: true,
      default: "",
    },
    order: {
      type: Number,
      default: 0,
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
    linkedinUrl: {
      type: String,
      trim: true,
      default: "",
    },
  },
  { timestamps: true }
);

const Team = mongoose.model<ITeam>("Team", teamSchema);

export default Team;
