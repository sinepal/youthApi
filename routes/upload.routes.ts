
import { Router } from "express";

import {
  uploadProgramImage,
  uploadPublicationDocument,
} from "../controllers/upload.controller";

import { protectAdmin } from "../middlewares/auth.middleware";
import { authorizeRoles } from "../middlewares/role.middleware";

import {
  uploadProgramImage as uploadImageMiddleware,
  uploadPublicationDocument as uploadDocumentMiddleware,
} from "../middlewares/upload.middleware";

const router = Router();

// Admin-only image upload
router.post(
  "/image",
  protectAdmin,
  authorizeRoles("admin", "superadmin"),
  uploadImageMiddleware,
  uploadProgramImage
);

// Admin-only publication document upload
router.post(
  "/document",
  protectAdmin,
  authorizeRoles("admin", "superadmin"),
  uploadDocumentMiddleware,
  uploadPublicationDocument
);

export default router;
