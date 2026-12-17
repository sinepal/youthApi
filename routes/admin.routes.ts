import { Router } from "express";
import { rateLimit } from "express-rate-limit";

import {
  loginAdmin,
  logoutAdmin,
} from "../controllers/admin.controller";

import { protectAdmin } from "../middlewares/auth.middleware";
import { authorizeRoles } from "../middlewares/role.middleware";

const router = Router();
const adminLoginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: {
    success: false,
    message: "Too many login attempts. Please try again after 15 minutes.",
  },
});

// Public routes
router.post("/login", adminLoginLimiter, loginAdmin);
router.post("/logout", logoutAdmin);

// Authenticated admin route
router.get("/profile", protectAdmin, (req, res) => {
  res.status(200).json({
    success: true,
    message: "Authenticated admin profile",
    admin: req.admin,
  });
});

// Superadmin-only test route
router.get(
  "/superadmin-check",
  protectAdmin,
  authorizeRoles("superadmin"),
  (_req, res) => { 
    res.status(200).json({
      success: true,
      message: "Superadmin access granted",
    });
  }
);

export default router;