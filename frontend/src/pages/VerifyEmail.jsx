import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import "./VerifyEmail.css";

function VerifyEmail() {
  const [searchParams] = useSearchParams();

  const [status, setStatus] =
    useState("verifying");

  const [message, setMessage] =
    useState("Verifying your email...");

  useEffect(() => {
    const verifyEmail = async () => {
      const token = searchParams.get("token");

      if (!token) {
        setStatus("error");
        setMessage(
          "Verification token is missing."
        );
        return;
      }

      try {
        const response = await fetch(
          `http://localhost:5000/api/auth/verify-email?token=${encodeURIComponent(
            token
          )}`
        );

        const data = await response.json();

        if (!response.ok) {
          setStatus("error");
          setMessage(
            data.message ||
              "Email verification failed."
          );
          return;
        }

        setStatus("success");
        setMessage(
          data.message ||
            "Email verified successfully."
        );
      } catch (error) {
        console.error(
          "Email verification error:",
          error
        );

        setStatus("error");
        setMessage(
          "Could not verify your email. Please try again."
        );
      }
    };

    verifyEmail();
  }, [searchParams]);

  return (
    <div className="verify-email-page">
      <div className="verify-email-card">
        <div
          className={`verify-email-icon ${status}`}
        >
          {status === "verifying" && "..."}

          {status === "success" && "✓"}

          {status === "error" && "!"}
        </div>

        <h1>
          {status === "verifying" &&
            "Verifying your email"}

          {status === "success" &&
            "Email verified"}

          {status === "error" &&
            "Verification failed"}
        </h1>

        <p>{message}</p>

        {status === "success" && (
          <Link
            to="/login"
            className="verify-email-button"
          >
            Continue to Login
          </Link>
        )}

        {status === "error" && (
          <Link
            to="/"
            className="verify-email-link"
          >
            Back to Home
          </Link>
        )}
      </div>
    </div>
  );
}

export default VerifyEmail;