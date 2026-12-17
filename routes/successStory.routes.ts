
import { Router } from "express";

import {
  getSuccessStories,
  getSuccessStoryBySlug,
  createSuccessStory,
  updateSuccessStory,
  deleteSuccessStory,
} from "../controllers/sucessStory.controller";

import { protectAdmin } from "../middlewares/auth.middleware";
import { authorizeRoles } from "../middlewares/role.middleware";
import { uploadProgramImage } from "../middlewares/upload.middleware";

const router = Router();

// PUBLIC ROUTES
router.get("/", getSuccessStories);
router.get("/:slug", getSuccessStoryBySlug);

// PROTECTED ADMIN ROUTES
router.post(
  "/",
  protectAdmin,
  authorizeRoles("admin", "superadmin"),
  uploadProgramImage,
  createSuccessStory
);

router.put(
  "/:id",
  protectAdmin,
  authorizeRoles("admin", "superadmin"),
  uploadProgramImage,
  updateSuccessStory
);

router.delete(
  "/:id",
  protectAdmin,
  authorizeRoles("admin", "superadmin"),
  deleteSuccessStory
);

export default router;
