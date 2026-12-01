const mongoose = require("mongoose");

const appointmentSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    doctorName: {
      type: String,
      required: true,
    },

    specialty: {
      type: String,
      required: true,
    },

    date: {
      type: Date,
      required: true,
    },

    time: {
      type: String,
      required: true,
    },

    reason: {
      type: String,
      trim: true,
    },

    status: {
      type: String,
      enum: [
        "upcoming",
        "completed",
        "delayed",
        "cancelled"
      ],
      default: "upcoming",
    },
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Doctor",
      required: true,
    },
    reviewToken: {
    type: String,
    default: null,
    unique: true,
    sparse: true,
    },

    reviewTokenExpires: {
      type: Date,
      default: null,
    },

    reviewSubmitted: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

  appointmentSchema.index(
    {
      doctor: 1,
      date: 1,
      time: 1,
    },
    {
      unique: true,
      partialFilterExpression: {
        status: {
          $in: [
            "upcoming",
            "delayed",
            "completed",
          ],
        },
      },
    }
  );

const Appointment = mongoose.model(
  "Appointment",
  appointmentSchema
);

module.exports = Appointment;
