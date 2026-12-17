const mongoose = require("mongoose");

const contactMessageSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },

    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },

    subject: {
      type: String,
      required: true,
      enum: [
        "Appointment Support",
        "Account Support",
        "Doctor Registration",
        "Feedback",
        "Other",
      ],
    },

    message: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 2000,
    },

    status: {
      type: String,
      enum: ["unread", "read", "resolved"],
      default: "unread",
    },
      replies: [
    {
      message: {
        type: String,
        required: true,
        trim: true,
        maxlength: 2000,
      },

      sentAt: {
        type: Date,
        default: Date.now,
      },

      sentBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    },
  ],
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model(
  "ContactMessage",
  contactMessageSchema
);