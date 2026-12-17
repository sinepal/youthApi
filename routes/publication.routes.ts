
import { Router } from "express";

import {
  getPublications,
  getPublicationById,
  createPublication,
  updatePublication,
  deletePublication,
} from "../controllers/publication.controller";

import { protectAdmin } from "../middlewares/auth.middleware";
import { authorizeRoles } from "../middlewares/role.middleware";

const router = Router();

// Public routes
router.get("/", getPublications);
router.get("/:id", getPublicationById);

// Admin-only routes
router.post(
  "/",
  protectAdmin,
  authorizeRoles("admin", "superadmin"),
  createPublication
);

router.put(
  "/:id",
  protectAdmin,
  authorizeRoles("admin", "superadmin"),
  updatePublication
);

router.delete(
  "/:id",
  protectAdmin,
  authorizeRoles("admin", "superadmin"),
  deletePublication
);

export default router;
