const Service = require("../models/Service");

// ==============================
// GET ACTIVE SERVICES
// Public
// ==============================

const getActiveServices = async (req, res) => {
  try {
    const services = await Service.find({
      active: true,
    }).sort({
      displayOrder: 1,
      name: 1,
    });

    return res.status(200).json({
      services,
    });
  } catch (error) {
    console.error(
      "Get active services error:",
      error
    );

    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// ==============================
// GET ALL SERVICES
// Admin
// ==============================

const getAllServices = async (req, res) => {
  try {
    const services = await Service.find().sort({
      displayOrder: 1,
      name: 1,
    });

    return res.status(200).json({
      services,
    });
  } catch (error) {
    console.error(
      "Get all services error:",
      error
    );

    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// ==============================
// CREATE SERVICE
// Admin
// ==============================

const createService = async (req, res) => {
  try {
    const {
      name,
      doctorSpecialty,
      icon,
      description,
      displayOrder,
    } = req.body;

    if (
      !name?.trim() ||
      !doctorSpecialty?.trim()
    ) {
      return res.status(400).json({
        message:
          "Service name and doctor specialty are required.",
      });
    }

    const existingService =
      await Service.findOne({
        $or: [
          {
            name: name.trim(),
          },
          {
            doctorSpecialty:
              doctorSpecialty.trim(),
          },
        ],
      });

    if (existingService) {
      return res.status(400).json({
        message:
          "This service or doctor specialty already exists.",
      });
    }

    const service = await Service.create({
      name: name.trim(),
      doctorSpecialty:
        doctorSpecialty.trim(),

      icon: icon?.trim() || "⚕️",

      description:
        description?.trim() || "",

      displayOrder:
        Number(displayOrder) || 0,

      active: true,
    });

    return res.status(201).json({
      message:
        "Service created successfully.",
      service,
    });
  } catch (error) {
    console.error(
      "Create service error:",
      error
    );

    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// ==============================
// UPDATE SERVICE
// Admin
// ==============================

const updateService = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      name,
      doctorSpecialty,
      icon,
      description,
      displayOrder,
    } = req.body;

    const service =
      await Service.findById(id);

    if (!service) {
      return res.status(404).json({
        message: "Service not found.",
      });
    }

    if (name !== undefined) {
      const trimmedName = name.trim();

      if (!trimmedName) {
        return res.status(400).json({
          message:
            "Service name cannot be empty.",
        });
      }

      service.name = trimmedName;
    }

    if (doctorSpecialty !== undefined) {
      const trimmedSpecialty =
        doctorSpecialty.trim();

      if (!trimmedSpecialty) {
        return res.status(400).json({
          message:
            "Doctor specialty cannot be empty.",
        });
      }

      service.doctorSpecialty =
        trimmedSpecialty;
    }

    if (icon !== undefined) {
      service.icon =
        icon.trim() || "⚕️";
    }

    if (description !== undefined) {
      service.description =
        description.trim();
    }

    if (displayOrder !== undefined) {
      const order = Number(displayOrder);

      service.displayOrder =
        Number.isNaN(order) ? 0 : order;
    }

    await service.save();

    return res.status(200).json({
      message:
        "Service updated successfully.",
      service,
    });
  } catch (error) {
    console.error(
      "Update service error:",
      error
    );

    if (error.code === 11000) {
      return res.status(400).json({
        message:
          "A service with this name or specialty already exists.",
      });
    }

    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// ==============================
// ACTIVATE / DEACTIVATE SERVICE
// Admin
// ==============================

const updateServiceStatus = async (
  req,
  res
) => {
  try {
    const { id } = req.params;
    const { active } = req.body;

    if (typeof active !== "boolean") {
      return res.status(400).json({
        message:
          "Active status must be true or false.",
      });
    }

    const service =
      await Service.findByIdAndUpdate(
        id,
        {
          active,
        },
        {
          new: true,
          runValidators: true,
        }
      );

    if (!service) {
      return res.status(404).json({
        message: "Service not found.",
      });
    }

    return res.status(200).json({
      message: active
        ? "Service activated successfully."
        : "Service deactivated successfully.",

      service,
    });
  } catch (error) {
    console.error(
      "Update service status error:",
      error
    );

    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// ==============================
// EXPORTS
// ==============================

module.exports = {
  getActiveServices,
  getAllServices,
  createService,
  updateService,
  updateServiceStatus,
};