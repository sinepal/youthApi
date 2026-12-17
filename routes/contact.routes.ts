
import { Router } from "express";

import {
  createContact,
  getContacts,
  getContactById,
  updateContactReadStatus,
  updateContactStatus,
  deleteContact,
} from "../controllers/contact.controller";

import { protectAdmin } from "../middlewares/auth.middleware";

const router = Router();

// Public route
router.post("/", createContact);

// Protected admin routes
router.get("/", protectAdmin, getContacts);
router.get("/:id", protectAdmin, getContactById);
router.patch("/:id/read", protectAdmin, updateContactReadStatus);
router.patch("/:id/status", protectAdmin, updateContactStatus);
router.delete("/:id", protectAdmin, deleteContact);

export default router;
