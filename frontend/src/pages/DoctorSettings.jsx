import {
  useEffect,
  useState,
} from "react";

import "./DoctorSettings.css";

function DoctorSettings() {
  const user = JSON.parse(
    localStorage.getItem("user") ||
      sessionStorage.getItem("user") ||
      "null"
  );

  const token =
    localStorage.getItem("token") ||
    sessionStorage.getItem("token");

  const [
    activeSection,
    setActiveSection,
  ] = useState(null);

  const [darkMode, setDarkMode] =
    useState(
      localStorage.getItem(
        "doctorDarkMode"
      ) === "true"
    );

  const [formData, setFormData] =
    useState({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });

  const [loading, setLoading] =
    useState(false);

  const [message, setMessage] =
    useState("");

  const [messageType, setMessageType] =
    useState("");

  // =========================
  // PASSWORD VISIBILITY
  // =========================

  const [
    showCurrentPassword,
    setShowCurrentPassword,
  ] = useState(false);

  const [
    showNewPassword,
    setShowNewPassword,
  ] = useState(false);

  const [
    showConfirmPassword,
    setShowConfirmPassword,
  ] = useState(false);

  // =========================
  // 2FA STATE
  // =========================

  const [
    twoFactorEnabled,
    setTwoFactorEnabled,
  ] = useState(false);

  const [
    twoFactorLoading,
    setTwoFactorLoading,
  ] = useState(false);

  const [
    twoFactorMessage,
    setTwoFactorMessage,
  ] = useState("");

  const [
    twoFactorMessageType,
    setTwoFactorMessageType,
  ] = useState("");

  // =========================
  // LOAD 2FA STATUS
  // =========================

  useEffect(() => {
    const loadTwoFactorStatus =
      async () => {
        if (!token) {
          return;
        }

        try {
          const response = await fetch(
            "http://localhost:5000/api/auth/profile",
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
            return;
          }

          setTwoFactorEnabled(
            Boolean(
              data.user?.twoFactorEnabled
            )
          );
        } catch (error) {
          console.error(
            "Load doctor 2FA error:",
            error
          );
        }
      };

    loadTwoFactorStatus();
  }, [token]);

  // =========================
  // DARK MODE
  // =========================

  useEffect(() => {
    document.body.classList.toggle(
      "doctor-dark-mode",
      darkMode
    );

    localStorage.setItem(
      "doctorDarkMode",
      darkMode
    );

    return () => {
      document.body.classList.remove(
        "doctor-dark-mode"
      );
    };
  }, [darkMode]);

  // =========================
  // OPEN SECTION
  // =========================

  const openSection = (section) => {
    setActiveSection(section);

    setMessage("");
    setMessageType("");

    setTwoFactorMessage("");
    setTwoFactorMessageType("");
  };

  const backToSettings = () => {
    setActiveSection(null);

    setMessage("");
    setMessageType("");

    setTwoFactorMessage("");
    setTwoFactorMessageType("");

    setFormData({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });

    setShowCurrentPassword(false);
    setShowNewPassword(false);
    setShowConfirmPassword(false);
  };

  // =========================
  // PASSWORD FORM
  // =========================

  const handleChange = (event) => {
    const { name, value } =
      event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));

    setMessage("");
    setMessageType("");
  };

  // =========================
  // CHANGE PASSWORD
  // =========================

  const handleChangePassword = async (
    event
  ) => {
    event.preventDefault();

    setMessage("");
    setMessageType("");

    if (
      !formData.currentPassword ||
      !formData.newPassword ||
      !formData.confirmPassword
    ) {
      setMessage(
        "Please complete all password fields."
      );

      setMessageType("error");
      return;
    }

    if (
      formData.newPassword.length < 6
    ) {
      setMessage(
        "New password must be at least 6 characters."
      );

      setMessageType("error");
      return;
    }

    if (
      formData.newPassword !==
      formData.confirmPassword
    ) {
      setMessage(
        "New passwords do not match."
      );

      setMessageType("error");
      return;
    }

    if (
      formData.currentPassword ===
      formData.newPassword
    ) {
      setMessage(
        "New password must be different from your current password."
      );

      setMessageType("error");
      return;
    }

    if (!token) {
      window.location.href =
        "/doctor-login";

      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        "http://localhost:5000/api/auth/change-password",
        {
          method: "PATCH",

          headers: {
            "Content-Type":
              "application/json",

            Authorization:
              `Bearer ${token}`,
          },

          body: JSON.stringify({
            currentPassword:
              formData.currentPassword,

            newPassword:
              formData.newPassword,
          }),
        }
      );

      const data =
        await response.json();

      if (!response.ok) {
        setMessage(
          data.message ||
            "Could not change password."
        );

        setMessageType("error");
        return;
      }

      setMessage(
        data.message ||
          "Password changed successfully."
      );

      setMessageType("success");

      setFormData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      setShowCurrentPassword(false);
      setShowNewPassword(false);
      setShowConfirmPassword(false);
    } catch (error) {
      console.error(
        "Change password error:",
        error
      );

      setMessage(
        "Cannot connect to the server."
      );

      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // ENABLE / DISABLE 2FA
  // =========================

  const handleTwoFactorToggle =
    async () => {
      if (!token) {
        window.location.href =
          "/doctor-login";

        return;
      }

      try {
        setTwoFactorLoading(true);
        setTwoFactorMessage("");
        setTwoFactorMessageType("");

        const newStatus =
          !twoFactorEnabled;

        const response = await fetch(
          "http://localhost:5000/api/auth/two-factor",
          {
            method: "PATCH",

            headers: {
              "Content-Type":
                "application/json",

              Authorization:
                `Bearer ${token}`,
            },

            body: JSON.stringify({
              enabled: newStatus,
            }),
          }
        );

        const data =
          await response.json();

        if (!response.ok) {
          setTwoFactorMessage(
            data.message ||
              "Could not update two-factor authentication."
          );

          setTwoFactorMessageType(
            "error"
          );

          return;
        }

        setTwoFactorEnabled(
          Boolean(
            data.twoFactorEnabled
          )
        );

        setTwoFactorMessage(
          data.message
        );

        setTwoFactorMessageType(
          "success"
        );
      } catch (error) {
        console.error(
          "Update doctor 2FA error:",
          error
        );

        setTwoFactorMessage(
          "Cannot connect to the server."
        );

        setTwoFactorMessageType(
          "error"
        );
      } finally {
        setTwoFactorLoading(false);
      }
    };

  // =========================
  // LOGOUT
  // =========================

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");

    window.location.href = "/";
  };

  // =========================
  // SETTINGS MENU
  // =========================

  const renderSettingsMenu = () => {
    return (
      <>
        <div className="doctor-settings-header">
          <div>
            <p>Doctor Account</p>

            <h1>Settings</h1>

            <span>
              Manage your account,
              security and appearance.
            </span>
          </div>

          <button
            type="button"
            className="settings-dashboard-btn"
            onClick={() => {
              window.location.href =
                "/doctor-dashboard";
            }}
          >
            ← Dashboard
          </button>
        </div>

        <div className="settings-menu">

          {/* ACCOUNT DETAILS */}

          <button
            type="button"
            className="settings-menu-item"
            onClick={() =>
              openSection("account")
            }
          >
            <div className="settings-menu-icon">
              👤
            </div>

            <div className="settings-menu-text">
              <strong>
                Account Details
              </strong>

              <span>
                View your account information
              </span>
            </div>

            <span className="settings-arrow">
              ›
            </span>
          </button>

          {/* PASSWORD & SECURITY */}

          <button
            type="button"     className="settings-menu-item"
            onClick={() =>
              openSection("password")
            }
          >
            <div className="settings-menu-icon">
              🔐
            </div>

            <div className="settings-menu-text">
              <strong>
                Password & Security
              </strong>

              <span>
                Manage password and
                two-factor authentication
              </span>
            </div>

            <span className="settings-arrow">
              ›
            </span>
          </button>

          {/* DARK MODE */}

          <div className="settings-menu-item settings-toggle-item">
            <div className="settings-menu-icon">
              {darkMode ? "☀️" : "🌙"}
            </div>

            <div className="settings-menu-text">
              <strong>Appearance</strong>

              <span>
                {darkMode
                  ? "Dark mode is on"
                  : "Dark mode is off"}
              </span>
            </div>

            <button
              type="button"
              className={
                darkMode
                  ? "settings-toggle active"
                  : "settings-toggle"
              }
              onClick={() =>
                setDarkMode(
                  (current) => !current
                )
              }
              aria-label="Toggle dark mode"
            >
              <span />
            </button>
          </div>

          {/* LOGOUT */}

          <button
            type="button"
            className="settings-menu-item settings-logout-item"
            onClick={handleLogout}
          >
            <div className="settings-menu-icon">
              🚪
            </div>

            <div className="settings-menu-text">
              <strong>Log out</strong>

              <span>
                Sign out of MyAppointment
              </span>
            </div>

            <span className="settings-arrow">
              ›
            </span>
          </button>
        </div>
      </>
    );
  };

  // =========================
  // ACCOUNT DETAILS
  // =========================

  const renderAccountDetails = () => {
    return (
      <>
        <button
          type="button"
          className="settings-section-back"
          onClick={backToSettings}
        >
          ← Settings
        </button>

        <div className="settings-section-heading">
          <div className="settings-section-icon">
            👤
          </div>

          <div>
            <h1>Account Details</h1>

            <p>
              Information associated with
              your account.
            </p>
          </div>
        </div>

        <section className="doctor-settings-card">
          <div className="settings-account-grid">
            <div className="settings-field">
              <label>Full name</label>

              <input
                type="text"
                value={
                  user?.name || "Doctor"
                }
                disabled
              />
            </div>

            <div className="settings-field">
              <label>Email address</label>

              <input
                type="email"
                value={user?.email || ""}
                disabled
              />
            </div>

            <div className="settings-field">
              <label>Account type</label>

              <input
                type="text"
                value="Doctor"
                disabled
              />
            </div>
          </div>

          <div className="settings-info-note">
            Professional details such as
            specialties, experience,
            location and bio can be changed
            from My Profile.
          </div>

          <button
            type="button"
            className="settings-profile-btn"
            onClick={() => {
              window.location.href =
                "/doctor-profile";
            }}
          >
            Go to My Profile
          </button>
        </section>
      </>
    );
  };

  // =========================
  // PASSWORD & SECURITY
  // =========================

  const renderPasswordSecurity = () => {
    return (
      <>
        <button
          type="button"
          className="settings-section-back"
          onClick={backToSettings}
        >
          ← Settings
        </button>

        <div className="settings-section-heading">
          <div className="settings-section-icon">
            🔐
          </div>

          <div>
            <h1>Password & Security</h1>

            <p>
              Manage the security of your
              doctor account.
            </p>
          </div>
        </div>

        <section className="doctor-settings-card">

          {/* PASSWORD MESSAGE */}

          {message && (
            <div
              className={`settings-message settings-message-${messageType}`}
            >
              {message}
            </div>
          )}

          {/* PASSWORD FORM */}

          <form
            className="settings-password-form"
            onSubmit={
              handleChangePassword
            }
          >
            <div className="settings-field settings-field-full">
              <label htmlFor="doctorCurrentPassword">
                Current password
              </label>

              <div className="doctor-password-wrapper">
                <input
                  id="doctorCurrentPassword"
                  type={
                    showCurrentPassword
                      ? "text"
                      : "password"
                  }
                  name="currentPassword"
                  value={
                    formData.currentPassword
                  }
                  onChange={handleChange}
                  placeholder="Enter your current password"
                  autoComplete="current-password"
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowCurrentPassword(
                      (current) =>
                        !current
                    )
                  }
                  aria-label={
                    showCurrentPassword
                      ? "Hide current password"
                      : "Show current password"
                  }
                >
                  {showCurrentPassword
                    ? "🙈"
                    : "👁"}
                </button>
              </div>
            </div>

            <div className="settings-password-row">
              <div className="settings-field">
                <label htmlFor="doctorNewPassword">
                  New password
                </label>

                <div className="doctor-password-wrapper">
                  <input
                    id="doctorNewPassword"
                    type={
                      showNewPassword
                        ? "text"
                        : "password"
                    }
                    name="newPassword"
                    value={
                      formData.newPassword
                    }
                    onChange={handleChange}
                    placeholder="Enter a new password"
                    autoComplete="new-password"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowNewPassword(
                        (current) =>
                          !current
                      )
                    }
                    aria-label={
                      showNewPassword
                        ? "Hide new password"
                        : "Show new password"
                    }
                  >
                    {showNewPassword
                      ? "🙈"
                      : "👁"}
                  </button>
                </div>
              </div>

              <div className="settings-field">
                <label htmlFor="doctorConfirmPassword">
                  Confirm new password
                </label>

                <div className="doctor-password-wrapper">
                  <input
                    id="doctorConfirmPassword"
                    type={
                      showConfirmPassword
                        ? "text"
                        : "password"
                    }
                    name="confirmPassword"
                    value={
                      formData.confirmPassword
                    }
                    onChange={handleChange}
                    placeholder="Repeat new password"
                    autoComplete="new-password"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmPassword(
                        (current) =>
                          !current
                      )
                    }
                    aria-label={
                      showConfirmPassword
                        ? "Hide confirmed password"
                        : "Show confirmed password"
                    }
                  >
                    {showConfirmPassword
                      ? "🙈"
                      : "👁"}
                  </button>
                </div>
              </div>
            </div>

            <small className="settings-password-help">
              Use at least 6 characters
              for your new password.
            </small>

            <div className="settings-password-actions">
              <button
                type="submit"
                className="settings-save-btn"
                disabled={loading}
              >
                {loading
                  ? "Changing..."
                  : "Change Password"}
              </button>
            </div>
          </form>

          {/* TWO-FACTOR AUTHENTICATION */}

          <div className="doctor-2fa-section">
            <div className="doctor-2fa-info">
              <div className="settings-menu-icon">
                🛡️
              </div>

              <div>
                <strong>
                  Two-Factor Authentication
                </strong>

                <p>
                  {twoFactorEnabled
                    ? "Two-factor authentication is enabled for your doctor account."
                    : "Add an extra layer of security to your doctor account."}
                </p>
              </div>
            </div>

            <button
              type="button"
              className={
                twoFactorEnabled
                  ? "settings-toggle active"
                  : "settings-toggle"
              }
              onClick={
                handleTwoFactorToggle
              }
              disabled={
                twoFactorLoading
              }
              aria-label={
                twoFactorEnabled
                  ? "Disable two-factor authentication"
                  : "Enable two-factor authentication"
              }
            >
              <span />
            </button>
          </div>

          {twoFactorMessage && (
            <div
              className={`settings-message settings-message-${twoFactorMessageType} doctor-2fa-message`}
            >
              {twoFactorMessage}
            </div>
          )}
        </section>
      </>
    );
  };

  // =========================
  // JSX
  // =========================

  return (
    <main
      className={
        darkMode
          ? "doctor-settings-page dark"
          : "doctor-settings-page"
      }
    >
      <div className="doctor-settings-container">
        {activeSection === null &&
          renderSettingsMenu()}

        {activeSection === "account" &&
          renderAccountDetails()}

        {activeSection === "password" &&
          renderPasswordSecurity()}
      </div>
    </main>
  );
}

export default DoctorSettings;