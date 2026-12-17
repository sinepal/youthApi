
import { Router } from "express";

import {
  getPrograms,
  getProgramBySlug,
  createProgram,
  updateProgram,
  deleteProgram,
} from "../controllers/program.controller";

import { protectAdmin } from "../middlewares/auth.middleware";
import { authorizeRoles } from "../middlewares/role.middleware";

const router = Router();

// Public routes
router.get("/", getPrograms);
router.get("/:slug", getProgramBySlug);

// Admin-only routes
router.post(
  "/",
  protectAdmin,
  authorizeRoles("admin", "superadmin"),
  createProgram
);

router.put(
  "/:id",
  protectAdmin,
  authorizeRoles("admin", "superadmin"),
  updateProgram
);

router.delete(
  "/:id",
  protectAdmin,
  authorizeRoles("admin", "superadmin"),
  deleteProgram
);

export default router;
