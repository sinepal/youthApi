
import { Router } from "express";
import {
  getTeamMembers,
  getTeamMemberById,
  createTeamMember,
  updateTeamMember,
  deleteTeamMember,
} from "../controllers/team.controller";
import { protectAdmin } from "../middlewares/auth.middleware";
import { authorizeRoles } from "../middlewares/role.middleware";

const router = Router();

// Public routes
router.get("/", getTeamMembers);
router.get("/:id", getTeamMemberById);

// Protected admin routes
router.post(
  "/",
  protectAdmin,
  authorizeRoles("admin", "superadmin"),
  createTeamMember
);

router.put(
  "/:id",
  protectAdmin,
  authorizeRoles("admin", "superadmin"),
  updateTeamMember
);

router.delete(
  "/:id",
  protectAdmin,
  authorizeRoles("admin", "superadmin"),
  deleteTeamMember
);

export default router;
