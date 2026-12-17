
import { Router } from "express";

import {
  getGalleryItems,
  getGalleryItemById,
  createGalleryItem,
  updateGalleryItem,
  deleteGalleryItem,
  deleteGalleryImage,
} from "../controllers/gallery.controller";

import { protectAdmin } from "../middlewares/auth.middleware";
import { authorizeRoles } from "../middlewares/role.middleware";

const router = Router();

// Public routes
router.get("/", getGalleryItems);
router.get("/:id", getGalleryItemById);

// Admin-only routes
router.post(
  "/",
  protectAdmin,
  authorizeRoles("admin", "superadmin"),
  createGalleryItem
);

router.put(
  "/:id",
  protectAdmin,
  authorizeRoles("admin", "superadmin"),
  updateGalleryItem
);

// Delete individual image
router.delete(
  "/:id/images/:publicId",
  protectAdmin,
  authorizeRoles("admin", "superadmin"),
  deleteGalleryImage
);

// Delete entire gallery album
router.delete(
  "/:id",
  protectAdmin,
  authorizeRoles("admin", "superadmin"),
  deleteGalleryItem
);

export default router;
