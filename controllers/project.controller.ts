
import { Request, Response } from "express";
import mongoose from "mongoose";
import ProjectCategory, {
  IProject,
} from "../models/Projects";

// ============================================================
// SLUG GENERATOR
// ============================================================

const generateSlug = (value: string): string => {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
};

// ============================================================
// CHECK PROJECT SLUG
// ============================================================

const projectSlugExists = async (
  slug: string,
  excludeProjectId?: string
): Promise<boolean> => {
  const categories = await ProjectCategory.find({
    "projects.slug": slug,
  });

  return categories.some((category) =>
    category.projects.some(
      (project) =>
        project.slug === slug &&
        project._id?.toString() !== excludeProjectId
    )
  );
};

// ============================================================
// GET ALL PROJECT CATEGORIES
// ============================================================

export const getProjectCategories = async (
  _req: Request,
  res: Response
): Promise<void> => {
  try {
    const categories = await ProjectCategory.find().sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      count: categories.length,
      data: categories,
    });
  } catch (error) {
    console.error("Get project categories error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch project categories",
    });
  }
};

// ============================================================
// GET SINGLE PROJECT CATEGORY BY SLUG
// ============================================================

export const getProjectCategoryBySlug = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const category = await ProjectCategory.findOne({
      "category.slug": req.params.slug,
    });

    if (!category) {
      res.status(404).json({
        success: false,
        message: "Project category not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: category,
    });
  } catch (error) {
    console.error("Get project category error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch project category",
    });
  }
};

// ============================================================
// CREATE PROJECT CATEGORY
// ============================================================

export const createProjectCategory = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { name, description } = req.body;

    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof description !== "string" ||
      !description.trim()
    ) {
      res.status(400).json({
        success: false,
        message: "Category name and description are required",
      });
      return;
    }

    const slug = generateSlug(name);

    if (!slug) {
      res.status(400).json({
        success: false,
        message: "Please provide a valid category name",
      });
      return;
    }

    const existingCategory = await ProjectCategory.findOne({
      "category.slug": slug,
    });

    if (existingCategory) {
      res.status(409).json({
        success: false,
        message: "A category with this name already exists",
      });
      return;
    }

    const newCategory = await ProjectCategory.create({
      category: {
        name: name.trim(),
        slug,
        description: description.trim(),
      },
      projects: [],
    });

    res.status(201).json({
      success: true,
      message: "Project category created successfully",
      data: newCategory,
    });
  } catch (error) {
    console.error("Create project category error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to create project category",
    });
  }
};

// ============================================================
// UPDATE PROJECT CATEGORY
// ============================================================

export const updateProjectCategory = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { categoryId } = req.params;
    const { name, description } = req.body;

    if (!mongoose.isValidObjectId(categoryId)) {
      res.status(400).json({
        success: false,
        message: "Invalid category ID",
      });
      return;
    }

    const category = await ProjectCategory.findById(categoryId);

    if (!category) {
      res.status(404).json({
        success: false,
        message: "Project category not found",
      });
      return;
    }

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        res.status(400).json({
          success: false,
          message: "Category name cannot be empty",
        });
        return;
      }

      const newSlug = generateSlug(name);

      if (!newSlug) {
        res.status(400).json({
          success: false,
          message: "Please provide a valid category name",
        });
        return;
      }

      const existingCategory = await ProjectCategory.findOne({
        "category.slug": newSlug,
        _id: { $ne: categoryId },
      });

      if (existingCategory) {
        res.status(409).json({
          success: false,
          message: "A category with this name already exists",
        });
        return;
      }

      category.category.name = name.trim();
      category.category.slug = newSlug;
    }

    if (description !== undefined) {
      if (typeof description !== "string" || !description.trim()) {
        res.status(400).json({
          success: false,
          message: "Category description cannot be empty",
        });
        return;
      }

      category.category.description = description.trim();
    }

    await category.save();

    res.status(200).json({
      success: true,
      message: "Project category updated successfully",
      data: category,
    });
  } catch (error) {
    console.error("Update project category error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update project category",
    });
  }
};

// ============================================================
// DELETE PROJECT CATEGORY
// ============================================================

export const deleteProjectCategory = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { categoryId } = req.params;

    if (!mongoose.isValidObjectId(categoryId)) {
      res.status(400).json({
        success: false,
        message: "Invalid category ID",
      });
      return;
    }

    const category = await ProjectCategory.findByIdAndDelete(categoryId);

    if (!category) {
      res.status(404).json({
        success: false,
        message: "Project category not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Project category and its projects deleted successfully",
    });
  } catch (error) {
    console.error("Delete project category error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete project category",
    });
  }
};

// ============================================================
// CREATE PROJECT
// ============================================================

export const createProject = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { categoryId } = req.params;

    const {
      name,
      description,
      overview,
      objectives,
      activities,
      impact,
      details,
    } = req.body;

    if (!mongoose.isValidObjectId(categoryId)) {
      res.status(400).json({
        success: false,
        message: "Invalid category ID",
      });
      return;
    }

    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof description !== "string" ||
      !description.trim()
    ) {
      res.status(400).json({
        success: false,
        message: "Project name and description are required",
      });
      return;
    }

    const category = await ProjectCategory.findById(categoryId);

    if (!category) {
      res.status(404).json({
        success: false,
        message: "Project category not found",
      });
      return;
    }

    const slug = generateSlug(name);

    if (!slug) {
      res.status(400).json({
        success: false,
        message: "Please provide a valid project name",
      });
      return;
    }

    if (await projectSlugExists(slug)) {
      res.status(409).json({
        success: false,
        message: "A project with this name already exists",
      });
      return;
    }

    const newProject: IProject = {
      name: name.trim(),
      slug,
      description: description.trim(),
      overview,
      objectives,
      activities,
      impact,
      details: details || {},
    };

    category.projects.push(newProject);

    await category.save();

    res.status(201).json({
      success: true,
      message: "Project created successfully",
      data: category,
    });
  } catch (error) {
    console.error("Create project error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to create project",
    });
  }
};

// ============================================================
// UPDATE PROJECT
// ============================================================

export const updateProject = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const categoryId = String(req.params.categoryId);
const projectId = String(req.params.projectId);

    if (
      !mongoose.isValidObjectId(categoryId) ||
      !mongoose.isValidObjectId(projectId)
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid category or project ID",
      });
      return;
    }

    const category = await ProjectCategory.findById(categoryId);

    if (!category) {
      res.status(404).json({
        success: false,
        message: "Project category not found",
      });
      return;
    }

    const project = category.projects.find(
      (item) => item._id?.toString() === projectId
    );

    if (!project) {
      res.status(404).json({
        success: false,
        message: "Project not found",
      });
      return;
    }

    const {
      name,
      description,
      overview,
      objectives,
      activities,
      impact,
      details,
    } = req.body;

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        res.status(400).json({
          success: false,
          message: "Project name cannot be empty",
        });
        return;
      }

      const newSlug = generateSlug(name);

      if (!newSlug) {
        res.status(400).json({
          success: false,
          message: "Please provide a valid project name",
        });
        return;
      }

      if (await projectSlugExists(newSlug, projectId)) {
        res.status(409).json({
          success: false,
          message: "A project with this name already exists",
        });
        return;
      }

      project.name = name.trim();
      project.slug = newSlug;
    }

    if (description !== undefined) {
      if (typeof description !== "string" || !description.trim()) {
        res.status(400).json({
          success: false,
          message: "Project description cannot be empty",
        });
        return;
      }

      project.description = description.trim();
    }

    if (overview !== undefined) project.overview = overview;
    if (objectives !== undefined) project.objectives = objectives;
    if (activities !== undefined) project.activities = activities;
    if (impact !== undefined) project.impact = impact;
    if (details !== undefined) project.details = details;

    await category.save();

    res.status(200).json({
      success: true,
      message: "Project updated successfully",
      data: category,
    });
  } catch (error) {
    console.error("Update project error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update project",
    });
  }
};

// ============================================================
// DELETE PROJECT
// ============================================================

export const deleteProject = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { categoryId, projectId } = req.params;

    if (
      !mongoose.isValidObjectId(categoryId) ||
      !mongoose.isValidObjectId(projectId)
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid category or project ID",
      });
      return;
    }

    const category = await ProjectCategory.findById(categoryId);

    if (!category) {
      res.status(404).json({
        success: false,
        message: "Project category not found",
      });
      return;
    }

    const projectExists = category.projects.some(
      (project) => project._id?.toString() === projectId
    );

    if (!projectExists) {
      res.status(404).json({
        success: false,
        message: "Project not found",
      });
      return;
    }

    category.projects = category.projects.filter(
      (project) => project._id?.toString() !== projectId
    );

    await category.save();

    res.status(200).json({
      success: true,
      message: "Project deleted successfully",
    });
  } catch (error) {
    console.error("Delete project error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete project",
    });
  }
};
// ============================================================
// GET SINGLE PROJECT BY SLUG
// ============================================================

export const getProjectBySlug = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const slug = String(req.params.slug);

    const categoryDocument = await ProjectCategory.findOne({
      "projects.slug": slug,
    });

    if (!categoryDocument) {
      res.status(404).json({
        success: false,
        message: "Project not found",
      });
      return;
    }

    const project = categoryDocument.projects.find(
      (item: IProject) => item.slug === slug
    );

    if (!project) {
      res.status(404).json({
        success: false,
        message: "Project not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: {
        category: categoryDocument.category,
        project,
      },
    });
  } catch (error) {
    console.error("Get project by slug error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch project",
    });
  }
};