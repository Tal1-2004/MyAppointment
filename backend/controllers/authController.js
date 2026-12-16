const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");

const {
  sendVerificationEmail,
  sendTwoFactorCode,
  sendPasswordResetEmail,
} = require("../services/emailService");


    const registerUser = async (req, res) => {
    try {
      const { name, email, password, role } = req.body;

      // Kontrollo nëse ekziston user me këtë email
      const existingUser = await User.findOne({
        email,
      });

      if (existingUser) {
        return res.status(400).json({
          message: "User already exists",
        });
      }

      // Hash password-in
      const hashedPassword = await bcrypt.hash(
        password,
        10
      );

      // Krijo verification token
      const verificationToken =
        crypto.randomBytes(32).toString("hex");

      // Token-i skadon pas 1 ore
      const verificationExpires =
        new Date(Date.now() + 60 * 60 * 1000);

      // Krijo user-in
      const user = await User.create({
        name,
        email,
        password: hashedPassword,
        role,
        isEmailVerified: false,
        emailVerificationToken:
          verificationToken,
        emailVerificationExpires:
          verificationExpires,
      });

      // Dërgo verification email
      try {
        await sendVerificationEmail({
          email: user.email,
          name: user.name,
          verificationToken,
        });
      } catch (emailError) {
        console.error(
          "Verification email error:",
          emailError
        );

        await User.findByIdAndDelete(user._id);

        return res.status(500).json({
          message:
            "Could not send verification email. Please try registering again.",
        });
      }

      return res.status(201).json({
        message:
          "Registration successful. Please check your email to verify your account.",

        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          isEmailVerified:
            user.isEmailVerified,
        },
      });
    } catch (error) {
      console.error(
        "Register user error:",
        error
      );

      return res.status(500).json({
        message: "Server error",
        error: error.message,
      });
    }
  };

    // ==============================
  // VERIFY EMAIL
  // ==============================

  const verifyEmail = async (req, res) => {
    try {
      const { token } = req.query;

      if (!token) {
        return res.status(400).json({
          message: "Verification token is required",
        });
      }

      const user = await User.findOne({
        emailVerificationToken: token,
        emailVerificationExpires: {
          $gt: new Date(),
        },
      });

      if (!user) {
        return res.status(400).json({
          message:
            "Verification link is invalid or has expired.",
        });
      }

      user.isEmailVerified = true;
      user.emailVerificationToken = null;
      user.emailVerificationExpires = null;

      await user.save();

      return res.status(200).json({
        message:
          "Email verified successfully. You can now log in.",
      });
    } catch (error) {
      console.error(
        "Verify email error:",
        error
      );

      return res.status(500).json({
        message: "Server error",
        error: error.message,
      });
    }
  };

  const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({
        message: "Invalid email or password",
      });
    }

    const passwordMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatch) {
      return res.status(400).json({
        message: "Invalid email or password",
      });
    }

    // Email duhet të jetë verified
    // Admin-in ekzistues nuk po e bllokojmë
    if (
      user.role !== "admin" &&
      !user.isEmailVerified
    ) {
      return res.status(403).json({
        message:
          "Please verify your email before logging in.",
      });
    }

    // ==============================
    // 2FA ENABLED
    // ==============================

    console.log("LOGIN USER ID:", user._id.toString());
    console.log("LOGIN EMAIL:", user.email);
    console.log("2FA STATUS:", user.twoFactorEnabled);

    if (user.twoFactorEnabled) {
      const twoFactorCode = Math.floor(
        100000 + Math.random() * 900000
      ).toString();

      user.twoFactorCode = twoFactorCode;

      // Kodi vlen 10 minuta
      user.twoFactorExpires = new Date(
        Date.now() + 10 * 60 * 1000
      );

      await user.save();

      try {
        await sendTwoFactorCode({
          email: user.email,
          name: user.name,
          code: twoFactorCode,
        });
      } catch (emailError) {
        console.error(
          "2FA email error:",
          emailError
        );

        user.twoFactorCode = null;
        user.twoFactorExpires = null;

        await user.save();

        return res.status(500).json({
          message:
            "Could not send the security code. Please try again.",
        });
      }

      return res.status(200).json({
        message:
          "A security code has been sent to your email.",
        requiresTwoFactor: true,
        userId: user._id,
      });
    }

    // ==============================
    // NORMAL LOGIN
    // ==============================

    const token = jwt.sign(
      {
        id: user._id,
        role: user.role,
        tokenVersion: user.tokenVersion ?? 0,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d",
      }
    );

    return res.status(200).json({
      message: "Login successful",
      token,
      requiresTwoFactor: false,

      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};
// ==============================
// VERIFY TWO-FACTOR CODE
// ==============================

const verifyTwoFactorCode = async (req, res) => {
  try {
    const { userId, code } = req.body;

    if (!userId || !code) {
      return res.status(400).json({
        message:
          "User ID and security code are required.",
      });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    if (!user.twoFactorEnabled) {
      return res.status(400).json({
        message:
          "Two-factor authentication is not enabled.",
      });
    }

    if (
      !user.twoFactorCode ||
      !user.twoFactorExpires
    ) {
      return res.status(400).json({
        message:
          "No active security code found. Please log in again.",
      });
    }

    if (
      user.twoFactorExpires.getTime() <
      Date.now()
    ) {
      user.twoFactorCode = null;
      user.twoFactorExpires = null;

      await user.save();

      return res.status(400).json({
        message:
          "Security code has expired. Please log in again.",
      });
    }

    if (user.twoFactorCode !== String(code)) {
      return res.status(400).json({
        message: "Invalid security code.",
      });
    }

    // Kodi është përdorur, pastroje
    user.twoFactorCode = null;
    user.twoFactorExpires = null;

    await user.save();

    // Vetëm tash krijo JWT
    const token = jwt.sign(
      {
        id: user._id,
        role: user.role,
        tokenVersion: user.tokenVersion ?? 0,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d",
      }
    );


    return res.status(200).json({
      message: "Login successful",
      token,

      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error(
      "Verify 2FA error:",
      error
    );

    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// ==============================
// ENABLE / DISABLE 2FA
// ==============================

const updateTwoFactorSettings = async (
  req,
  res
) => {
  try {
    const { enabled } = req.body;

    if (typeof enabled !== "boolean") {
      return res.status(400).json({
        message:
          "The enabled value must be true or false.",
      });
    }

    const user = await User.findById(
      req.user._id
    );

    if (!user) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    if (
      enabled &&
      user.role !== "admin" &&
      !user.isEmailVerified
    ) {
      return res.status(400).json({
        message:
          "Please verify your email before enabling two-factor authentication.",
      });
    }

    user.twoFactorEnabled = enabled;

    // Pastro kodet e vjetra sa herë
    // ndryshohet statusi i 2FA
    user.twoFactorCode = null;
    user.twoFactorExpires = null;

    await user.save();

    return res.status(200).json({
      message: enabled
        ? "Two-factor authentication enabled successfully."
        : "Two-factor authentication disabled successfully.",

      twoFactorEnabled:
        user.twoFactorEnabled,
    });
  } catch (error) {
    console.error(
      "Update 2FA settings error:",
      error
    );

    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

    const changePassword = async (req, res) => {
    try {
      const {
        currentPassword,
        newPassword,
      } = req.body;

      if (!currentPassword || !newPassword) {
        return res.status(400).json({
          message:
            "Current password and new password are required",
        });
      }

      if (newPassword.length < 6) {
        return res.status(400).json({
          message:
            "New password must be at least 6 characters",
        });
      }

      const user = await User.findById(
        req.user._id
      );

      if (!user) {
        return res.status(404).json({
          message: "User not found",
        });
      }

      const passwordMatch =
        await bcrypt.compare(
          currentPassword,
          user.password
        );

      if (!passwordMatch) {
        return res.status(400).json({
          message:
            "Current password is incorrect",
        });
      }

      const samePassword =
        await bcrypt.compare(
          newPassword,
          user.password
        );

      if (samePassword) {
        return res.status(400).json({
          message:
            "New password must be different from your current password",
        });
      }

      user.password = await bcrypt.hash(
        newPassword,
        10
      );

      user.tokenVersion =
        (user.tokenVersion ?? 0) + 1;

      await user.save();

      return res.status(200).json({
        message:
          "Password changed successfully",
      });
    } catch (error) {
      console.error(
        "Change password error:",
        error
      );

      return res.status(500).json({
        message: "Server error",
        error: error.message,
      });
    }
  };

  // ==============================
// GET USER PROFILE
// ==============================

const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(
      req.user._id
    ).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    return res.status(200).json({
      user,
    });
  } catch (error) {
    console.error(
      "Get user profile error:",
      error
    );

    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};


// ==============================
// UPDATE USER PROFILE
// ==============================

const updateUserProfile = async (req, res) => {
  try {
    const {
      name,
      phone,
      dateOfBirth,
      location,
    } = req.body;

    const user = await User.findById(
      req.user._id
    );

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    if (name !== undefined) {
      user.name = name.trim();
    }

    if (phone !== undefined) {
      user.phone = phone.trim();
    }

    if (dateOfBirth !== undefined) {
      user.dateOfBirth =
        dateOfBirth || null;
    }

    if (location !== undefined) {
      user.location = location.trim();
    }

    // ==============================
    // PROFILE IMAGE
    // ==============================

    if (req.file) {
      user.profileImage =
        req.file.path.replaceAll("\\", "/");
    }

    await user.save();

    return res.status(200).json({
      message:
        "Profile updated successfully",

      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        dateOfBirth: user.dateOfBirth,
        location: user.location,
        profileImage: user.profileImage,
      },
    });
  } catch (error) {
    console.error(
      "Update user profile error:",
      error
    );

    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};
// ==============================
// FORGOT PASSWORD
// ==============================

const forgotPassword = async (req, res) => {
  const successMessage =
    "If an account exists with this email, a password reset link will be sent.";

  try {
    const email =
      typeof req.body?.email === "string"
        ? req.body.email.trim().toLowerCase()
        : "";

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({
        message: "Please enter a valid email address.",
      });
    }

    const user = await User.findOne({ email });

    // Mos zbulo nëse email-i ekziston.
    if (!user) {
      return res.status(200).json({
        message: successMessage,
      });
    }

    const resetToken = crypto
      .randomBytes(32)
      .toString("hex");

    const hashedToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    user.resetPasswordToken = hashedToken;

    user.resetPasswordExpires = new Date(
      Date.now() + 15 * 60 * 1000
    );

    await user.save();

    try {
      await sendPasswordResetEmail({
        email: user.email,
        name: user.name,
        resetToken,
      });
    } catch (emailError) {
      console.error(
        "Password reset email error:",
        emailError
      );

      // Pastro token-in nëse email-i dështon.
      await User.updateOne(
        {
          _id: user._id,
          resetPasswordToken: hashedToken,
        },
        {
          $set: {
            resetPasswordToken: null,
            resetPasswordExpires: null,
          },
        }
      );
    }

    return res.status(200).json({
      message: successMessage,
    });
  } catch (error) {
    console.error("Forgot password error:", error);

    return res.status(500).json({
      message: "Unable to process your request.",
    });
  }
};

// ==============================
// RESET PASSWORD
// ==============================

const resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body;

    // VALIDATION
    if (
      typeof token !== "string" ||
      !/^[a-f0-9]{64}$/i.test(token) ||
      typeof newPassword !== "string"
    ) {
      return res.status(400).json({
        message: "Invalid reset request.",
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        message:
          "Password must contain at least 8 characters.",
      });
    }

    // HASH RESET TOKEN
    const hashedToken = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    // FIND USER WITH VALID TOKEN
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: {
        $gt: new Date(),
      },
    });

    if (!user) {
      return res.status(400).json({
        message:
          "Password reset link is invalid or has expired.",
      });
    }

    // PREVENT REUSING THE SAME PASSWORD
    const samePassword = await bcrypt.compare(
      newPassword,
      user.password
    );

    if (samePassword) {
      return res.status(400).json({
        message:
          "New password must be different from your current password.",
      });
    }

    // HASH NEW PASSWORD
    const hashedPassword = await bcrypt.hash(
      newPassword,
      10
    );

    // UPDATE PASSWORD AND INVALIDATE RESET TOKEN
    const result = await User.updateOne(
      {
        _id: user._id,
        resetPasswordToken: hashedToken,
        resetPasswordExpires: {
          $gt: new Date(),
        },
      },
      {
        $set: {
          password: hashedPassword,
          resetPasswordToken: null,
          resetPasswordExpires: null,
          twoFactorCode: null,
          twoFactorExpires: null,
        },
        $inc: {
          tokenVersion: 1,
        },
      }
    );

    if (result.modifiedCount !== 1) {
      return res.status(400).json({
        message:
          "Password reset link is invalid or has expired.",
      });
    }

    return res.status(200).json({
      message:
        "Password reset successfully. You can now log in.",
    });
  } catch (error) {
    console.error("Reset password error:", error);

    return res.status(500).json({
      message:
        "Unable to reset password. Please try again.",
    });
  }
};


module.exports = {
  registerUser,
  verifyEmail,
  loginUser,
  verifyTwoFactorCode,
  updateTwoFactorSettings,
  changePassword,
  getUserProfile,
  updateUserProfile,
  forgotPassword,
  resetPassword,
};