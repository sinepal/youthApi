
import { Router } from "express";
import {
  getNews,
  getNewsById,
  createNews,
  updateNews,
  deleteNews,
} from "../controllers/news.controller";

import { protectAdmin } from "../middlewares/auth.middleware";
import { authorizeRoles } from "../middlewares/role.middleware";

const router = Router();

// Public routes
router.get("/", getNews);
router.get("/:id", getNewsById);

// Protected admin routes
router.post(
  "/",
  protectAdmin,
  authorizeRoles("admin", "superadmin"),
  createNews
);

router.put(
  "/:id",
  protectAdmin,
  authorizeRoles("admin", "superadmin"),
  updateNews
);

router.delete(
  "/:id",
  protectAdmin,
  authorizeRoles("admin", "superadmin"),
  deleteNews
);

export default router;
