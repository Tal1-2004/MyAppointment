import { useState } from "react";
import "./ForgotPassword.css";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const isValidEmail = (value) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    setEmailError("");
    setMessage("");

    const cleanEmail = email.trim();

    if (!cleanEmail) {
      setEmailError("Email address is required.");
      return;
    }

    if (!isValidEmail(cleanEmail)) {
      setEmailError("Please enter a valid email address.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:5000/api/auth/forgot-password",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: cleanEmail,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setMessage(
          data.message || "Something went wrong."
        );
        return;
      }

      setMessage(
        "If an account exists with this email, you will receive a password reset link."
      );
    } catch (error) {
      console.error(error);
      setMessage(
        "Cannot connect to the server. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="forgot-page">
      <div className="forgot-card">

        <div className="forgot-logo">
          <img
            src="/Designer.png"
            alt="MyAppointment logo"
          />
          <h2>MyAppointment</h2>
        </div>

        <div className="forgot-heading">
          <h1>Forgot Password?</h1>
          <p>
            Enter your email address and we'll send
            you a link to reset your password.
          </p>
        </div>

        <form
          className="forgot-form"
          onSubmit={handleSubmit}
          noValidate
        >
          <div className="forgot-group">
            <label htmlFor="forgot-email">
              Email address
            </label>

            <input
              id="forgot-email"
              type="email"
              placeholder="Enter your email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setEmailError("");
              }}
              onBlur={() => {
                if (email.trim() && !isValidEmail(email.trim())) {
                  setEmailError(
                    "Please enter a valid email address."
                  );
                }
              }}
              className={emailError ? "input-error" : ""}
              aria-invalid={Boolean(emailError)}
              aria-describedby={
                emailError ? "forgot-email-error" : undefined
              }
            />

            {emailError && (
              <span
                id="forgot-email-error"
                className="forgot-field-error"
                role="alert"
              >
                {emailError}
              </span>
            )}
          </div>

          {message && (
            <div className="forgot-message" role="status">
              {message}
            </div>
          )}

          <button
            type="submit"
            className="forgot-submit"
            disabled={loading}
          >
            {loading
              ? "Sending..."
              : "Send Reset Link"}
          </button>
        </form>

        <a href="/login" className="forgot-back">
          ← Back to Login
        </a>

      </div>
    </div>
  );
}

export default ForgotPassword;