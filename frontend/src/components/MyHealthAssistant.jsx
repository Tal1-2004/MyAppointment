import {
  useEffect,
  useRef,
  useState,
} from "react";

import "./MyHealthAssistant.css";

function MyHealthAssistant() {
  const [isOpen, setIsOpen] =
    useState(false);

  const [input, setInput] =
    useState("");

  const [sending, setSending] =
    useState(false);

  const [messages, setMessages] =
    useState([
      {
        id: "welcome",
        role: "assistant",
        text:
          "Hi! I'm your MyHealth Assistant. I can help with health questions, medical specialties, doctors, appointments, and using MyAppointment. 💚",
      },
    ]);

  const messagesEndRef =
    useRef(null);

  const quickQuestions = [
    "What specialty do I need?",
    "How do I book an appointment?",
    "How do I message my doctor?",
    "Help me understand a health symptom",
  ];

  // =========================
  // SCROLL TO LATEST MESSAGE
  // =========================

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    messagesEndRef.current
      ?.scrollIntoView({
        behavior: "smooth",
      });
  }, [messages, isOpen]);

  // =========================
  // SEND MESSAGE
  // =========================

  const sendMessage = async (
    text
  ) => {
    const cleanMessage =
      text.trim();

    if (
      !cleanMessage ||
      sending
    ) {
      return;
    }

    if (
      cleanMessage.length > 1500
    ) {
      setMessages((current) => [
        ...current,
        {
          id:
            Date.now() +
            "-error",
          role: "assistant",
          text:
            "Your message is a little too long. Please shorten it and try again.",
        },
      ]);

      return;
    }

    const userMessage = {
      id: Date.now(),
      role: "user",
      text: cleanMessage,
    };

    setMessages((current) => [
      ...current,
      userMessage,
    ]);

    setInput("");
    setSending(true);

    try {
      const response =
        await fetch(
          "http://localhost:5000/api/ai/chat",
          {
            method: "POST",

            headers: {
              "Content-Type":
                "application/json",
            },

            body: JSON.stringify({
              message:
                cleanMessage,
            }),
          }
        );

      const data =
        await response.json();

      if (!response.ok) {
        setMessages(
          (current) => [
            ...current,
            {
              id:
                Date.now() +
                "-assistant-error",

              role:
                "assistant",

              text:
                data.message ||
                "I couldn't answer that right now. Please try again.",
            },
          ]
        );

        return;
      }

      setMessages((current) => [
        ...current,
        {
          id:
            Date.now() +
            "-assistant",

          role: "assistant",

          text:
            data.reply ||
            "I couldn't generate a response.",
        },
      ]);
    } catch (error) {
      console.error(
        "MyHealth Assistant error:",
        error
      );

      setMessages((current) => [
        ...current,
        {
          id:
            Date.now() +
            "-network-error",

          role: "assistant",

          text:
            "I can't connect right now. Please try again in a moment.",
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  // =========================
  // SUBMIT
  // =========================

  const handleSubmit = (
    event
  ) => {
    event.preventDefault();

    sendMessage(input);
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

      sendMessage(input);
    }
  };

  // =========================
  // RESET CHAT
  // =========================

  const resetChat = () => {
    setMessages([
      {
        id: "welcome",
        role: "assistant",
        text:
          "Hi! I'm your MyHealth Assistant. How can I help you today? 💚",
      },
    ]);

    setInput("");
  };

  // =========================
  // JSX
  // =========================

  return (
    <div className="myhealth-assistant">

      {/* =========================
          CHAT WINDOW
      ========================= */}

      {isOpen && (
        <section className="myhealth-chat">

          {/* HEADER */}

          <div className="myhealth-chat-header">
            <div className="myhealth-header-robot">
              <img
                  src="/Roboti.png"
                  alt="MyHealth Assistant"
                  className="myhealth-robot-image"
                />

              <span className="myhealth-nurse-cross">
                +
              </span>
            </div>

            <div className="myhealth-header-text">
              <strong>
                MyHealth Assistant
              </strong>

              <span>
                Your AI healthcare guide
              </span>
            </div>

            <div className="myhealth-header-actions">
              <button
                type="button"
                onClick={resetChat}
                title="Start a new conversation"
                aria-label="Start a new conversation"
              >
                ↻
              </button>

              <button
                type="button"
                onClick={() =>
                  setIsOpen(false)
                }
                title="Close assistant"
                aria-label="Close assistant"
              >
                ×
              </button>
            </div>
          </div>

          {/* SAFETY NOTE */}

          <div className="myhealth-safety-note">
            <span>ℹ</span>

            <p>
              General guidance only.
              MyHealth Assistant does not
              replace a healthcare
              professional.
            </p>
          </div>

          {/* MESSAGES */}

          <div className="myhealth-messages">
            {messages.map(
              (chatMessage) => (
                <div
                  key={
                    chatMessage.id
                  }
                  className={
                    chatMessage.role ===
                    "user"
                      ? "myhealth-message-row myhealth-message-user"
                      : "myhealth-message-row myhealth-message-assistant"
                  }
                >
                  {chatMessage.role ===
                    "assistant" && (
                    <div className="myhealth-message-avatar">
                      <img
                        src="/Roboti.png"
                        alt=""
                      />
                    </div>
                  )}

                  <div className="myhealth-message-bubble">
                    {
                      chatMessage.text
                    }
                  </div>
                </div>
              )
            )}

            {sending && (
              <div className="myhealth-message-row myhealth-message-assistant">
                <div className="myhealth-message-avatar">
                  <img
                    src="/Roboti.png"
                    alt=""
                  />
                </div>


                <div className="myhealth-typing">
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            )}

            <div
              ref={
                messagesEndRef
              }
            />
          </div>

          {/* QUICK QUESTIONS */}

          {messages.length === 1 && (
            <div className="myhealth-quick-questions">
              {quickQuestions.map(
                (question) => (
                  <button
                    key={question}
                    type="button"
                    disabled={
                      sending
                    }
                    onClick={() =>
                      sendMessage(
                        question
                      )
                    }
                  >
                    {question}
                  </button>
                )
              )}
            </div>
          )}

          {/* INPUT */}

          <form
            className="myhealth-compose"
            onSubmit={
              handleSubmit
            }
          >
            <textarea
              value={input}
              onChange={(
                event
              ) =>
                setInput(
                  event.target.value
                )
              }
              onKeyDown={
                handleKeyDown
              }
              rows="1"
              maxLength="1500"
              placeholder="Ask about health or MyAppointment..."
              disabled={sending}
            />

            <button
              type="submit"
              disabled={
                sending ||
                !input.trim()
              }
              aria-label="Send message"
            >
              ➤
            </button>
          </form>

        </section>
      )}

      {/* =========================
          FLOATING BUTTON
      ========================= */}

      <div className="myhealth-launch-area">

        {!isOpen && (
          <div className="myhealth-help-label">
            <strong>
              Need help?
            </strong>

            <span>
              Ask MyHealth Assistant
            </span>
          </div>
        )}

        <button
          type="button"
          className={
            isOpen
              ? "myhealth-launch-button active"
              : "myhealth-launch-button"
          }
          onClick={() =>
            setIsOpen(
              (current) =>
                !current
            )
          }
          aria-label={
            isOpen
              ? "Close MyHealth Assistant"
              : "Open MyHealth Assistant"
          }
          title="MyHealth Assistant"
        >
          {isOpen ? (
            <span className="myhealth-close-icon">
              ×
            </span>
          ) : (
            <div className="myhealth-floating-robot">
              <img
                src="/Roboti.png"
                alt="MyHealth Assistant"
              />
            </div>
          )}
        </button>

      </div>
    </div>
  );
}

export default MyHealthAssistant;