const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
      
    phone: {
    type: String,
    trim: true,
    default: "",
  },

  dateOfBirth: {
    type: Date,
    default: null,
  },

  location: {
    type: String,
    trim: true,
    default: "",
  },

  profileImage: {
    type: String,
    default: "",
  },

    password: {
      type: String,
      required: true,
    },

    // JWT SESSION VERSION
    tokenVersion: {
      type: Number,
      default: 0,
    },

    role: {
      type: String,
      enum: ["patient", "doctor", "admin"],
      default: "patient",
    },
    isEmailVerified: {
      type: Boolean,
      default: false,
    },

    emailVerificationToken: {
      type: String,
      default: null,
    },

    emailVerificationExpires: {
      type: Date,
      default: null,
    },
    
    twoFactorEnabled: {
      type: Boolean,
      default: false,
    },

    twoFactorCode: {
      type: String,
      default: null,
    },

    twoFactorExpires: {
      type: Date,
      default: null,
    },
    resetPasswordToken: {
      type: String,
      default: null,
    },

    resetPasswordExpires: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

const User = mongoose.model("User", userSchema);

module.exports = User;