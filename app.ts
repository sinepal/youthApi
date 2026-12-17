import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import adminRoutes from "./routes/admin.routes";
import programRoutes from "./routes/program.routes";
import uploadRoutes from "./routes/upload.routes";
import projectRoutes from "./routes/project.routes";
import successStoryRoutes from "./routes/successStory.routes";
import galleryRoutes from "./routes/gallery.routes";
import publicationRoutes from "./routes/publication.routes";
import newsRoutes from "./routes/news.routes";
import teamRoutes from "./routes/team.routes";
import contactRoutes from "./routes/contact.routes";
import locationRoutes from "./routes/location.routes";
import videoRoutes from "./routes/video.routes";
import procurementRoutes from "./routes/procurement.routes";

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true,
  })
);

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

app.use(cookieParser());

// Health check
app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Youth Initiative API is running",
    environment: process.env.NODE_ENV,
  });
});

// Admin routes
app.use("/api/admin", adminRoutes);
app.use("/api/programs", programRoutes);
app.use("/api/uploads", uploadRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/success-stories", successStoryRoutes);
app.use("/api/gallery", galleryRoutes);
app.use("/api/publications", publicationRoutes);
app.use("/api/news", newsRoutes);
app.use("/api/team", teamRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/locations", locationRoutes);
app.use("/api/videos", videoRoutes);
app.use("/api/procurements", procurementRoutes);
export default app;