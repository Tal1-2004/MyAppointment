const Conversation = require(
  "../models/Conversation"
);

const Message = require(
  "../models/Message"
);

const Appointment = require(
  "../models/Appointment"
);

const Doctor = require(
  "../models/Doctor"
);

// ==============================
// GET DOCTOR PROFILE FOR USER
// ==============================

const getLoggedInDoctor = async (
  userId
) => {
  return Doctor.findOne({
    user: userId,
  });
};

// ==============================
// CHECK CONVERSATION ACCESS
// ==============================

const checkConversationAccess = async (
  conversationId,
  user
) => {
  const conversation =
    await Conversation.findById(
      conversationId
    );

  if (!conversation) {
    return {
      error: "Conversation not found",
      status: 404,
    };
  }

  if (user.role === "patient") {
    const isPatient =
      conversation.patient.toString() ===
      user._id.toString();

    if (!isPatient) {
      return {
        error:
          "You cannot access this conversation",
        status: 403,
      };
    }

    return {
      conversation,
      senderRole: "patient",
    };
  }

  if (user.role === "doctor") {
    const doctor =
      await getLoggedInDoctor(user._id);

    if (!doctor) {
      return {
        error: "Doctor profile not found",
        status: 404,
      };
    }

    const isDoctor =
      conversation.doctor.toString() ===
      doctor._id.toString();

    if (!isDoctor) {
      return {
        error:
          "You cannot access this conversation",
        status: 403,
      };
    }

    return {
      conversation,
      doctor,
      senderRole: "doctor",
    };
  }

  return {
    error:
      "Only patients and doctors can access messages",
    status: 403,
  };
};

// ==============================
// OPEN OR CREATE CONVERSATION
// ==============================

const openConversation = async (
  req,
  res
) => {
  try {
    const { appointmentId } = req.body;

    if (!appointmentId) {
      return res.status(400).json({
        message:
          "Appointment ID is required",
      });
    }

    if (
      !["patient", "doctor"].includes(
        req.user.role
      )
    ) {
      return res.status(403).json({
        message:
          "Only patients and doctors can start conversations",
      });
    }

    const appointment =
      await Appointment.findById(
        appointmentId
      )
        .populate(
          "patient",
          "name email role"
        )
        .populate({
          path: "doctor",
          populate: {
            path: "user",
            select: "name email role",
          },
        });

    if (!appointment) {
      return res.status(404).json({
        message: "Appointment not found",
      });
    }

    const patientId =
      appointment.patient?._id;

    const doctorProfile =
      appointment.doctor;

    const doctorUserId =
      doctorProfile?.user?._id;

    if (
      !patientId ||
      !doctorProfile?._id ||
      !doctorUserId
    ) {
      return res.status(400).json({
        message:
          "Appointment participants could not be determined",
      });
    }

    const loggedInUserId =
      req.user._id.toString();

    const isPatient =
      patientId.toString() ===
      loggedInUserId;

    const isDoctor =
      doctorUserId.toString() ===
      loggedInUserId;

    if (!isPatient && !isDoctor) {
      return res.status(403).json({
        message:
          "You cannot access messaging for this appointment",
      });
    }

    if (
      appointment.status === "cancelled"
    ) {
      return res.status(400).json({
        message:
          "Messaging is not available for cancelled appointments",
      });
    }

    let conversation =
      await Conversation.findOne({
        appointment: appointment._id,
      });

    if (!conversation) {
      conversation =
        await Conversation.create({
          patient: patientId,
          doctor: doctorProfile._id,
          appointment:
            appointment._id,
        });
    }

    conversation =
      await Conversation.findById(
        conversation._id
      )
        .populate(
          "patient",
          "name email profileImage"
        )
        .populate({
          path: "doctor",
          select:
            "user specialty specialties profileImage",
          populate: {
            path: "user",
            select: "name email",
          },
        })
        .populate(
          "appointment",
          "date time status specialty doctorName"
        );

    return res.status(200).json({
      message:
        "Conversation opened successfully",
      conversation,
    });
  } catch (error) {
    console.error(
      "Open conversation error:",
      error
    );

    if (error.code === 11000) {
      const existingConversation =
        await Conversation.findOne({
          appointment:
            req.body.appointmentId,
        })
          .populate(
            "patient",
            "name email profileImage"
          )
          .populate({
            path: "doctor",
            select:
              "user specialty specialties profileImage",
            populate: {
              path: "user",
              select: "name email",
            },
          })
          .populate(
            "appointment",
            "date time status specialty doctorName"
          );

      if (existingConversation) {
        return res.status(200).json({
          message:
            "Conversation opened successfully",
          conversation:
            existingConversation,
        });
      }
    }

    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// ==============================
// GET MY CONVERSATIONS
// ==============================

const getMyConversations = async (
  req,
  res
) => {
  try {
    let conversationFilter;

    if (req.user.role === "patient") {
      conversationFilter = {
        patient: req.user._id,
      };
    } else if (
      req.user.role === "doctor"
    ) {
      const doctor =
        await getLoggedInDoctor(
          req.user._id
        );

      if (!doctor) {
        return res.status(404).json({
          message:
            "Doctor profile not found",
        });
      }

      conversationFilter = {
        doctor: doctor._id,
      };
    } else {
      return res.status(403).json({
        message:
          "Only patients and doctors can access messages",
      });
    }

    const conversations =
      await Conversation.find(
        conversationFilter
      )
        .populate(
          "patient",
          "name email profileImage"
        )
        .populate({
          path: "doctor",
          select:
            "user specialty specialties profileImage",
          populate: {
            path: "user",
            select:
              "name email",
          },
        })
        .populate(
          "appointment",
          "date time status specialty doctorName"
        )
        .sort({
          lastMessageAt: -1,
          updatedAt: -1,
        })
        .lean();

    const conversationsWithUnread =
      await Promise.all(
        conversations.map(
          async (conversation) => {
            const unreadCount =
              await Message.countDocuments(
                {
                  conversation:
                    conversation._id,

                  sender: {
                    $ne: req.user._id,
                  },

                  isRead: false,
                }
              );

            return {
              ...conversation,
              unreadCount,
            };
          }
        )
      );

    return res.status(200).json({
      conversations:
        conversationsWithUnread,
    });
  } catch (error) {
    console.error(
      "Get conversations error:",
      error
    );

    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// ==============================
// GET CONVERSATION MESSAGES
// ==============================

const getConversationMessages =
  async (req, res) => {
    try {
      const { conversationId } =
        req.params;

      const access =
        await checkConversationAccess(
          conversationId,
          req.user
        );

      if (access.error) {
        return res
          .status(access.status)
          .json({
            message: access.error,
          });
      }

      const messages =
        await Message.find({
          conversation:
            access.conversation._id,
        })
          .populate(
            "sender",
            "name role profileImage"
          )
          .sort({
            createdAt: 1,
          });

      return res.status(200).json({
        conversation:
          access.conversation,
        messages,
      });
    } catch (error) {
      console.error(
        "Get messages error:",
        error
      );

      return res.status(500).json({
        message: "Server error",
        error: error.message,
      });
    }
  };

// ==============================
// SEND MESSAGE
// ==============================

const sendMessage = async (
  req,
  res
) => {
  try {
    const { conversationId } =
      req.params;

    const { text } = req.body;

    if (
      !text ||
      !text.trim()
    ) {
      return res.status(400).json({
        message:
          "Message text is required",
      });
    }

    if (text.trim().length > 2000) {
      return res.status(400).json({
        message:
          "Message cannot exceed 2000 characters",
      });
    }

    const access =
      await checkConversationAccess(
        conversationId,
        req.user
      );

    if (access.error) {
      return res
        .status(access.status)
        .json({
          message: access.error,
        });
    }

    const appointment =
      await Appointment.findById(
        access.conversation.appointment
      );

    if (!appointment) {
      return res.status(404).json({
        message: "Appointment not found",
      });
    }

    if (
      appointment.status === "cancelled"
    ) {
      return res.status(400).json({
        message:
          "Messages cannot be sent for a cancelled appointment",
      });
    }

    const message =
      await Message.create({
        conversation:
          access.conversation._id,

        sender: req.user._id,

        senderRole:
          access.senderRole,

        text: text.trim(),
      });

    access.conversation.lastMessage =
      message.text;

    access.conversation.lastMessageAt =
      message.createdAt;

    await access.conversation.save();

    await message.populate(
      "sender",
      "name role profileImage"
    );

    return res.status(201).json({
      message:
        "Message sent successfully",
      chatMessage: message,
    });
  } catch (error) {
    console.error(
      "Send message error:",
      error
    );

    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// ==============================
// MARK MESSAGES AS READ
// ==============================

const markMessagesAsRead = async (
  req,
  res
) => {
  try {
    const { conversationId } =
      req.params;

    const access =
      await checkConversationAccess(
        conversationId,
        req.user
      );

    if (access.error) {
      return res
        .status(access.status)
        .json({
          message: access.error,
        });
    }

    const result =
      await Message.updateMany(
        {
          conversation:
            access.conversation._id,

          sender: {
            $ne: req.user._id,
          },

          isRead: false,
        },
        {
          $set: {
            isRead: true,
            readAt: new Date(),
          },
        }
      );

    return res.status(200).json({
      message:
        "Messages marked as read",
      updatedCount:
        result.modifiedCount,
    });
  } catch (error) {
    console.error(
      "Mark messages as read error:",
      error
    );

    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

module.exports = {
  openConversation,
  getMyConversations,
  getConversationMessages,
  sendMessage,
  markMessagesAsRead,
};