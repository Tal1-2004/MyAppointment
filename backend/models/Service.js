const mongoose = require("mongoose");

const serviceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      unique: true,
    },

    doctorSpecialty: {
      type: String,
      required: true,
      trim: true,
      unique: true,
    },

    icon: {
      type: String,
      default: "⚕️",
      trim: true,
    },

    description: {
      type: String,
      default: "",
      trim: true,
    },

    active: {
      type: Boolean,
      default: true,
    },

    displayOrder: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

const Service = mongoose.model(
  "Service",
  serviceSchema
);


module.exports = Service;