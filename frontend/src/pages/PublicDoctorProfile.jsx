import {
  useEffect,
  useState,
} from "react";

import { useParams } from "react-router";

import {
  MapContainer,
  TileLayer,
  Marker,
} from "react-leaflet";

import "leaflet/dist/leaflet.css";
import "./PublicDoctorProfile.css";

function PublicDoctorProfile() {
  const { userId } = useParams();

  const [doctor, setDoctor] =
    useState(null);

  const [reviews, setReviews] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [message, setMessage] =
    useState("");

  // =========================
  // LOAD DOCTOR PROFILE
  // =========================

  useEffect(() => {
    const fetchDoctorProfile =
      async () => {
        try {
          setLoading(true);

          const response = await fetch(
            `http://localhost:5000/api/doctors/profile/${userId}`
          );

          const data =
            await response.json();

          if (!response.ok) {
            setMessage(
              data.message ||
                "Could not load doctor profile."
            );

            return;
          }

          setDoctor(data.doctor);

          setReviews(
            data.reviews || []
          );
        } catch (error) {
          console.error(
            "Load public doctor profile error:",
            error
          );

          setMessage(
            "Cannot connect to the server."
          );
        } finally {
          setLoading(false);
        }
      };

    fetchDoctorProfile();
  }, [userId]);

  // =========================
  // BOOK APPOINTMENT
  // =========================

  const handleBook = () => {
    const loggedInUser = JSON.parse(
      localStorage.getItem("user") ||
        sessionStorage.getItem("user") ||
        "null"
    );

    if (!loggedInUser) {
      window.location.href = "/login";
      return;
    }

    sessionStorage.setItem(
      "selectedDoctor",
      JSON.stringify({
        id: doctor._id,
        name: doctor.user?.name || "Doctor",

        specialties:
          doctor.specialties?.length
            ? doctor.specialties
            : [doctor.specialty],

        location: doctor.location || "",
      })
    );

    window.location.href =
      "/book-appointment";
  };

  // =========================
// MESSAGE DOCTOR
// =========================

const [messageError, setMessageError] = useState("");
const [openingChat, setOpeningChat] = useState(false);

const handleMessageDoctor = async () => {
  const loggedInUser = JSON.parse(
    localStorage.getItem("user") ||
      sessionStorage.getItem("user") ||
      "null"
  );

  const token =
    localStorage.getItem("token") ||
    sessionStorage.getItem("token");

  if (!loggedInUser || !token) {
    window.location.href = "/login";
    return;
  }

  if (loggedInUser.role !== "patient") {
    setMessageError("Only patients can message doctors.");
    return;
  }

  try {
    setOpeningChat(true);
    setMessageError("");

    const response = await fetch(
      "http://localhost:5000/api/messages/conversations",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data = await response.json();

    if (!response.ok) {
      setMessageError(
        data.message || "Could not load conversations."
      );
      return;
    }

    const conversation = (data.conversations || []).find(
      (item) =>
        String(item.doctor?._id) === String(doctor._id)
    );

    if (!conversation) {
      setMessageError(
        "Book an appointment with this doctor before sending a message."
      );
      return;
    }

    sessionStorage.setItem(
      "selectedConversationId",
      conversation._id
    );

    window.location.href = "/messages";
  } catch (error) {
    console.error("Open doctor chat error:", error);
    setMessageError("Cannot connect to the server.");
  } finally {
    setOpeningChat(false);
  }
};

  // =========================
  // REVIEW DATE
  // =========================

  const formatReviewDate = (
    dateValue
  ) => {
    return new Date(
      dateValue
    ).toLocaleDateString(
      "en-GB",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }
    );
  };

  const availabilityDays = [
  ["monday", "Monday"],
  ["tuesday", "Tuesday"],
  ["wednesday", "Wednesday"],
  ["thursday", "Thursday"],
  ["friday", "Friday"],
  ["saturday", "Saturday"],
  ["sunday", "Sunday"],
];

const availableDays = availabilityDays.filter(
  ([day]) =>
    doctor?.availability?.[day]?.enabled &&
    doctor?.availability?.[day]?.periods?.some(
      (period) =>
        period.startTime &&
        period.endTime
    )
);

  // =========================
  // LOADING
  // =========================

  if (loading) {
    return (
      <main className="public-doctor-profile-page">
        <div className="public-profile-state">
          <h2>
            Loading doctor profile...
          </h2>
        </div>
      </main>
    );
  }

  // =========================
  // ERROR
  // =========================

  if (message || !doctor) {
    return (
      <main className="public-doctor-profile-page">
        <div className="public-profile-state">
          <h2>
            Doctor profile unavailable
          </h2>

          <p>{message}</p>

          <button
            type="button"
            onClick={() => {
              window.location.href =
                "/doctors";
            }}
          >
            Back to Doctors
          </button>
        </div>
      </main>
    );
  }

  const doctorName =
    doctor.user?.name ||
    "Doctor";

  const specialties =
    Array.isArray(
      doctor.specialties
    ) &&
    doctor.specialties.length > 0
      ? doctor.specialties
      : doctor.specialty
      ? [doctor.specialty]
      : [];

  return (
    <main className="public-doctor-profile-page">
      <div className="public-doctor-profile-container">

        {/* BACK */}

        <button
          type="button"
          className="public-profile-back"
          onClick={() => {
            window.location.href =
              "/doctors";
          }}
        >
          ← Back to Doctors
        </button>

        {/* PROFILE */}

        <section className="public-doctor-profile-card">

          <div className="public-profile-avatar">
            {doctor.profileImage ? (
              <img
                src={`http://localhost:5000/${doctor.profileImage
                  .replaceAll("\\", "/")
                  .replace(/^\/+/, "")}`}
                alt={doctorName}
                style={{
                  objectPosition: `center ${
                    doctor.profileImagePosition ?? 50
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

          <div className="public-profile-main">

            <div className="public-profile-specialties">
              {specialties.map(
                (specialty) => (
                  <span
                    key={specialty}
                  >
                    {specialty}
                  </span>
                )
              )}
            </div>

            <h1>{doctorName}</h1>

            <p className="public-profile-location">
              📍{" "}
              {doctor.location ||
                "Location not provided"}
            </p>

            <p className="public-profile-experience">
              {doctor.experience || 0}{" "}
              {Number(
                doctor.experience
              ) === 1
                ? "year"
                : "years"}{" "}
              of experience
            </p>

            {/* RATING */}

            <div className="public-profile-rating">
              <span>★</span>

              <strong>
                {Number(
                  doctor.averageRating ||
                    0
                ).toFixed(1)}
              </strong>

              <small>
                (
                {doctor.reviewCount ||
                  0}{" "}
                {doctor.reviewCount ===
                1
                  ? "review"
                  : "reviews"}
                )
              </small>
            </div>

            <p className="public-profile-verified">
              ● Verified doctor
            </p>

            <div className="public-profile-actions">
              <button
                type="button"
                className="public-profile-book"
                onClick={handleBook}
              >
                Book Appointment
              </button>

              <button
                type="button"
                className="public-profile-message-btn"
                onClick={handleMessageDoctor}
                disabled={openingChat}
              >
                {openingChat ? "Opening..." : "Message Doctor"}
              </button>
            </div>

            {messageError && (
              <p className="public-profile-message-error" role="alert">
                {messageError}
              </p>
            )}

          </div>
        </section>

        {/* ABOUT */}

        <section className="public-profile-section">
          <h2>About</h2>

          <p>
            {doctor.bio?.trim()
              ? doctor.bio
              : "No biography has been provided yet."}
          </p>
        </section>

        {/* CLINIC LOCATION */}

        {doctor.clinicName ||
        doctor.clinicAddress ||
        (doctor.clinicLatitude != null &&
          doctor.clinicLongitude != null) ? (
          <section className="public-profile-section public-clinic-section">
            <div className="public-clinic-heading">
              <div>
                <h2>Clinic Location</h2>

                <p>
                  Location for your appointment with this doctor.
                </p>
              </div>
            </div>

            <div className="public-clinic-info">
              {doctor.clinicName && (
                <div className="public-clinic-detail">
                  <span>🏥</span>

                  <div>
                    <small>Clinic</small>
                    <strong>
                      {doctor.clinicName}
                    </strong>
                  </div>
                </div>
              )}

              {doctor.clinicAddress && (
                <div className="public-clinic-detail">
                  <span>📍</span>

                  <div>
                    <small>Address</small>
                    <strong>
                      {doctor.clinicAddress}
                    </strong>
                  </div>
                </div>
              )}
            </div>

            {doctor.clinicLatitude != null &&
              doctor.clinicLongitude != null && (
                <>
                  <div className="public-clinic-map">
                    <MapContainer
                      center={[
                        Number(
                          doctor.clinicLatitude
                        ),
                        Number(
                          doctor.clinicLongitude
                        ),
                      ]}
                      zoom={16}
                      style={{
                        height: "320px",
                        width: "100%",
                      }}
                      dragging={false}
                      touchZoom={false}
                      doubleClickZoom={false}
                      scrollWheelZoom={false}
                      boxZoom={false}
                      keyboard={false}
                      zoomControl={false}
                    >
                      <TileLayer
                        attribution='&copy; OpenStreetMap contributors'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      />

                      <Marker
                        position={[
                          Number(
                            doctor.clinicLatitude
                          ),
                          Number(
                            doctor.clinicLongitude
                          ),
                        ]}
                      />
                    </MapContainer>
                  </div>

                  <a
                    className="public-get-directions"
                    href={`https://www.google.com/maps/dir/?api=1&destination=${doctor.clinicLatitude},${doctor.clinicLongitude}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Get Directions ↗
                  </a>
                </>
              )}
          </section>
        ) : null}

        {/* AVAILABILITY */}

          <section className="public-profile-section">
            <div className="public-availability-heading">
              <div>
                <h2>Availability</h2>

                <p>
                  Regular appointment hours for this doctor.
                </p>
              </div>

              <div className="public-duration-badge">
                ⏱ {doctor.appointmentDuration || 30} min appointments
              </div>
            </div>

            {availableDays.length === 0 ? (
              <div className="public-no-availability">
                No availability has been provided yet.
              </div>
            ) : (
              <div className="public-availability-list">
                {availableDays.map(([day, label]) => (
                  <div
                    className="public-availability-row"
                    key={day}
                  >
                    <strong>{label}</strong>

                    <div className="public-availability-periods">
                      {doctor.availability[
                        day
                      ].periods
                        .filter(
                          (period) =>
                            period.startTime &&
                            period.endTime
                        )
                        .map((period, index) => (
                          <span
                            key={`${day}-${index}`}
                          >
                            {period.startTime} -{" "}
                            {period.endTime}
                          </span>
                        ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

        {/* REVIEWS */}

        <section className="public-profile-section">

          <div className="public-reviews-heading">
            <div>
              <h2>
                Patient Reviews
              </h2>

              <p>
                Feedback from patients
                after completed appointments.
              </p>
            </div>

            <div className="public-reviews-summary">
              <span>★</span>

              <strong>
                {Number(
                  doctor.averageRating ||
                    0
                ).toFixed(1)}
              </strong>

              <small>
                {doctor.reviewCount ||
                  0}{" "}
                {doctor.reviewCount ===
                1
                  ? "review"
                  : "reviews"}
              </small>
            </div>
          </div>

          {reviews.length === 0 ? (
            <div className="public-no-reviews">
              <span>☆</span>

              <h3>
                No reviews yet
              </h3>

              <p>
                This doctor has not
                received any patient
                reviews yet.
              </p>
            </div>
          ) : (
            <div className="public-reviews-list">
              {reviews.map(
                (review) => (
                  <article
                    className="public-review-card"
                    key={review._id}
                  >

                    <div className="public-review-top">
                      <div className="public-review-patient">

                        <div className="public-review-avatar">
                          {review.patient
                            ?.name
                            ?.charAt(0)
                            .toUpperCase() ||
                            "P"}
                        </div>

                        <div>
                          <strong>
                            {review.patient
                              ?.name ||
                              "Patient"}
                          </strong>

                          <span>
                            {formatReviewDate(
                              review.createdAt
                            )}
                          </span>
                        </div>
                      </div>

                      <div className="public-review-stars">
                        {[1, 2, 3, 4, 5].map(
                          (star) => (
                            <span
                              key={star}
                              className={
                                star <=
                                review.rating
                                  ? "active"
                                  : ""
                              }
                            >
                              ★
                            </span>
                          )
                        )}
                      </div>
                    </div>

                    <p className="public-review-comment">
                      {review.comment}
                    </p>

                  </article>
                )
              )}
            </div>
          )}

        </section>
      </div>
    </main>
  );
}

export default PublicDoctorProfile;