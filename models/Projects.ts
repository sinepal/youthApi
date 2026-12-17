
import mongoose, { Types } from "mongoose";

// ============================================================
// PROJECT DETAILS
// ============================================================

interface IProjectDetails {
  period?: string;
  donor?: string;
  location?: string;
  district?: string;
  beneficiaries?: string;
  budget?: string;
}

// ============================================================
// PROJECT
// ============================================================

interface IProject {
  _id?: Types.ObjectId;

  name: string;
  slug: string;
  description: string;

  overview?: string;

  objectives?: string[];

  activities?: string[];

  impact?: string[];

  details: IProjectDetails;
}

// ============================================================
// PROJECT CATEGORY
// ============================================================

interface IProjectCategory {
  name: string;
  slug: string;
  description: string;
}

// ============================================================
// PROJECT CATEGORY DOCUMENT
// ============================================================

interface IProjectCategoryDocument {
  category: IProjectCategory;
  projects: IProject[];
}

// ============================================================
// PROJECT DETAILS SCHEMA
// ============================================================

const projectDetailsSchema = new mongoose.Schema<IProjectDetails>(
  {
    period: {
      type: String,
      trim: true,
    },

    donor: {
      type: String,
      trim: true,
    },

    location: {
      type: String,
      trim: true,
    },

    district: {
      type: String,
      trim: true,
    },

    beneficiaries: {
      type: String,
      trim: true,
    },

    budget: {
      type: String,
      trim: true,
    },
  },
  {
    _id: false,
  }
);

// ============================================================
// PROJECT SCHEMA
// ============================================================

const projectSchema = new mongoose.Schema<IProject>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    slug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },

    description: {
      type: String,
      required: true,
      trim: true,
    },

    overview: {
      type: String,
      trim: true,
    },

    objectives: {
      type: [String],
      default: undefined,
    },

    activities: {
      type: [String],
      default: undefined,
    },

    impact: {
      type: [String],
      default: undefined,
    },

    details: {
      type: projectDetailsSchema,
      required: true,
      default: {},
    },
  },
  {
    _id: true,
  }
);

// ============================================================
// PROJECT CATEGORY SCHEMA
// ============================================================

const projectCategorySchema = new mongoose.Schema<IProjectCategory>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    slug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },

    description: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    _id: false,
  }
);

// ============================================================
// PROJECT CATEGORY DOCUMENT SCHEMA
// ============================================================

const projectCategoryDocumentSchema =
  new mongoose.Schema<IProjectCategoryDocument>(
    {
      category: {
        type: projectCategorySchema,
        required: true,
      },

      projects: {
        type: [projectSchema],
        default: [],
      },
    },
    {
      timestamps: true,
    }
  );

// ============================================================
// MODEL
// ============================================================

const ProjectCategory = mongoose.model<IProjectCategoryDocument>(
  "ProjectCategory",
  projectCategoryDocumentSchema
);

// ============================================================
// EXPORTS
// ============================================================

export type {
  IProjectDetails,
  IProject,
  IProjectCategory,
  IProjectCategoryDocument,
};

export default ProjectCategory;
