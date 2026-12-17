import { useEffect, useState } from "react";
import "./AdminContactMessages.css";

const API_URL =
  "http://localhost:5000/api/admin/contact-messages";

function AdminContactMessages({ onUnreadChange }) {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busyId, setBusyId] = useState(null);

  const [replyOpenId, setReplyOpenId] = useState(null);
  const [replyText, setReplyText] = useState("");

  const token =
    localStorage.getItem("token") ||
    sessionStorage.getItem("token");

  // =========================
  // LOAD MESSAGES
  // =========================

  const loadMessages = async () => {
    try {
      setError("");

      const response = await fetch(API_URL, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Could not load messages."
        );
      }

      const items = data.messages || [];

      setMessages(items);

      onUnreadChange?.(
        items.filter(
          (item) => item.status === "unread"
        ).length
      );
    } catch (err) {
      setError(
        err.message || "Cannot connect to server."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMessages();
  }, []);

  // =========================
  // UPDATE STATUS
  // =========================

  const updateStatus = async (id, status) => {
    try {
      setBusyId(id);
      setError("");
      setSuccess("");

      const response = await fetch(
        `${API_URL}/${id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Could not update message."
        );
      }

      await loadMessages();

      setSuccess("Message status updated successfully.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  // =========================
  // DELETE MESSAGE
  // =========================

  const deleteMessage = async (id) => {
    const confirmed = window.confirm(
      "Delete this contact message permanently?"
    );

    if (!confirmed) return;

    try {
      setBusyId(id);
      setError("");
      setSuccess("");

      const response = await fetch(
        `${API_URL}/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Could not delete message."
        );
      }

      await loadMessages();

      setSuccess("Message deleted successfully.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  // =========================
  // OPEN REPLY
  // =========================

  const openReply = (id) => {
    if (replyOpenId === id) {
      setReplyOpenId(null);
      setReplyText("");
      return;
    }

    setReplyOpenId(id);
    setReplyText("");
    setError("");
    setSuccess("");
  };

  // =========================
  // SEND REPLY
  // =========================

  const sendReply = async (id) => {
    const reply = replyText.trim();

    if (reply.length < 2 || reply.length > 2000) {
      setError(
        "Reply must contain 2 to 2000 characters."
      );
      return;
    }

    try {
      setBusyId(id);
      setError("");
      setSuccess("");

      const response = await fetch(
        `${API_URL}/${id}/reply`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ reply }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Could not send reply."
        );
      }

      setReplyOpenId(null);
      setReplyText("");

      await loadMessages();

      setSuccess(
        "Reply sent successfully to the user's email."
      );
    } catch (err) {
      setError(
        err.message || "Cannot send reply."
      );
    } finally {
      setBusyId(null);
    }
  };

  // =========================
  // DATE FORMAT
  // =========================

  const formatDate = (date) => {
    if (!date) return "Unknown date";

    return new Date(date).toLocaleString("en-GB");
  };

  // =========================
  // LOADING
  // =========================

  if (loading) {
    return (
      <section className="admin-contact">
        <p>Loading contact messages...</p>
      </section>
    );
  }

  return (
    <section className="admin-contact">

      {/* HEADER */}

      <div className="admin-contact-heading">
        <div>
          <p className="admin-contact-label">
            Contact Management
          </p>

          <h2>Contact Messages</h2>

          <p>
            Review, respond to, and manage
            messages from platform visitors.
          </p>
        </div>

        <button
          type="button"
          onClick={loadMessages}
        >
          Refresh
        </button>
      </div>

      {/* FEEDBACK */}

      {error && (
        <div
          className="admin-contact-error"
          role="alert"
        >
          {error}
        </div>
      )}

      {success && (
        <div
          className="admin-contact-success"
          role="status"
        >
          {success}
        </div>
      )}

      {/* MESSAGES */}

      {messages.length === 0 && !error ? (
        <div className="admin-contact-empty">
          <h3>No contact messages</h3>

          <p>
            New messages will appear here.
          </p>
        </div>
      ) : (
        <div className="admin-contact-list">
          {messages.map((item) => (
            <article
              key={item._id}
              className={`admin-contact-card ${item.status}`}
            >

              {/* MESSAGE HEADER */}

              <div className="admin-contact-card-top">
                <div>
                  <h3>{item.subject}</h3>

                  <p>
                    {item.name} · {item.email}
                  </p>
                </div>

                <span
                  className={`admin-contact-status ${item.status}`}
                >
                  {item.status}
                </span>
              </div>

              <small className="admin-contact-date">
                {formatDate(item.createdAt)}
              </small>

              {/* ORIGINAL MESSAGE */}

              <p className="admin-contact-body">
                {item.message}
              </p>

              {/* REPLY HISTORY */}

              {item.replies?.length > 0 && (
                <div className="admin-contact-replies">
                  <h4>Reply History</h4>

                  {item.replies.map(
                    (reply, index) => (
                      <div
                        className="admin-contact-reply-item"
                        key={reply._id || index}
                      >
                        <div className="admin-contact-reply-top">
                          <strong>
                            MyAppointment Support
                          </strong>

                          <small>
                            {formatDate(reply.sentAt)}
                          </small>
                        </div>

                        <p>{reply.message}</p>
                      </div>
                    )
                  )}
                </div>
              )}

              {/* ACTION BUTTONS */}

              <div className="admin-contact-actions">

                {item.status === "unread" && (
                  <button
                    type="button"
                    disabled={busyId !== null}
                    onClick={() =>
                      updateStatus(item._id, "read")
                    }
                  >
                    Mark as Read
                  </button>
                )}

                {item.status !== "resolved" && (
                  <button
                    type="button"
                    className="resolve"
                    disabled={busyId !== null}
                    onClick={() =>
                      updateStatus(item._id, "resolved")
                    }
                  >
                    Resolve
                  </button>
                )}

                <button
                  type="button"
                  className="reply"
                  disabled={busyId !== null}
                  onClick={() =>
                    openReply(item._id)
                  }
                >
                  {replyOpenId === item._id
                    ? "Cancel Reply"
                    : "Reply"}
                </button>

                <button
                  type="button"
                  className="delete"
                  disabled={busyId !== null}
                  onClick={() =>
                    deleteMessage(item._id)
                  }
                >
                  Delete
                </button>
              </div>

              {/* REPLY FORM */}

              {replyOpenId === item._id && (
                <div className="admin-contact-reply-form">
                  <label
                    htmlFor={`reply-${item._id}`}
                  >
                    Reply to {item.name}
                  </label>

                  <p>
                    Your response will be sent to{" "}
                    <strong>{item.email}</strong>
                  </p>

                  <textarea
                    id={`reply-${item._id}`}
                    value={replyText}
                    onChange={(event) =>
                      setReplyText(event.target.value)
                    }
                    placeholder="Write your response here..."
                    rows={5}
                    maxLength={2000}
                    disabled={busyId !== null}
                  />

                  <div className="admin-contact-reply-footer">
                    <small>
                      {replyText.length}/2000
                    </small>

                    <button
                      type="button"
                      disabled={
                        busyId !== null ||
                        replyText.trim().length < 2
                      }
                      onClick={() =>
                        sendReply(item._id)
                      }
                    >
                      {busyId === item._id
                        ? "Sending..."
                        : "Send Reply"}
                    </button>
                  </div>
                </div>
              )}

            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default AdminContactMessages;