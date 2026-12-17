
import { Router } from "express";

import {
  getVideos,
  getVideo,
  createVideo,
  updateVideo,
  deleteVideo,
} from "../controllers/video.controller.js";
import { protectAdmin } from "../middlewares/auth.middleware";
import { authorizeRoles } from "../middlewares/role.middleware";

const router = Router();

// Public routes
router.get("/", getVideos);
router.get("/:id", getVideo);

// Protected admin routes
router.post("/", protectAdmin, createVideo);
router.put("/:id", protectAdmin, updateVideo);
router.delete("/:id", protectAdmin, deleteVideo);

export default router;
