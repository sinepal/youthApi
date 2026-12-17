
import { Router } from "express";

import {
  getProjectCategories,
  getProjectCategoryBySlug,
  getProjectBySlug,
  createProjectCategory,
  updateProjectCategory,
  deleteProjectCategory,
  createProject,
  updateProject,
  deleteProject,
} from "../controllers/project.controller";

import { protectAdmin } from "../middlewares/auth.middleware";
import { authorizeRoles } from "../middlewares/role.middleware";

const router = Router();

// ============================================================
// PUBLIC ROUTES
// ============================================================

// Get all project categories
router.get("/categories", getProjectCategories);

// Get one category with all its projects
router.get("/categories/:slug", getProjectCategoryBySlug);

// Get one individual project by slug
router.get("/project/:slug", getProjectBySlug);

// ============================================================
// PROTECTED CATEGORY CRUD ROUTES
// ============================================================

// Create category
router.post(
  "/",
  protectAdmin,
  authorizeRoles("admin", "superadmin"),
  createProjectCategory
);

// Update category
router.put(
  "/:categoryId",
  protectAdmin,
  authorizeRoles("admin", "superadmin"),
  updateProjectCategory
);

// Delete category
router.delete(
  "/:categoryId",
  protectAdmin,
  authorizeRoles("admin", "superadmin"),
  deleteProjectCategory
);

// ============================================================
// PROTECTED PROJECT CRUD ROUTES
// ============================================================

// Create project inside a category
router.post(
  "/:categoryId/projects",
  protectAdmin,
  authorizeRoles("admin", "superadmin"),
  createProject
);

// Update project
router.put(
  "/:categoryId/projects/:projectId",
  protectAdmin,
  authorizeRoles("admin", "superadmin"),
  updateProject
);

// Delete project
router.delete(
  "/:categoryId/projects/:projectId",
  protectAdmin,
  authorizeRoles("admin", "superadmin"),
  deleteProject
);

export default router;
