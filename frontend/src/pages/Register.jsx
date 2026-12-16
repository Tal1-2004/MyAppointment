import { useState } from "react";
import "./Register.css";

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

function Register() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("error");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [loading, setLoading] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [nameError, setNameError] = useState("");

  // EMAIL VALIDATION
  const isValidEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  // HANDLE INPUT CHANGES
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (name === "email") {
      setEmailError("");
    }

    if (name === "name") {
      setNameError("");
    }

    if (
      name === "password" ||
      name === "confirmPassword"
    ) {
      setPasswordError("");
    }

    setMessage("");
  };

  // EMAIL VALIDATION ON BLUR
  const handleEmailBlur = () => {
    const email = formData.email.trim();

    if (!email) {
      setEmailError("Email address is required.");
    } else if (!isValidEmail(email)) {
      setEmailError(
        "Please enter a valid email address."
      );
    } else {
      setEmailError("");
    }
  };

  // REGISTER
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    setMessage("");
    setEmailError("");
    setPasswordError("");
    setNameError("");

    const name = formData.name.trim();
    const email = formData.email.trim();

    // NAME VALIDATION
    if (!name) {
      setNameError("Full name is required.");
      return;
    }

    // EMAIL VALIDATION
    if (!email) {
      setEmailError("Email address is required.");
      return;
    }

    if (!isValidEmail(email)) {
      setEmailError(
        "Please enter a valid email address."
      );
      return;
    }

    // PASSWORD VALIDATION
    if (!formData.password) {
      setPasswordError("Password is required.");
      return;
    }

    if (formData.password.length < 8) {
      setPasswordError(
        "Password must contain at least 8 characters."
      );
      return;
    }

    if (!formData.confirmPassword) {
      setPasswordError(
        "Please confirm your password."
      );
      return;
    }

    if (
      formData.password !==
      formData.confirmPassword
    ) {
      setPasswordError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:5000/api/auth/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name,
            email,
            password: formData.password,
            role: "patient",
          }),
        }
      );

      const data = await response.json();

      if (response.ok) {
        setMessageType("success");
        setMessage(
          data.message ||
            "Account created successfully!"
        );

        setTimeout(() => {
          window.location.href = "/login";
        }, 1500);

        return;
      }

      setMessageType("error");

      const serverMessage =
        typeof data.message === "string"
          ? data.message
          : "";

      if (
        response.status === 409 ||
        /user already exists|email already exists|already registered/i.test(
          serverMessage
        )
      ) {
        setMessage(
          "An account with this email already exists. Please log in instead."
        );
      } else {
        setMessage(
          serverMessage || "Registration failed."
        );
      }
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
    <div className="register-page">
      <div className="register-card">

        {/* LOGO */}
        <div className="register-logo">
          <img
            src="/Designer.png"
            alt="MyAppointment logo"
          />
          <h2>MyAppointment</h2>
        </div>

        {/* HEADING */}
        <div className="register-heading">
          <h1>Create your account</h1>
          <p>
            Join MyAppointment and manage your
            healthcare easily.
          </p>
        </div>

        {/* FORM */}
        <form
          className="register-form"
          onSubmit={handleSubmit}
          noValidate
        >

          {/* FULL NAME */}
          <div className="register-group">
            <label htmlFor="register-name">
              Full Name
            </label>

            <input
              id="register-name"
              type="text"
              name="name"
              placeholder="Enter your full name"
              value={formData.name}
              onChange={handleChange}
              autoComplete="name"
              className={nameError ? "input-error" : ""}
              aria-invalid={Boolean(nameError)}
              aria-describedby={
                nameError ? "register-name-error" : undefined
              }
              required
            />

            {nameError && (
              <span
                id="register-name-error"
                className="register-field-error"
                role="alert"
              >
                {nameError}
              </span>
            )}
          </div>

          {/* EMAIL */}
          <div className="register-group">
            <label htmlFor="register-email">
              Email address
            </label>

            <input
              id="register-email"
              type="email"
              name="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
              onBlur={handleEmailBlur}
              autoComplete="email"
              className={emailError ? "input-error" : ""}
              aria-invalid={Boolean(emailError)}
              aria-describedby={
                emailError ? "register-email-error" : undefined
              }
              required
            />

            {emailError && (
              <span
                id="register-email-error"
                className="register-field-error"
                role="alert"
              >
                {emailError}
              </span>
            )}
          </div>

          {/* PASSWORD */}
          <div className="register-group">
            <label htmlFor="register-password">
              Password
            </label>

            <div className="register-password-wrapper">
              <input
                id="register-password"
                type={
                  showPassword ? "text" : "password"
                }
                name="password"
                placeholder="Create a password"
                value={formData.password}
                onChange={handleChange}
                autoComplete="new-password"
                className={
                  passwordError ? "input-error" : ""
                }
                aria-invalid={Boolean(passwordError)}
                aria-describedby={
                  passwordError
                    ? "register-password-error"
                    : undefined
                }
                required
              />

              <button
                type="button"
                className="register-password-toggle"
                onClick={() =>
                  setShowPassword(!showPassword)
                }
                aria-label={
                  showPassword
                    ? "Hide password"
                    : "Show password"
                }
                aria-pressed={showPassword}
              >
                <EyeIcon hidden={showPassword} />
              </button>
            </div>
          </div>

          {/* CONFIRM PASSWORD */}
          <div className="register-group">
            <label htmlFor="register-confirm-password">
              Confirm Password
            </label>

            <div className="register-password-wrapper">
              <input
                id="register-confirm-password"
                type={
                  showConfirmPassword
                    ? "text"
                    : "password"
                }
                name="confirmPassword"
                placeholder="Confirm your password"
                value={formData.confirmPassword}
                onChange={handleChange}
                autoComplete="new-password"
                aria-invalid={Boolean(passwordError)}
                aria-describedby={
                  passwordError
                    ? "register-password-error"
                    : undefined
                }
                className={
                  passwordError ? "input-error" : ""
                }
                required
              />

              <button
                type="button"
                className="register-password-toggle"
                onClick={() =>
                  setShowConfirmPassword(
                    !showConfirmPassword
                  )
                }
                aria-label={
                  showConfirmPassword
                    ? "Hide password"
                    : "Show password"
                }
                aria-pressed={showConfirmPassword}
              >
                <EyeIcon
                  hidden={showConfirmPassword}
                />
              </button>
            </div>

            {passwordError && (
              <span
                id="register-password-error"
                className="register-field-error"
                role="alert"
              >
                {passwordError}
              </span>
            )}
          </div>

          {/* TERMS */}
          <label className="terms">
            <input
              type="checkbox"
              required
            />

            <span>
              I agree to the Terms & Conditions
              and Privacy Policy
            </span>
          </label>

          {/* MESSAGE */}
          {message && (
            <div
              className={
                messageType === "success"
                  ? "register-success"
                  : "register-error"
              }
              role={
                messageType === "error"
                  ? "alert"
                  : "status"
              }
            >
              {message}
            </div>
          )}

          {/* SUBMIT */}
          <button
            type="submit"
            className="register-submit"
            disabled={loading}
          >
            {loading
              ? "Creating account..."
              : "Create Account"}
          </button>

        </form>

        {/* LOGIN LINK */}
        <p className="register-switch">
          Already have an account?
          <a href="/login"> Log in</a>
        </p>

        {/* BACK HOME */}
        <a
          href="/"
          className="register-back-home"
        >
          ← Back to Home
        </a>

      </div>
    </div>
  );
}

export default Register;