import {
  useEffect,
  useState,
} from "react";

import { useParams } from "react-router";

import "./AdminDoctorProfile.css";

function AdminDoctorProfile() {
  const { id } = useParams();

  const [doctor, setDoctor] =
    useState(null);

  const [loading, setLoading] =
    useState(true);

  const [actionLoading, setActionLoading] =
    useState(false);

  const [message, setMessage] =
    useState("");

  const token =
    localStorage.getItem("token") ||
    sessionStorage.getItem("token");

  const user = JSON.parse(
    localStorage.getItem("user") ||
      sessionStorage.getItem("user") ||
      "null"
  );

  // =========================
  // PROFILE IMAGE URL
  // =========================

  const getFileUrl = (filePath) => {
    if (!filePath) {
      return "";
    }

    if (filePath.startsWith("http")) {
      return filePath;
    }

    const cleanPath = filePath
      .replaceAll("\\", "/")
      .replace(/^\/+/, "");

    return `http://localhost:5000/${cleanPath}`;
  };

  // =========================
  // LOAD DOCTOR
  // =========================

  const fetchDoctor = async () => {
    try {
      setLoading(true);
      setMessage("");

      const response = await fetch(
        `http://localhost:5000/api/admin/doctors/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setMessage(
          data.message ||
            "Could not load doctor profile."
        );

        return;
      }

      setDoctor(data.doctor);
    } catch (error) {
      console.error(
        "Load admin doctor profile error:",
        error
      );

      setMessage(
        "Cannot connect to the server."
      );
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // INITIAL LOAD
  // =========================

  useEffect(() => {
    if (
      !token ||
      !user ||
      user.role !== "admin"
    ) {
      window.location.href = "/login";
      return;
    }

    fetchDoctor();
  }, [id]);

  // =========================
  // APPROVE
  // =========================

  const approveDoctor = async () => {
    try {
      setActionLoading(true);
      setMessage("");

      const response = await fetch(
        `http://localhost:5000/api/admin/doctors/${id}/approve`,
        {
          method: "PATCH",

          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setMessage(
          data.message ||
            "Could not approve doctor."
        );

        return;
      }

      setMessage(
        "Doctor approved successfully."
      );

      await fetchDoctor();
    } catch (error) {
      console.error(
        "Approve doctor error:",
        error
      );

      setMessage(
        "Cannot connect to the server."
      );
    } finally {
      setActionLoading(false);
    }
  };

  // =========================
  // REJECT
  // =========================

  const rejectDoctor = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to reject this doctor application?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setActionLoading(true);
      setMessage("");

      const response = await fetch(
        `http://localhost:5000/api/admin/doctors/${id}/reject`,
        {
          method: "PATCH",

          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setMessage(
          data.message ||
            "Could not reject doctor."
        );

        return;
      }

      setMessage(
        "Doctor application rejected."
      );

      await fetchDoctor();
    } catch (error) {
      console.error(
        "Reject doctor error:",
        error
      );

      setMessage(
        "Cannot connect to the server."
      );
    } finally {
      setActionLoading(false);
    }
  };

  // =========================
  // REMOVE
  // =========================

  const removeDoctor = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to permanently remove this doctor?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setActionLoading(true);
      setMessage("");

      const response = await fetch(
        `http://localhost:5000/api/admin/doctors/${id}`,
        {
          method: "DELETE",

          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setMessage(
          data.message ||
            "Could not remove doctor."
        );

        return;
      }

      window.location.href =
        "/admin-dashboard";
    } catch (error) {
      console.error(
        "Remove doctor error:",
        error
      );

      setMessage(
        "Cannot connect to the server."
      );
    } finally {
      setActionLoading(false);
    }
  };

  // =========================
  // LOADING
  // =========================

  if (loading) {
    return (
      <main className="admin-doctor-page">
        <div className="admin-doctor-state">
          Loading doctor profile...
        </div>
      </main>
    );
  }

  // =========================
  // ERROR
  // =========================

  if (!doctor) {
    return (
      <main className="admin-doctor-page">
        <div className="admin-doctor-state">
          <h2>
            Doctor profile unavailable
          </h2>

          <p>{message}</p>

          <button
            type="button"
            onClick={() => {
              window.location.href =
                "/admin-dashboard";
            }}
          >
            Back to Admin Dashboard
          </button>
        </div>
      </main>
    );
  }

  // =========================
  // DATA
  // =========================

  const doctorName =
    doctor.user?.name || "Doctor";

  const doctorEmail =
    doctor.user?.email || "";

  const specialties =
    doctor.specialties?.length > 0
      ? doctor.specialties
      : doctor.specialty
      ? [doctor.specialty]
      : [];

  const profileImageUrl =
    getFileUrl(doctor.profileImage);

  const documents = [
    {
      label: "CV",
      path: doctor.documents?.cv,
    },
    {
      label: "Diploma / Medical Degree",
      path: doctor.documents?.diploma,
    },
    {
      label:
        "Medical Licence / Certificate",
      path: doctor.documents?.licence,
    },
  ];

  const availabilityDays = [
    ["monday", "Monday"],
    ["tuesday", "Tuesday"],
    ["wednesday", "Wednesday"],
    ["thursday", "Thursday"],
    ["friday", "Friday"],
    ["saturday", "Saturday"],
    ["sunday", "Sunday"],
  ];

  // =========================
  // JSX
  // =========================

  return (
    <main className="admin-doctor-page">
      <div className="admin-doctor-container">

        {/* BACK */}

        <button
          type="button"
          className="admin-doctor-back"
          onClick={() => {
            window.location.href =
              "/admin-dashboard";
          }}
        >
          ← Back to Admin Dashboard
        </button>

        {/* MESSAGE */}

        {message && (
          <div className="admin-doctor-message">
            {message}
          </div>
        )}

        {/* HERO */}

        <section className="admin-doctor-hero">
          <div className="admin-doctor-photo">
            {profileImageUrl ? (
              <img
                src={profileImageUrl}
                alt={doctorName}
                style={{
                  objectPosition: `center ${
                    doctor.profileImagePosition ??
                    50
                  }%`,
                }}
              />
            ) : (
              <span>
                {doctorName
                  .charAt(0)
                  .toUpperCase()}
              </span>
            )}
          </div>

          <div className="admin-doctor-identity">
            <div className="admin-doctor-specialties">
              {specialties.map(
                (specialty) => (
                  <span key={specialty}>
                    {specialty}
                  </span>
                )
              )}
            </div>

            <h1>{doctorName}</h1>

            <p>{doctorEmail}</p>

            <div className="admin-doctor-meta">
              <span>
                📍{" "}
                {doctor.location ||
                  "Location not provided"}
              </span>

              <span>
                {doctor.experience || 0}{" "}
                {Number(
                  doctor.experience
                ) === 1
                  ? "year"
                  : "years"}{" "}
                experience
              </span>
            </div>

            <span
              className={`admin-doctor-profile-status ${doctor.verificationStatus}`}
            >
              {doctor.verificationStatus}
            </span>
          </div>
        </section>

        {/* PROFESSIONAL INFO */}

        <section className="admin-doctor-section">
          <div className="admin-doctor-section-heading">
            <div>
              <h2>
                Professional Information
              </h2>

              <p>
                Information submitted by the
                doctor.
              </p>
            </div>
          </div>

          <div className="admin-doctor-info-grid">
            <div>
              <span>Full name</span>
              <strong>{doctorName}</strong>
            </div>

            <div>
              <span>Email</span>
              <strong>{doctorEmail}</strong>
            </div>

            <div>
              <span>Location</span>

              <strong>
                {doctor.location ||
                  "Not provided"}
              </strong>
            </div>

            <div>
              <span>Experience</span>

              <strong>
                {doctor.experience || 0}{" "}
                years
              </strong>
            </div>

            <div>
              <span>
                Appointment duration
              </span>

              <strong>
                {doctor.appointmentDuration ||
                  30}{" "}
                min
              </strong>
            </div>

            <div>
              <span>Account status</span>

              <strong>
                {doctor.verificationStatus}
              </strong>
            </div>
          </div>

          <div className="admin-doctor-bio-full">
            <span>Professional bio</span>

            <p>
              {doctor.bio?.trim()
                ? doctor.bio
                : "No biography provided."}
            </p>
          </div>
        </section>

        {/* DOCUMENTS */}

        <section className="admin-doctor-section">
          <div className="admin-doctor-section-heading">
            <div>
              <h2>
                Verification Documents
              </h2>

              <p>
                Review the professional
                documents submitted during
                registration.
              </p>
            </div>
          </div>

          <div className="admin-documents-grid">
            {documents.map((document) => (
              <div
                className="admin-document-card"
                key={document.label}
              >
                <div className="admin-document-icon">
                  📄
                </div>

                <div>
                  <strong>
                    {document.label}
                  </strong>

                  <span>
                    {document.path
                      ? "Document uploaded"
                      : "Not provided"}
                  </span>
                </div>

                {document.path && (
                  <a
                    href={getFileUrl(
                      document.path
                    )}
                    target="_blank"
                    rel="noreferrer"
                  >
                    View
                  </a>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* AVAILABILITY */}

        <section className="admin-doctor-section">
          <div className="admin-doctor-section-heading">
            <div>
              <h2>
                Availability
              </h2>

              <p>
                Current weekly working
                schedule.
              </p>
            </div>
          </div>

          <div className="admin-doctor-availability">
            {availabilityDays.map(
              ([day, label]) => {
                const dayData =
                  doctor.availability?.[
                    day
                  ];

                const periods =
                  dayData?.periods?.filter(
                    (period) =>
                      period.startTime &&
                      period.endTime
                  ) || [];

                return (
                  <div
                    className="admin-availability-row"
                    key={day}
                  >
                    <strong>
                      {label}
                    </strong>

                    {!dayData?.enabled ||
                    periods.length === 0 ? (
                      <span className="admin-day-off">
                        Not available
                      </span>
                    ) : (
                      <div>
                        {periods.map(
                          (
                            period,
                            index
                          ) => (
                            <span
                              className="admin-availability-time"
                              key={`${day}-${index}`}
                            >
                              {
                                period.startTime
                              }{" "}
                              -{" "}
                              {
                                period.endTime
                              }
                            </span>
                          )
                        )}
                      </div>
                    )}
                  </div>
                );
              }
            )}
          </div>
        </section>

        {/* ADMIN ACTIONS */}

        <section className="admin-doctor-actions-card">
          <div>
            <h2>Admin Actions</h2>

            <p>
              Manage this doctor's account
              status.
            </p>
          </div>

          <div className="admin-doctor-actions-buttons">
            {doctor.verificationStatus ===
              "pending" && (
              <>
                <button
                  type="button"
                  className="admin-approve-doctor"
                  onClick={approveDoctor}
                  disabled={actionLoading}
                >
                  Approve Doctor
                </button>

                <button
                  type="button"
                  className="admin-reject-doctor"
                  onClick={rejectDoctor}
                  disabled={actionLoading}
                >
                  Reject Application
                </button>
              </>
            )}

            {doctor.verificationStatus ===
              "approved" && (
              <button
                type="button"
                className="admin-remove-doctor"
                onClick={removeDoctor}
                disabled={actionLoading}
              >
                Remove Doctor
              </button>
            )}

            {doctor.verificationStatus ===
              "rejected" && (
              <span className="admin-rejected-info">
                This application has been
                rejected.
              </span>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}

export default AdminDoctorProfile;