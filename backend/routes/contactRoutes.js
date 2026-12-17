const express = require("express");
const router = express.Router();

const ContactMessage = require("../models/ContactMessage");

// =========================
// SEND CONTACT MESSAGE
// POST /api/contact
// =========================

router.post("/", async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    // Validate name
    if (!name || typeof name !== "string" || name.trim().length < 2) {
      return res.status(400).json({
        message: "Please enter a valid name.",
      });
    }

    // Validate email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (
      typeof email !== "string" ||
      !emailRegex.test(email.trim())
    ) {
      return res.status(400).json({
        message: "Please enter a valid email address.",
      });
    }

    // Validate subject
    const allowedSubjects = [
      "Appointment Support",
      "Account Support",
      "Doctor Registration",
      "Feedback",
      "Other",
    ];

    if (!allowedSubjects.includes(subject)) {
      return res.status(400).json({
        message: "Please select a valid subject.",
      });
    }

    // Validate message
    if (
      typeof message !== "string" ||
      message.trim().length < 10 ||
      message.trim().length > 2000
    ) {
      return res.status(400).json({
        message: "Message must contain 10 to 2000 characters.",
      });
    }

    // Save to MongoDB
    await ContactMessage.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      subject,
      message: message.trim(),
    });

    return res.status(201).json({
      success: true,
      message: "Your message has been sent successfully!",
    });
  } catch (error) {
    console.error("Contact message error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to send your message. Please try again.",
    });
  }
});

module.exports = router;