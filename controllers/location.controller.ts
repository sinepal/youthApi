
import { Request, Response } from "express";
import mongoose from "mongoose";
import Location from "../models/Location";

// GET /api/locations
// Public: Get all locations
export const getLocations = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const locations = await Location.find()
      .sort({ district: 1 })
      .lean();

    res.status(200).json({
      success: true,
      data: locations,
    });
  } catch (error) {
    console.error("Get locations error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch locations",
    });
  }
};

// GET /api/locations/:id
// Public: Get one location
export const getLocationById = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid location ID",
      });
      return;
    }

    const location = await Location.findById(id);

    if (!location) {
      res.status(404).json({
        success: false,
        message: "Location not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: location,
    });
  } catch (error) {
    console.error("Get location error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch location",
    });
  }
};

// POST /api/locations
// Admin: Create location
export const createLocation = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { district, description } = req.body;

    if (
      typeof district !== "string" ||
      !district.trim() ||
      typeof description !== "string" ||
      !description.trim()
    ) {
      res.status(400).json({
        success: false,
        message: "District and description are required",
      });
      return;
    }

    const existingLocation = await Location.findOne({
      district: {
        $regex: `^${district.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
        $options: "i",
      },
    });

    if (existingLocation) {
      res.status(409).json({
        success: false,
        message: "A location already exists for this district",
      });
      return;
    }

    const location = await Location.create({
      district: district.trim(),
      description: description.trim(),
    });

    res.status(201).json({
      success: true,
      message: "Location created successfully",
      data: location,
    });
  } catch (error) {
    console.error("Create location error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to create location",
    });
  }
};

// PATCH /api/locations/:id
// Admin: Update location
export const updateLocation = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid location ID",
      });
      return;
    }

    const { district, description } = req.body;

    if (district === undefined && description === undefined) {
      res.status(400).json({
        success: false,
        message: "Provide district or description to update",
      });
      return;
    }

    const location = await Location.findById(id);

    if (!location) {
      res.status(404).json({
        success: false,
        message: "Location not found",
      });
      return;
    }

    if (district !== undefined) {
      if (typeof district !== "string" || !district.trim()) {
        res.status(400).json({
          success: false,
          message: "District cannot be empty",
        });
        return;
      }

      const existingLocation = await Location.findOne({
        _id: { $ne: id },
        district: {
          $regex: `^${district.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
          $options: "i",
        },
      });

      if (existingLocation) {
        res.status(409).json({
          success: false,
          message: "A location already exists for this district",
        });
        return;
      }

      location.district = district.trim();
    }

    if (description !== undefined) {
      if (
        typeof description !== "string" ||
        !description.trim()
      ) {
        res.status(400).json({
          success: false,
          message: "Description cannot be empty",
        });
        return;
      }

      location.description = description.trim();
    }

    await location.save();

    res.status(200).json({
      success: true,
      message: "Location updated successfully",
      data: location,
    });
  } catch (error) {
    console.error("Update location error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update location",
    });
  }
};

// DELETE /api/locations/:id
// Admin: Delete location
export const deleteLocation = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid location ID",
      });
      return;
    }

    const location = await Location.findByIdAndDelete(id);

    if (!location) {
      res.status(404).json({
        success: false,
        message: "Location not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Location deleted successfully",
    });
  } catch (error) {
    console.error("Delete location error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete location",
    });
  }
};
