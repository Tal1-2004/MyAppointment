const express = require("express");

const router = express.Router();

const {
  openConversation,
  getMyConversations,
  getConversationMessages,
  sendMessage,
  markMessagesAsRead,
} = require("../controllers/messageController");

const {
  protect,
} = require("../middleware/authMiddleware");

// Krejt message routes kërkojnë login
router.use(protect);

// Open/create conversation nga appointment
router.post(
  "/conversations",
  openConversation
);

// Conversations e user-it të kyçur
router.get(
  "/conversations",
  getMyConversations
);

// Messages brenda një conversation
router.get(
  "/conversations/:conversationId/messages",
  getConversationMessages
);

// Send message
router.post(
  "/conversations/:conversationId/messages",
  sendMessage
);

// Mark messages as read
router.patch(
  "/conversations/:conversationId/read",
  markMessagesAsRead
);

module.exports = router;