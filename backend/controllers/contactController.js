const mongoose = require("mongoose");
const ContactMessage = require("../models/ContactMessage");
const {
  sendContactReplyEmail,
} = require("../services/emailService");

// =========================
// GET ALL CONTACT MESSAGES
// =========================

const getContactMessages = async (req, res) => {
  try {
    const messages = await ContactMessage.find()
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      messages,
    });
  } catch (error) {
    console.error("Get contact messages error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to load contact messages.",
    });
  }
};

// =========================
// UPDATE MESSAGE STATUS
// =========================

const updateContactStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      "unread",
      "read",
      "resolved",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid message status.",
      });
    }

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid message ID.",
      });
    }

    const message = await ContactMessage.findByIdAndUpdate(
      req.params.id,
      { status },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!message) {
      return res.status(404).json({
        success: false,
        message: "Contact message not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Message status updated successfully.",
      contactMessage: message,
    });
  } catch (error) {
    console.error("Update contact status error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update message status.",
    });
  }
};

// =========================
// DELETE CONTACT MESSAGE
// =========================

const deleteContactMessage = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid message ID.",
      });
    }

    const message = await ContactMessage.findByIdAndDelete(
      req.params.id
    );

    if (!message) {
      return res.status(404).json({
        success: false,
        message: "Contact message not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Contact message deleted successfully.",
    });
  } catch (error) {
    console.error("Delete contact message error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete contact message.",
    });
  }
};
// =========================
// REPLY TO CONTACT MESSAGE
// =========================

const replyToContactMessage = async (req, res) => {
  try {
    const { id } = req.params;
    const { reply } = req.body;

    // Validate message ID
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid message ID.",
      });
    }

    // Validate reply
    if (
      typeof reply !== "string" ||
      reply.trim().length < 2 ||
      reply.trim().length > 2000
    ) {
      return res.status(400).json({
        success: false,
        message: "Reply must contain 2 to 2000 characters.",
      });
    }

    // Find original contact message
    const contactMessage = await ContactMessage.findById(id);

    if (!contactMessage) {
      return res.status(404).json({
        success: false,
        message: "Contact message not found.",
      });
    }

    // Send email to the original sender
    await sendContactReplyEmail({
      email: contactMessage.email,
      name: contactMessage.name,
      subject: contactMessage.subject,
      reply: reply.trim(),
    });

    // Save reply history after successful email submission
    contactMessage.replies.push({
      message: reply.trim(),
      sentAt: new Date(),
      sentBy: req.user?._id,
    });

    contactMessage.status = "read";

    await contactMessage.save();

    return res.status(200).json({
      success: true,
      message: "Reply sent successfully.",
      contactMessage,
    });
  } catch (error) {
    console.error("Contact reply error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to send reply. Please try again.",
    });
  }
};

module.exports = {
  getContactMessages,
  updateContactStatus,
  deleteContactMessage,
  replyToContactMessage,
};