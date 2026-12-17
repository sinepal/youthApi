
import { Router } from "express";

import {
  getProcurements,
  getProcurementById,
  createProcurement,
  updateProcurement,
  deleteProcurement,
} from "../controllers/procurement.controller";

import { protectAdmin } from "../middlewares/auth.middleware";
import { authorizeRoles } from "../middlewares/role.middleware";

const router = Router();

// Public routes
router.get("/", getProcurements);
router.get("/:id", getProcurementById);

// Admin-only routes
router.post(
  "/",
  protectAdmin,
  authorizeRoles("admin", "superadmin"),
  createProcurement
);

router.put(
  "/:id",
  protectAdmin,
  authorizeRoles("admin", "superadmin"),
  updateProcurement
);

router.delete(
  "/:id",
  protectAdmin,
  authorizeRoles("admin", "superadmin"),
  deleteProcurement
);

export default router;
