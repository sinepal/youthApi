
import multer from "multer";
import { extname } from "node:path";

const storage = multer.memoryStorage();

// Image file filter
const imageFileFilter: multer.Options["fileFilter"] = (
  _req,
  file,
  callback
) => {
  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp",
  ];

  if (allowedTypes.includes(file.mimetype)) {
    callback(null, true);
  } else {
    callback(
      new Error("Only JPG, PNG, and WEBP images are allowed.")
    );
  }
};

// Document file filter
const documentFileFilter: multer.Options["fileFilter"] = (
  _req,
  file,
  callback
) => {
  const allowedTypes: Record<string, string> = {
    ".pdf": "application/pdf",
    ".doc": "application/msword",
    ".docx":
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  };

  const extension = extname(file.originalname).toLowerCase();

  if (allowedTypes[extension] === file.mimetype) {
    callback(null, true);
  } else {
    callback(
      new Error("Only PDF, DOC, and DOCX documents are allowed.")
    );
  }
};

// Image upload middleware
const imageUpload = multer({
  storage,
  fileFilter: imageFileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB
  },
});

// Document upload middleware
const documentUpload = multer({
  storage,
  fileFilter: documentFileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 50 MB
  },
});

export const uploadProgramImage = imageUpload.single("image");

export const uploadPublicationDocument = documentUpload.single("file");
