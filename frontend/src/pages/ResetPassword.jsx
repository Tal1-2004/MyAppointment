import { useState } from "react";
import { useSearchParams } from "react-router";
import "./ResetPassword.css";

function EyeIcon({ hidden }) {
  return hidden ? (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 3l18 18" />
      <path d="M10.6 10.6a2 2 0 002.8 2.8" />
      <path d="M9.9 5.2A10.8 10.8 0 0112 5c5 0 9 4 10 7a12.8 12.8 0 01-3.1 4.3" />
      <path d="M6.2 6.2C4.3 7.5 2.8 9.5 2 12c1 3 5 7 10 7a10 10 0 005-1.2" />
    </svg>
  ) : (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");

  const [formData, setFormData] = useState({
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("error");
  const [passwordError, setPasswordError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setPasswordError("");
    setMessage("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading || success) return;

    setPasswordError("");
    setMessage("");

    if (!token || !/^[a-f0-9]{64}$/i.test(token)) {
      setMessage("This password reset link is invalid.");
      return;
    }

    if (formData.password.length < 8) {
      setPasswordError(
        "Password must contain at least 8 characters."
      );
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setPasswordError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:5000/api/auth/reset-password",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            token,
            newPassword: formData.password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setMessageType("error");
        setMessage(
          data.message || "Unable to reset password."
        );
        return;
      }

      setMessageType("success");
      setMessage(
        "Password reset successfully! Redirecting to login..."
      );
      setSuccess(true);

      setFormData({
        password: "",
        confirmPassword: "",
      });

      setTimeout(() => {
        window.location.href = "/login";
      }, 2000);
    } catch (error) {
      console.error(error);
      setMessageType("error");
      setMessage(
        "Cannot connect to the server. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="reset-page">
      <div className="reset-card">

        <div className="reset-logo">
          <img src="/Designer.png" alt="MyAppointment logo" />
          <h2>MyAppointment</h2>
        </div>

        <div className="reset-heading">
          <h1>Reset Password</h1>
          <p>
            Create a new password for your MyAppointment account.
          </p>
        </div>

        {!token || !/^[a-f0-9]{64}$/i.test(token) ? (
          <div className="reset-error" role="alert">
            This password reset link is invalid.
            Please request a new one.
          </div>
        ) : (
          <form
            className="reset-form"
            onSubmit={handleSubmit}
            noValidate
          >
            <div className="reset-group">
              <label htmlFor="reset-password">
                New Password
              </label>

              <div className="reset-password-wrapper">
                <input
                  id="reset-password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Enter new password"
                  autoComplete="new-password"
                  value={formData.password}
                  onChange={handleChange}
                  disabled={success}
                  required
                />

                <button
                  type="button"
                  className="reset-password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                >
                  <EyeIcon hidden={showPassword} />

                </button>
              </div>
            </div>

            <div className="reset-group">
              <label htmlFor="reset-confirm-password">
                Confirm Password
              </label>

              <div className="reset-password-wrapper">
                <input
                  id="reset-confirm-password"
                  type={
                    showConfirmPassword ? "text" : "password"
                  }
                  name="confirmPassword"
                  placeholder="Confirm new password"
                  autoComplete="new-password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  disabled={success}
                  required
                />

                <button
                  type="button"
                  className="reset-password-toggle"
                  onClick={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                  aria-label={
                    showConfirmPassword
                      ? "Hide password"
                      : "Show password"
                  }
                >
                  <EyeIcon hidden={showConfirmPassword} />
                </button>
              </div>
            </div>

            {passwordError && (
              <span className="reset-field-error" role="alert">
                {passwordError}
              </span>
            )}

            {message && (
              <div
                className={
                  messageType === "success"
                    ? "reset-success"
                    : "reset-error"
                }
                role="status"
              >
                {message}
              </div>
            )}

            <button
              type="submit"
              className="reset-submit"
              disabled={loading || success}
            >
              {loading ? "Resetting..." : "Reset Password"}
            </button>
          </form>
        )}

        <a href="/login" className="reset-back">
          ← Back to Login
        </a>

      </div>
    </div>
  );
}

export default ResetPassword;