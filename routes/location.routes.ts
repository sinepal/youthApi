
import { Router } from "express";
import {
  getLocations,
  getLocationById,
  createLocation,
  updateLocation,
  deleteLocation,
} from "../controllers/location.controller";
import { protectAdmin } from "../middlewares/auth.middleware";

const router = Router();

// Public routes
router.get("/", getLocations);
router.get("/:id", getLocationById);

// Admin routes
router.post("/", protectAdmin, createLocation);
router.patch("/:id", protectAdmin, updateLocation);
router.delete("/:id", protectAdmin, deleteLocation);

export default router;
