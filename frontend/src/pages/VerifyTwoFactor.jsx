import { useState } from "react";
import "./VerifyTwoFactor.css";

function VerifyTwoFactor() {
  const [code, setCode] = useState("");
  const [message, setMessage] =
    useState("");
  const [loading, setLoading] =
    useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    setMessage("");

    const userId =
      sessionStorage.getItem(
        "twoFactorUserId"
      );

    const rememberMe =
      sessionStorage.getItem(
        "twoFactorRememberMe"
      ) === "true";

    if (!userId) {
      setMessage(
        "Your login session has expired. Please log in again."
      );
      return;
    }

    if (code.length !== 6) {
      setMessage(
        "Please enter the 6-digit security code."
      );
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        "http://localhost:5000/api/auth/verify-2fa",
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            userId,
            code,
          }),
        }
      );

      const data =
        await response.json();

      if (!response.ok) {
        setMessage(
          data.message ||
            "Invalid security code."
        );
        return;
      }

      // Login është komplet vetëm tash
      if (rememberMe) {
        localStorage.setItem(
          "token",
          data.token
        );

        localStorage.setItem(
          "user",
          JSON.stringify(data.user)
        );

        sessionStorage.removeItem(
          "token"
        );

        sessionStorage.removeItem(
          "user"
        );
      } else {
        sessionStorage.setItem(
          "token",
          data.token
        );

        sessionStorage.setItem(
          "user",
          JSON.stringify(data.user)
        );

        localStorage.removeItem("token");
        localStorage.removeItem("user");
      }

      // Pastro të dhënat e përkohshme
      sessionStorage.removeItem(
        "twoFactorUserId"
      );

      sessionStorage.removeItem(
        "twoFactorRememberMe"
      );

      // Redirect sipas role
      if (data.user.role === "admin") {
        window.location.href =
          "/admin-dashboard";
      } else if (
        data.user.role === "doctor"
      ) {
        window.location.href =
          "/doctor-dashboard";
      } else {
        window.location.href =
          "/";
      }
    } catch (error) {
      console.error(
        "Verify 2FA error:",
        error
      );

      setMessage(
        "Cannot connect to the server."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCodeChange = (event) => {
    const numbersOnly =
      event.target.value.replace(
        /\D/g,
        ""
      );

    setCode(
      numbersOnly.slice(0, 6)
    );

    setMessage("");
  };

  return (
    <div className="two-factor-page">
      <div className="two-factor-card">

        <div className="two-factor-icon">
          🛡️
        </div>

        <h1>
          Security verification
        </h1>

        <p>
          We sent a 6-digit security code
          to your email. Enter it below to
          complete your sign in.
        </p>

        <form onSubmit={handleSubmit}>
          <label htmlFor="twoFactorCode">
            Security code
          </label>

          <input
            id="twoFactorCode"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            value={code}
            onChange={handleCodeChange}
            placeholder="000000"
            maxLength={6}
            autoFocus
            required
          />

          {message && (
            <div className="two-factor-error">
              {message}
            </div>
          )}

          <button
            type="submit"
            disabled={
              loading ||
              code.length !== 6
            }
          >
            {loading
              ? "Verifying..."
              : "Verify code"}
          </button>
        </form>

        <button
          type="button"
          className="two-factor-back"
          onClick={() => {
            sessionStorage.removeItem(
              "twoFactorUserId"
            );

            sessionStorage.removeItem(
              "twoFactorRememberMe"
            );

            window.location.href =
              "/login";
          }}
        >
          ← Back to login
        </button>

      </div>
    </div>
  );
}

export default VerifyTwoFactor;