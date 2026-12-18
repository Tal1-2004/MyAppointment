import {
  useEffect,
  useRef,
  useState,
} from "react";

import "./Messages.css";

function Messages() {
  const user = JSON.parse(
    localStorage.getItem("user") ||
      sessionStorage.getItem("user") ||
      "null"
  );

  const token =
    localStorage.getItem("token") ||
    sessionStorage.getItem("token");

  const [conversations, setConversations] =
    useState([]);

  const [
    selectedConversation,
    setSelectedConversation,
  ] = useState(null);

  const [messages, setMessages] =
    useState([]);

  const [newMessage, setNewMessage] =
    useState("");

  const [loading, setLoading] =
    useState(true);

  const [messagesLoading, setMessagesLoading] =
    useState(false);

  const [sending, setSending] =
    useState(false);

  const [message, setMessage] =
    useState("");

  const messagesEndRef = useRef(null);

  // =========================
  // AUTH CHECK
  // =========================

  useEffect(() => {
    if (!user || !token) {
      window.location.href =
        user?.role === "doctor"
          ? "/doctor-login"
          : "/login";

      return;
    }

    if (
      user.role !== "patient" &&
      user.role !== "doctor"
    ) {
      window.location.href = "/";
    }
  }, [user?.role, token]);

  // =========================
  // FORMAT DATE
  // =========================

  const formatAppointmentDate = (
    dateValue
  ) => {
    if (!dateValue) {
      return "";
    }

    return new Date(
      dateValue
    ).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // =========================
  // FORMAT MESSAGE TIME
  // =========================

  const formatMessageTime = (
    dateValue
  ) => {
    if (!dateValue) {
      return "";
    }

    return new Date(
      dateValue
    ).toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // =========================
  // GET OTHER PERSON
  // =========================

  const getConversationPerson = (
    conversation
  ) => {
    if (user?.role === "doctor") {
      return {
        name:
          conversation.patient?.name ||
          "Patient",

        email:
          conversation.patient?.email ||
          "",

        image:
          conversation.patient
            ?.profileImage || "",
      };
    }

    return {
      name:
        conversation.doctor?.user?.name ||
        conversation.appointment
          ?.doctorName ||
        "Doctor",

      email:
        conversation.doctor?.user
          ?.email || "",

      image:
        conversation.doctor
          ?.profileImage || "",
    };
  };

  // =========================
  // PROFILE IMAGE URL
  // =========================

  const getProfileImageUrl = (
    imagePath
  ) => {
    if (!imagePath) {
      return "";
    }

    if (
      imagePath.startsWith("http")
    ) {
      return imagePath;
    }

    const cleanPath = imagePath
      .replaceAll("\\", "/")
      .replace(/^\/+/, "");

    return `http://localhost:5000/${cleanPath}`;
  };

  // =========================
  // LOAD CONVERSATIONS
  // =========================

  const fetchConversations =
    async () => {
      try {
        setMessage("");

        const response = await fetch(
          "http://localhost:5000/api/messages/conversations",
          {
            headers: {
              Authorization:
                `Bearer ${token}`,
            },
          }
        );

        const data =
          await response.json();

        if (!response.ok) {
          setMessage(
            data.message ||
              "Could not load conversations."
          );

          return [];
        }

        const loadedConversations =
          data.conversations || [];

        setConversations(
          loadedConversations
        );

        return loadedConversations;
      } catch (error) {
        console.error(
          "Load conversations error:",
          error
        );

        setMessage(
          "Cannot connect to the server."
        );

        return [];
      }
    };

  // =========================
  // INITIAL LOAD
  // =========================

  useEffect(() => {
    const loadPage = async () => {
      if (
        !user ||
        !token ||
        !["patient", "doctor"].includes(
          user.role
        )
      ) {
        return;
      }

      try {
        setLoading(true);

        const loadedConversations =
          await fetchConversations();

        if (
          loadedConversations.length > 0
        ) {
          setSelectedConversation(
            loadedConversations[0]
          );
        }
      } finally {
        setLoading(false);
      }
    };

    loadPage();
  }, [user?.id, user?.role, token]);

  // =========================
// AUTO REFRESH CONVERSATIONS
// =========================

useEffect(() => {
  if (!token) return;

  let active = true;
  let requestRunning = false;

  const refreshConversations = async () => {
    if (requestRunning || document.hidden) return;

    requestRunning = true;

    try {
      const response = await fetch(
        "http://localhost:5000/api/messages/conversations",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) return;

      const data = await response.json();

      if (active) {
        setConversations(data.conversations || []);
      }
    } catch (error) {
      console.error(
        "Refresh conversations error:",
        error
      );
    } finally {
      requestRunning = false;
    }
  };

  const interval = setInterval(
    refreshConversations,
    5000
  );

  return () => {
    active = false;
    clearInterval(interval);
  };
}, [token]);

// =========================
// LOAD MESSAGES - AUTO REFRESH
// =========================

useEffect(() => {
  const conversationId = selectedConversation?._id;

  if (!conversationId || !token) {
    setMessages([]);
    return;
  }

  let active = true;
  let requestRunning = false;

  const loadMessages = async (initialLoad = false) => {
    if (requestRunning) return;

    requestRunning = true;

    try {
      if (initialLoad) {
        setMessagesLoading(true);
      }

      const response = await fetch(
        `http://localhost:5000/api/messages/conversations/${conversationId}/messages`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        if (initialLoad && active) {
          setMessage("Could not load messages.");
        }
        return;
      }

      const data = await response.json();

      if (!active) return;

      setMessages(data.messages || []);

      const hasUnreadMessages = (data.messages || []).some(
        (chatMessage) => {
          const senderId =
            chatMessage.sender?._id ||
            chatMessage.sender;

          const myId = user?.id || user?._id;

          return (
            String(senderId) !== String(myId) &&
            !chatMessage.isRead
          );
        }
      );

      if (hasUnreadMessages) {
        const readResponse = await fetch(
          `http://localhost:5000/api/messages/conversations/${conversationId}/read`,
          {
            method: "PATCH",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (readResponse.ok && active) {
          setConversations((current) =>
            current.map((conversation) =>
              conversation._id === conversationId
                ? { ...conversation, unreadCount: 0 }
                : conversation
            )
          );
        }
      }
    } catch (error) {
      console.error("Load messages error:", error);

      if (initialLoad && active) {
        setMessage("Cannot connect to the server.");
      }
    } finally {
      requestRunning = false;

      if (active && initialLoad) {
        setMessagesLoading(false);
      }
    }
  };

  loadMessages(true);

  const interval = setInterval(() => {
    if (!document.hidden) {
      loadMessages();
    }
  }, 3000);

  return () => {
    active = false;
    clearInterval(interval);
  };
}, [selectedConversation?._id, token]);

  

  // =========================
  // SCROLL TO LAST MESSAGE
  // =========================

  useEffect(() => {
    messagesEndRef.current
      ?.scrollIntoView({
        behavior: "smooth",
      });
  }, [messages]);

  // =========================
  // SELECT CONVERSATION
  // =========================

  const handleSelectConversation = (
    conversation
  ) => {
    setSelectedConversation(
      conversation
    );

    setNewMessage("");
    setMessage("");
  };

  // =========================
  // SEND MESSAGE
  // =========================

  const handleSendMessage =
    async (event) => {
      event.preventDefault();

      if (
        !selectedConversation?._id ||
        !newMessage.trim()
      ) {
        return;
      }

      if (
        newMessage.trim().length >
        2000
      ) {
        setMessage(
          "Message cannot exceed 2000 characters."
        );

        return;
      }

      try {
        setSending(true);
        setMessage("");

        const response = await fetch(
          `http://localhost:5000/api/messages/conversations/${selectedConversation._id}/messages`,
          {
            method: "POST",

            headers: {
              "Content-Type":
                "application/json",

              Authorization:
                `Bearer ${token}`,
            },

            body: JSON.stringify({
              text: newMessage.trim(),
            }),
          }
        );

        const data =
          await response.json();

        if (!response.ok) {
          setMessage(
            data.message ||
              "Could not send message."
          );

          return;
        }

        const sentMessage =
          data.chatMessage;

        setMessages((current) => [
          ...current,
          sentMessage,
        ]);

        setNewMessage("");

        setConversations(
          (current) =>
            current.map(
              (conversation) =>
                conversation._id ===
                selectedConversation._id
                  ? {
                      ...conversation,

                      lastMessage:
                        sentMessage.text,

                      lastMessageAt:
                        sentMessage.createdAt,
                    }
                  : conversation
            )
        );

        setSelectedConversation(
          (current) =>
            current
              ? {
                  ...current,

                  lastMessage:
                    sentMessage.text,

                  lastMessageAt:
                    sentMessage.createdAt,
                }
              : current
        );
      } catch (error) {
        console.error(
          "Send message error:",
          error
        );

        setMessage(
          "Cannot connect to the server."
        );
      } finally {
        setSending(false);
      }
    };

  // =========================
  // ENTER TO SEND
  // =========================

  const handleKeyDown = (
    event
  ) => {
    if (
      event.key === "Enter" &&
      !event.shiftKey
    ) {
      event.preventDefault();

      if (
        !sending &&
        newMessage.trim()
      ) {
        handleSendMessage(event);
      }
    }
  };

  // =========================
  // BACK BUTTON
  // =========================

  const handleBack = () => {
    if (user?.role === "doctor") {
      window.location.href =
        "/doctor-dashboard";
    } else {
      window.location.href =
        "/patient-dashboard";
    }
  };

  // =========================
  // LOADING
  // =========================

  if (loading) {
    return (
      <main className="messages-page">
        <div className="messages-state">
          <h2>
            Loading messages...
          </h2>

          <p>
            Please wait while your
            conversations are loaded.
          </p>
        </div>
      </main>
    );
  }

  // =========================
  // JSX
  // =========================

  const activePerson =
    selectedConversation
      ? getConversationPerson(
          selectedConversation
        )
      : null;

  return (
    <main className="messages-page">
      <div className="messages-container">

        {/* PAGE HEADER */}

        <div className="messages-page-header">
          <div>
            <p>
              {user?.role === "doctor"
                ? "Patient Communication"
                : "Doctor Communication"}
            </p>

            <h1>Messages</h1>

            <span>
              {user?.role === "doctor"
                ? "Communicate with patients connected to your appointments."
                : "Communicate with doctors connected to your appointments."}
            </span>
          </div>

          <button
            type="button"
            className="messages-back-btn"
            onClick={handleBack}
          >
            ← Dashboard
          </button>
        </div>

        {/* MESSAGE / ERROR */}

        {message && (
          <div className="messages-alert">
            {message}
          </div>
        )}

        {/* NO CONVERSATIONS */}

        {conversations.length === 0 ? (
          <div className="messages-empty">
            <div>💬</div>

            <h2>
              No conversations yet
            </h2>

            <p>
              Your appointment
              conversations will appear
              here.
            </p>

            <button
              type="button"
              onClick={() => {
                window.location.href =
                  user?.role === "doctor"
                    ? "/doctor-appointments"
                    : "/my-appointments";
              }}
            >
              View Appointments
            </button>
          </div>
        ) : (
          <div className="messages-layout">

            {/* =========================
                CONVERSATION SIDEBAR
            ========================= */}

            <aside className="messages-sidebar">

              <div className="messages-sidebar-header">
                <div>
                  <h2>
                    Conversations
                  </h2>

                  <span>
                    {
                      conversations.length
                    }{" "}
                    {conversations.length ===
                    1
                      ? "conversation"
                      : "conversations"}
                  </span>
                </div>
              </div>

              <div className="messages-conversation-list">
                {conversations.map(
                  (conversation) => {
                    const person =
                      getConversationPerson(
                        conversation
                      );

                    const image =
                      getProfileImageUrl(
                        person.image
                      );

                    const appointment =
                      conversation.appointment;

                    return (
                      <button
                        type="button"
                        key={
                          conversation._id
                        }
                        className={
                          selectedConversation?._id ===
                          conversation._id
                            ? "conversation-item active"
                            : "conversation-item"
                        }
                        onClick={() =>
                          handleSelectConversation(
                            conversation
                          )
                        }
                      >
                        <div className="conversation-avatar">
                          {image ? (
                            <img
                              src={image}
                              alt=""
                            />
                          ) : (
                            <span>
                              {person.name
                                .charAt(0)
                                .toUpperCase()}
                            </span>
                          )}
                        </div>

                        <div className="conversation-content">
                          <div className="conversation-top">
                            <strong>
                              {
                                person.name
                              }
                            </strong>

                            {conversation.unreadCount >
                              0 && (
                              <span className="conversation-unread">
                                {
                                  conversation.unreadCount
                                }
                              </span>
                            )}
                          </div>

                          {appointment && (
                            <small className="conversation-appointment">
                              {formatAppointmentDate(
                                appointment.date
                              )}

                              {appointment.time
                                ? ` • ${appointment.time}`
                                : ""}
                            </small>
                          )}

                          <p>
                            {conversation.lastMessage ||
                              "Open conversation"}
                          </p>
                        </div>
                      </button>
                    );
                  }
                )}
              </div>
            </aside>

            {/* =========================
                CHAT
            ========================= */}

            <section className="messages-chat">

              {selectedConversation &&
              activePerson ? (
                <>
                  {/* CHAT HEADER */}

                  <div className="messages-chat-header">
                    <div className="chat-person">
                      <div className="chat-person-avatar">
                        {getProfileImageUrl(
                          activePerson.image
                        ) ? (
                          <img
                            src={getProfileImageUrl(
                              activePerson.image
                            )}
                            alt=""
                          />
                        ) : (
                          <span>
                            {activePerson.name
                              .charAt(0)
                              .toUpperCase()}
                          </span>
                        )}
                      </div>

                      <div>
                        <strong>
                          {
                            activePerson.name
                          }
                        </strong>

                        <span>
                          {user?.role ===
                          "doctor"
                            ? "Patient"
                            : "Doctor"}
                        </span>
                      </div>
                    </div>

                    {selectedConversation.appointment && (
                      <div className="chat-appointment-info">
                        <span>
                          Appointment
                        </span>

                        <strong>
                          {formatAppointmentDate(
                            selectedConversation
                              .appointment
                              .date
                          )}

                          {selectedConversation
                            .appointment
                            .time
                            ? ` • ${selectedConversation.appointment.time}`
                            : ""}
                        </strong>

                        <small>
                          {
                            selectedConversation
                              .appointment
                              .status
                          }
                        </small>
                      </div>
                    )}
                  </div>

                  {/* MESSAGES */}

                  <div className="messages-chat-body">

                    {messagesLoading ? (
                      <div className="chat-loading">
                        Loading
                        conversation...
                      </div>
                    ) : messages.length ===
                      0 ? (
                      <div className="chat-no-messages">
                        <div>💬</div>

                        <h3>
                          Start the
                          conversation
                        </h3>

                        <p>
                          Send the first
                          message about this
                          appointment.
                        </p>
                      </div>
                    ) : (
                      messages.map(
                        (
                          chatMessage
                        ) => {
                          const isMine =
                            chatMessage.sender
                              ?._id ===
                              user?.id ||
                            chatMessage.sender
                              ?._id ===
                              user?._id;

                          return (
                            <div
                              key={
                                chatMessage._id
                              }
                              className={
                                isMine
                                  ? "chat-message-row mine"
                                  : "chat-message-row"
                              }
                            >
                              <div className="chat-message-bubble">
                                <p>
                                  {
                                    chatMessage.text
                                  }
                                </p>

                                <span>
                                  {formatMessageTime(
                                    chatMessage.createdAt
                                  )}
                                </span>
                              </div>
                            </div>
                          );
                        }
                      )
                    )}

                    <div
                      ref={
                        messagesEndRef
                      }
                    />
                  </div>

                  {/* SEND MESSAGE */}

                  <form
                    className="messages-compose"
                    onSubmit={
                      handleSendMessage
                    }
                  >
                    <textarea
                      value={
                        newMessage
                      }
                      onChange={(
                        event
                      ) =>
                        setNewMessage(
                          event.target
                            .value
                        )
                      }
                      onKeyDown={
                        handleKeyDown
                      }
                      placeholder="Write a message..."
                      maxLength="2000"
                      rows="1"
                      disabled={
                        sending ||
                        selectedConversation
                          .appointment
                          ?.status ===
                          "cancelled"
                      }
                    />

                    <button
                      type="submit"
                      disabled={
                        sending ||
                        !newMessage.trim() ||
                        selectedConversation
                          .appointment
                          ?.status ===
                          "cancelled"
                      }
                    >
                      {sending
                        ? "Sending..."
                        : "Send"}
                    </button>
                  </form>

                  {selectedConversation
                    .appointment
                    ?.status ===
                    "cancelled" && (
                    <div className="chat-closed-message">
                      This appointment
                      was cancelled.
                      Messaging is no
                      longer available.
                    </div>
                  )}
                </>
              ) : (
                <div className="chat-select-conversation">
                  <div>💬</div>

                  <h3>
                    Select a conversation
                  </h3>

                  <p>
                    Choose a conversation
                    to view its messages.
                  </p>
                </div>
              )}

            </section>
          </div>
        )}

      </div>
    </main>
  );
}

export default Messages;