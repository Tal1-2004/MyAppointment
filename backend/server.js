const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");
const { rateLimit } = require("express-rate-limit");
const dns = require("node:dns");
const adminRoutes = require("./routes/adminRoutes");

dns.setServers(["1.1.1.1", "8.8.8.8"]);

dotenv.config();

const authRoutes = require("./routes/authRoutes");
const appointmentRoutes = require("./routes/appointmentRoutes");
const doctorRoutes = require("./routes/doctorRoutes");
const notificationRoutes =
  require("./routes/notificationRoutes");
const reviewRoutes = require("./routes/reviewRoutes");  
const serviceRoutes = require("./routes/serviceRoutes");
const messageRoutes =
  require("./routes/messageRoutes");
const aiRoutes =
  require("./routes/aiRoutes");
const contactRoutes = require("./routes/contactRoutes");

const app = express();
// ==============================
// PASSWORD RESET RATE LIMITING
// ==============================

// FORGOT PASSWORD LIMITER
const forgotPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    message:
      "Too many password reset requests. Please try again in 15 minutes.",
  },
});

// RESET PASSWORD LIMITER
const resetPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    message:
      "Too many reset attempts. Please try again in 15 minutes.",
  },
});

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static("uploads"));

app.use(
  "/api/auth/forgot-password",
  forgotPasswordLimiter
);

app.use(
  "/api/auth/reset-password",
  resetPasswordLimiter
);
app.use("/api/auth", authRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/doctors", doctorRoutes);
app.use("/api/admin", adminRoutes);
app.use(
  "/api/notifications",
  notificationRoutes
);
app.use("/api/services", serviceRoutes);
app.use("/api/contact", contactRoutes);

app.get("/", (req, res) => {
  res.send("API Working");
});
app.use("/api/reviews", reviewRoutes);
app.use(
  "/api/messages",
  messageRoutes
);
app.use(
  "/api/ai",
  aiRoutes
);

const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("MongoDB connection error:", error.message);
  });
  console.log("EMAIL_USER loaded:", !!process.env.EMAIL_USER);
console.log("EMAIL_PASS loaded:", !!process.env.EMAIL_PASS);