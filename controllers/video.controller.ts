
import type { Request, Response } from "express";
import { Types } from "mongoose";

import Video from "../models/Video.js";

// ============================================================
// GENERATE SLUG
// ============================================================

const generateSlug = (text: string): string => {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
};

// ============================================================
// EXTRACT YOUTUBE VIDEO ID
// ============================================================

const extractYouTubeId = (url: string): string | null => {
  try {
    const parsedUrl = new URL(url);

    const hostname = parsedUrl.hostname
      .toLowerCase()
      .replace(/^www\./, "");

    let videoId: string | null = null;

    if (hostname === "youtu.be") {
      videoId = parsedUrl.pathname.split("/")[1] || null;
    } else if (
      [
        "youtube.com",
        "m.youtube.com",
        "music.youtube.com",
      ].includes(hostname)
    ) {
      if (parsedUrl.pathname === "/watch") {
        videoId = parsedUrl.searchParams.get("v");
      } else {
        const match = parsedUrl.pathname.match(
          /^\/(?:embed|shorts|live)\/([^/]+)/
        );

        videoId = match?.[1] || null;
      }
    }

    return videoId && /^[a-zA-Z0-9_-]{11}$/.test(videoId)
      ? videoId
      : null;
  } catch {
    return null;
  }
};

// ============================================================
// GENERATE UNIQUE SLUG
// ============================================================

const generateUniqueSlug = async (
  title: string,
  excludeId?: string
): Promise<string> => {
  const baseSlug = generateSlug(title) || "video";

  let slug = baseSlug;
  let count = 1;

  while (
    await Video.findOne({
      slug,
      ...(excludeId
        ? { _id: { $ne: new Types.ObjectId(excludeId) } }
        : {}),
    })
  ) {
    slug = `${baseSlug}-${count}`;
    count++;
  }

  return slug;
};

// ============================================================
// GET ALL VIDEOS
// GET /api/videos
// ============================================================

export const getVideos = async (
  _req: Request,
  res: Response
): Promise<void> => {
  try {
    const videos = await Video.find({
      available: true,
    }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      videos,
    });
  } catch (error) {
    console.error("Get videos error:", error);

    res.status(500).json({
      message: "Failed to fetch videos",
    });
  }
};

// ============================================================
// GET SINGLE VIDEO
// GET /api/videos/:id
// ============================================================

export const getVideo = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const id =
      typeof req.params.id === "string"
        ? req.params.id
        : req.params.id?.[0];

    if (!id || !Types.ObjectId.isValid(id)) {
      res.status(400).json({
        message: "Invalid video ID",
      });
      return;
    }

    const video = await Video.findById(id);

    if (!video) {
      res.status(404).json({
        message: "Video not found",
      });
      return;
    }

    res.status(200).json({
      video,
    });
  } catch (error) {
    console.error("Get video error:", error);

    res.status(500).json({
      message: "Failed to fetch video",
    });
  }
};

// ============================================================
// CREATE VIDEO
// POST /api/videos
// ADMIN ONLY
// ============================================================

export const createVideo = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { title, description, youtubeUrl } = req.body;

    if (
      typeof title !== "string" ||
      !title.trim() ||
      typeof youtubeUrl !== "string" ||
      !youtubeUrl.trim()
    ) {
      res.status(400).json({
        message: "Title and YouTube URL are required",
      });
      return;
    }

    const videoId = extractYouTubeId(youtubeUrl.trim());

    if (!videoId) {
      res.status(400).json({
        message: "Please provide a valid YouTube video URL",
      });
      return;
    }

    const slug = await generateUniqueSlug(title);

    const video = await Video.create({
      title: title.trim(),
      slug,
      description:
        typeof description === "string"
          ? description.trim()
          : "",
      youtubeUrl: youtubeUrl.trim(),
      videoId,
    });

    res.status(201).json({
      message: "Video added successfully",
      video,
    });
  } catch (error) {
    console.error("Create video error:", error);

    res.status(400).json({
      message: "Failed to add video",
    });
  }
};

// ============================================================
// UPDATE VIDEO
// PUT /api/videos/:id
// ADMIN ONLY
// ============================================================

export const updateVideo = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const id =
      typeof req.params.id === "string"
        ? req.params.id
        : req.params.id?.[0];

    const { title, description, youtubeUrl, available } = req.body;

    if (!id || !Types.ObjectId.isValid(id)) {
      res.status(400).json({
        message: "Invalid video ID",
      });
      return;
    }

    const video = await Video.findById(id);

    if (!video) {
      res.status(404).json({
        message: "Video not found",
      });
      return;
    }

    if (
      title !== undefined &&
      (typeof title !== "string" || !title.trim())
    ) {
      res.status(400).json({
        message: "Title cannot be empty",
      });
      return;
    }

    if (
      youtubeUrl !== undefined &&
      (typeof youtubeUrl !== "string" || !youtubeUrl.trim())
    ) {
      res.status(400).json({
        message: "YouTube URL cannot be empty",
      });
      return;
    }

    if (
      available !== undefined &&
      typeof available !== "boolean"
    ) {
      res.status(400).json({
        message: "Invalid availability value",
      });
      return;
    }

    const updatedTitle = title?.trim() ?? video.title;

    const updatedUrl =
      youtubeUrl?.trim() ?? video.youtubeUrl;

    const videoId = extractYouTubeId(updatedUrl);

    if (!videoId) {
      res.status(400).json({
        message: "Please provide a valid YouTube video URL",
      });
      return;
    }

    const slug =
      title !== undefined
        ? await generateUniqueSlug(updatedTitle, id)
        : video.slug;

    video.set({
      title: updatedTitle,
      slug,
      description:
        description !== undefined
          ? typeof description === "string"
            ? description.trim()
            : video.description
          : video.description,
      youtubeUrl: updatedUrl,
      videoId,
      ...(available !== undefined ? { available } : {}),
    });

    await video.save();

    res.status(200).json({
      message: "Video updated successfully",
      video,
    });
  } catch (error) {
    console.error("Update video error:", error);

    res.status(400).json({
      message: "Failed to update video",
    });
  }
};

// ============================================================
// DELETE VIDEO
// DELETE /api/videos/:id
// ADMIN ONLY
// ============================================================

export const deleteVideo = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const id =
      typeof req.params.id === "string"
        ? req.params.id
        : req.params.id?.[0];

    if (!id || !Types.ObjectId.isValid(id)) {
      res.status(400).json({
        message: "Invalid video ID",
      });
      return;
    }

    const video = await Video.findById(id);

    if (!video) {
      res.status(404).json({
        message: "Video not found",
      });
      return;
    }

    await video.deleteOne();

    res.status(200).json({
      message: "Video deleted successfully",
    });
  } catch (error) {
    console.error("Delete video error:", error);

    res.status(500).json({
      message: "Failed to delete video",
    });
  }
};
