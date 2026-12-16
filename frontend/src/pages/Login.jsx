import { useState } from "react";
import "./Login.css";

function Login() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");

  // EMAIL VALIDATION
  const isValidEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  // INPUT CHANGES
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (name === "email") {
      setEmailError("");
    }

    if (name === "password") {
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
      setEmailError("Please enter a valid email address.");
    } else {
      setEmailError("");
    }
  };

  // LOGIN
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    setMessage("");
    setEmailError("");
    setPasswordError("");

    const email = formData.email.trim();

    if (!email) {
      setEmailError("Email address is required.");
      return;
    }

    if (!isValidEmail(email)) {
      setEmailError("Please enter a valid email address.");
      return;
    }

    if (!formData.password) {
      setPasswordError("Password is required.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:5000/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email,
            password: formData.password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setMessage(
          data.message || "Invalid email or password."
        );
        return;
      }

      // TWO-FACTOR AUTHENTICATION
      if (data.requiresTwoFactor) {
        sessionStorage.setItem(
          "twoFactorUserId",
          data.userId
        );

        sessionStorage.setItem(
          "twoFactorRememberMe",
          rememberMe ? "true" : "false"
        );

        window.location.href = "/verify-2fa";
        return;
      }

      // REMEMBER ME
      if (rememberMe) {
        localStorage.setItem("token", data.token);
        localStorage.setItem(
          "user",
          JSON.stringify(data.user)
        );

        sessionStorage.removeItem("token");
        sessionStorage.removeItem("user");
      } else {
        sessionStorage.setItem("token", data.token);
        sessionStorage.setItem(
          "user",
          JSON.stringify(data.user)
        );

        localStorage.removeItem("token");
        localStorage.removeItem("user");
      }

      // REDIRECT BASED ON ROLE
      if (data.user.role === "admin") {
        window.location.href = "/admin-dashboard";
      } else if (data.user.role === "doctor") {
        window.location.href = "/doctor-dashboard";
      } else {
        window.location.href = "/";
      }
    } catch (error) {
      console.error(error);
      setMessage("Cannot connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">

        <div className="auth-logo">
          <img
            src="/Designer.png"
            alt="MyAppointment logo"
          />
          <h2>MyAppointment</h2>
        </div>

        <div className="auth-heading">
          <h1>Welcome back</h1>
          <p>Log in to manage your appointments.</p>
        </div>

        <form
          className="auth-form"
          onSubmit={handleSubmit}
          noValidate
        >

          {/* EMAIL */}
          <div className="form-group">
            <label htmlFor="login-email">
              Email address
            </label>

            <input
              id="login-email"
              type="email"
              name="email"
              autoComplete="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
              onBlur={handleEmailBlur}
              className={emailError ? "input-error" : ""}
              aria-invalid={Boolean(emailError)}
              aria-describedby={
                emailError ? "login-email-error" : undefined
              }
              required
            />

            {emailError && (
              <span
                id="login-email-error"
                className="login-field-error"
                role="alert"
              >
                {emailError}
              </span>
            )}
          </div>

          {/* PASSWORD */}
          <div className="form-group">
            <label htmlFor="login-password">
              Password
            </label>

            <div className="password-wrapper">
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                name="password"
                autoComplete="current-password"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
                className={
                  passwordError ? "input-error" : ""
                }
                aria-invalid={Boolean(passwordError)}
                aria-describedby={
                  passwordError
                    ? "login-password-error"
                    : undefined
                }
                required
              />

              <button
                type="button"
                className="password-toggle"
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
                {showPassword ? (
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
                )}
              </button>
            </div>

            {passwordError && (
              <span
                id="login-password-error"
                className="login-field-error"
                role="alert"
              >
                {passwordError}
              </span>
            )}
          </div>

          {/* LOGIN OPTIONS */}
          
          <div className="login-options">
            <label className="remember-me">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              Remember me
            </label>

            <a href="/forgot-password">
              Forgot password?
            </a>
          </div>

          {/* SERVER ERROR */}
          {message && (
            <div className="login-error" role="alert">
              <span aria-hidden="true">⚠</span>
              {message}
            </div>
          )}

          {/* SUBMIT */}
          <button
            type="submit"
            className="auth-submit"
            disabled={loading}
          >
            {loading ? "Logging in..." : "Log in"}
          </button>

        </form>

        <p className="auth-switch">
          Don't have an account?
          <a href="/register"> Create account</a>
        </p>

        <a href="/" className="back-home">
          ← Back to Home
        </a>

      </div>
    </div>
  );
}

export default Login;