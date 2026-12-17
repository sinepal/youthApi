
import { Request, Response } from "express";
import mongoose from "mongoose";
import Team, {
  teamTypes,
  provinces,
  TeamType,
  Province,
} from "../models/Team";
import { deleteImage } from "../services/cloudinary.service";

interface TeamImage {
  url: string;
  publicId: string;
}

const isValidTeamType = (value: unknown): value is TeamType =>
  typeof value === "string" &&
  teamTypes.includes(value as TeamType);

const isValidProvince = (value: unknown): value is Province =>
  typeof value === "string" &&
  provinces.includes(value as Province);

const isNonEmptyString = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;

const isValidTeamImage = (value: unknown): value is TeamImage => {
  if (!value || typeof value !== "object") return false;

  const image = value as Record<string, unknown>;

  if (
    typeof image.url !== "string" ||
    typeof image.publicId !== "string" ||
    !image.publicId.trim()
  ) {
    return false;
  }

  try {
    const url = new URL(image.url);

    return (
      url.protocol === "https:" &&
      url.hostname === "res.cloudinary.com"
    );
  } catch {
    return false;
  }
};

const isValidLinkedinUrl = (value: unknown): value is string => {
  if (typeof value !== "string") return false;

  const trimmedValue = value.trim();

  // LinkedIn URL is optional.
  if (!trimmedValue) return true;

  try {
    const url = new URL(trimmedValue);

    return (
      url.protocol === "https:" &&
      (url.hostname === "linkedin.com" ||
        url.hostname.endsWith(".linkedin.com"))
    );
  } catch {
    return false;
  }
};

const cleanupImage = async (publicId: string) => {
  try {
    await deleteImage(publicId);
  } catch (error) {
    console.error("Team image cleanup failed:", error);
  }
};

// Get all team members
export const getTeamMembers = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { teamType, province } = req.query;

    const filter: Record<string, unknown> = {};

    if (teamType) {
      if (!isValidTeamType(teamType)) {
        res.status(400).json({
          success: false,
          message: "Invalid team type.",
        });
        return;
      }

      filter.teamType = teamType;
    }

    if (province) {
      if (!isValidProvince(province)) {
        res.status(400).json({
          success: false,
          message: "Invalid province.",
        });
        return;
      }

      filter.province = province;
    }

    const members = await Team.find(filter).sort({
      order: 1,
      createdAt: 1,
    });

    res.status(200).json({
      success: true,
      count: members.length,
      data: members,
    });
  } catch (error) {
    console.error("Get team members error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch team members.",
    });
  }
};

// Get a single team member
export const getTeamMemberById = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid team member ID.",
      });
      return;
    }

    const member = await Team.findById(id);

    if (!member) {
      res.status(404).json({
        success: false,
        message: "Team member not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: member,
    });
  } catch (error) {
    console.error("Get team member error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch team member.",
    });
  }
};

// Create a team member
export const createTeamMember = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const {
      name,
      role,
      teamType,
      province,
      term,
      order,
      image,
      linkedinUrl,
    } = req.body;

    if (
      !isNonEmptyString(name) ||
      !isNonEmptyString(role) ||
      !isValidTeamType(teamType) ||
      !isValidTeamImage(image)
    ) {
      res.status(400).json({
        success: false,
        message: "Name, role, team type, and a valid image are required.",
      });
      return;
    }

    if (
      teamType === "Provincial Team" &&
      !isValidProvince(province)
    ) {
      res.status(400).json({
        success: false,
        message: "A valid province is required for Provincial Team members.",
      });
      return;
    }

    if (
      teamType !== "Provincial Team" &&
      province !== undefined &&
      province !== "" &&
      !isValidProvince(province)
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid province.",
      });
      return;
    }

    if (!isValidLinkedinUrl(linkedinUrl ?? "")) {
      res.status(400).json({
        success: false,
        message: "Please provide a valid LinkedIn profile URL.",
      });
      return;
    }

    const member = await Team.create({
      name: name.trim(),
      role: role.trim(),
      teamType,
      province: teamType === "Provincial Team" ? province : "",
      term: typeof term === "string" ? term.trim() : "",
      order: Number.isFinite(Number(order)) ? Number(order) : 0,
      image,
      linkedinUrl:
        typeof linkedinUrl === "string" ? linkedinUrl.trim() : "",
    });

    res.status(201).json({
      success: true,
      message: "Team member created successfully.",
      data: member,
    });
  } catch (error) {
    console.error("Create team member error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to create team member.",
    });
  }
};

// Update a team member
export const updateTeamMember = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid team member ID.",
      });
      return;
    }

    const member = await Team.findById(id);

    if (!member) {
      res.status(404).json({
        success: false,
        message: "Team member not found.",
      });
      return;
    }

    const {
      name,
      role,
      teamType,
      province,
      term,
      order,
      image,
      linkedinUrl,
    } = req.body;

    if (name !== undefined) {
      if (!isNonEmptyString(name)) {
        res.status(400).json({
          success: false,
          message: "Name must be a non-empty string.",
        });
        return;
      }

      member.name = name.trim();
    }

    if (role !== undefined) {
      if (!isNonEmptyString(role)) {
        res.status(400).json({
          success: false,
          message: "Role must be a non-empty string.",
        });
        return;
      }

      member.role = role.trim();
    }

    if (teamType !== undefined) {
      if (!isValidTeamType(teamType)) {
        res.status(400).json({
          success: false,
          message: "Invalid team type.",
        });
        return;
      }

      member.teamType = teamType;
    }

    if (province !== undefined) {
      if (province !== "" && !isValidProvince(province)) {
        res.status(400).json({
          success: false,
          message: "Invalid province.",
        });
        return;
      }

      member.province = province;
    }

    // Validate the final team type and province together.
    if (
      member.teamType === "Provincial Team" &&
      !isValidProvince(member.province)
    ) {
      res.status(400).json({
        success: false,
        message: "A valid province is required for Provincial Team members.",
      });
      return;
    }

    if (member.teamType !== "Provincial Team") {
      member.province = "";
    }

    if (term !== undefined) {
      if (typeof term !== "string") {
        res.status(400).json({
          success: false,
          message: "Term must be a string.",
        });
        return;
      }

      member.term = term.trim();
    }

    if (order !== undefined) {
      if (order === "" || !Number.isFinite(Number(order))) {
        res.status(400).json({
          success: false,
          message: "Order must be a valid number.",
        });
        return;
      }

      member.order = Number(order);
    }

    if (linkedinUrl !== undefined) {
      if (!isValidLinkedinUrl(linkedinUrl)) {
        res.status(400).json({
          success: false,
          message: "Please provide a valid LinkedIn profile URL.",
        });
        return;
      }

      member.linkedinUrl = linkedinUrl.trim();
    }

    let oldImagePublicId: string | null = null;

    if (image !== undefined) {
      if (!isValidTeamImage(image)) {
        res.status(400).json({
          success: false,
          message: "Invalid team image.",
        });
        return;
      }

      if (image.publicId !== member.image.publicId) {
        oldImagePublicId = member.image.publicId;
      }

      member.image = image;
    }

    await member.save();

    if (oldImagePublicId) {
      await cleanupImage(oldImagePublicId);
    }

    res.status(200).json({
      success: true,
      message: "Team member updated successfully.",
      data: member,
    });
  } catch (error) {
    console.error("Update team member error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update team member.",
    });
  }
};

// Delete a team member
export const deleteTeamMember = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid team member ID.",
      });
      return;
    }

    const member = await Team.findByIdAndDelete(id);

    if (!member) {
      res.status(404).json({
        success: false,
        message: "Team member not found.",
      });
      return;
    }

    await cleanupImage(member.image.publicId);

    res.status(200).json({
      success: true,
      message: "Team member deleted successfully.",
    });
  } catch (error) {
    console.error("Delete team member error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete team member.",
    });
  }
};
