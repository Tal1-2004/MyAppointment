import {
  useEffect,
  useRef,
  useState,
} from "react";
import "./DoctorDashboard.css";

function DoctorDashboard() {
  const user = JSON.parse(
    localStorage.getItem("user") ||
      sessionStorage.getItem("user")
  );

  const token =
    localStorage.getItem("token") ||
    sessionStorage.getItem("token");

  const [appointments, setAppointments] =
    useState([]);

  const [
    verificationStatus,
    setVerificationStatus,
  ] = useState("pending");

  const [loading, setLoading] =
    useState(true);

  const [message, setMessage] =
    useState("");

  const [doctorId, setDoctorId] =
    useState(null);

  const [clinicLocation, setClinicLocation] = useState(null);

  const [reviews, setReviews] =
    useState([]);

  const [reviewsLoading, setReviewsLoading] =
    useState(true);

  const [notifications, setNotifications] =
    useState([]);

  const [unreadCount, setUnreadCount] =
    useState(0);

  const [
    messageUnreadCount,
    setMessageUnreadCount,
  ] = useState(0);

  const [
    notificationsOpen,
    setNotificationsOpen,
  ] = useState(false);

  const [
    notificationsLoading,
    setNotificationsLoading,
  ] = useState(true);
  
  const notificationsRef = useRef(null);


  // =========================
  // LOAD APPOINTMENTS
  // =========================

  // =========================
// CLOSE NOTIFICATIONS OUTSIDE
// =========================

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        notificationsRef.current &&
        !notificationsRef.current.contains(
          event.target
        )
      ) {
        setNotificationsOpen(false);
      }
    };

    document.addEventListener(
      "mousedown",
      handleClickOutside
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleClickOutside
      );
    };
  }, []);

  useEffect(() => {
    const fetchDoctorAppointments =
      async () => {
        if (!user?.id) {
          window.location.href =
            "/doctor-login";
          return;
        }

        try {
          setLoading(true);

          const response = await fetch(
            `http://localhost:5000/api/appointments/doctor/user/${user.id}`
          );

          const data =
            await response.json();

          if (!response.ok) {
            setMessage(
              data.message ||
                "Could not load appointments."
            );
            return;
          }

          setAppointments(
            data.appointments || []
          );

          setVerificationStatus(
            data.doctor?.verificationStatus ||
              "pending"
          );

          setDoctorId(
            data.doctor?.id || null
          );
          setClinicLocation({
            clinicName: data.doctor?.clinicName || "",
            clinicAddress: data.doctor?.clinicAddress || "",
            clinicLatitude: data.doctor?.clinicLatitude ?? null,
            clinicLongitude: data.doctor?.clinicLongitude ?? null,
          });
        } catch (error) {
          console.error(
            "Load doctor appointments error:",
            error
          );
          

          setMessage(
            "Cannot load appointments from the server."
          );
        } finally {
          setLoading(false);
        }
      };

    fetchDoctorAppointments();
  }, [user?.id]);

  // =========================
// LOAD DOCTOR REVIEWS
// =========================

  useEffect(() => {
    const fetchDoctorReviews = async () => {
      if (!doctorId) {
        setReviewsLoading(false);
        return;
      }

      try {
        setReviewsLoading(true);

        const response = await fetch(
          `http://localhost:5000/api/reviews/doctor/${doctorId}`
        );

        const data = await response.json();

        if (!response.ok) {
          console.error(
            "Load doctor reviews error:",
            data.message
          );

          setReviews([]);
          return;
        }

        setReviews(
          Array.isArray(data) ? data : []
        );
      } catch (error) {
        console.error(
          "Load doctor reviews error:",
          error
        );

        setReviews([]);
      } finally {
        setReviewsLoading(false);
      }
    };

    fetchDoctorReviews();
  }, [doctorId]);

  // =========================
  // LOAD NOTIFICATIONS
  // =========================

  useEffect(() => {
  if (!token) {
    setNotificationsLoading(false);
    return;
  }

  let active = true;
  let requestRunning = false;

  const fetchNotifications = async (initialLoad = false) => {
    if (requestRunning) return;

    requestRunning = true;

    try {
      if (initialLoad) {
        setNotificationsLoading(true);
      }

      const response = await fetch(
        "http://localhost:5000/api/notifications/doctor",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) return;

      const data = await response.json();

      if (active) {
        setNotifications(data.notifications || []);
        setUnreadCount(data.unreadCount || 0);
      }
    } catch (error) {
      console.error("Load notifications error:", error);
    } finally {
      requestRunning = false;

      if (active && initialLoad) {
        setNotificationsLoading(false);
      }
    }
  };

  fetchNotifications(true);

  const interval = setInterval(() => {
    if (!document.hidden) {
      fetchNotifications();
    }
  }, 10000);

  return () => {
    active = false;
    clearInterval(interval);
  };
}, [token]);

  // =========================
// LOAD UNREAD MESSAGES
// =========================

useEffect(() => {
  if (!token) return;

  let active = true;

  const fetchUnreadMessages = async () => {
    try {
      const response = await fetch(
        "http://localhost:5000/api/messages/conversations",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        return;
      }

      const data = await response.json();

      const totalUnread = (
        data.conversations || []
      ).reduce(
        (total, conversation) =>
          total + Number(conversation.unreadCount || 0),
        0
      );

      if (active) {
        setMessageUnreadCount(totalUnread);
      }
    } catch (error) {
      console.error(
        "Load unread messages error:",
        error
      );
    }
  };

  fetchUnreadMessages();

  const interval = setInterval(
    fetchUnreadMessages,
    10000
  );

  return () => {
    active = false;
    clearInterval(interval);
  };
}, [token]);
  // =========================
  // DATE HELPERS
  // =========================

  const getLocalDateString = (
    dateValue
  ) => {
    const date = new Date(dateValue);

    const year = date.getFullYear();

    const month = String(
      date.getMonth() + 1
    ).padStart(2, "0");

    const day = String(
      date.getDate()
    ).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  const todayString =
    getLocalDateString(new Date());

  // =========================
  // APPOINTMENT STATISTICS
  // =========================

  const todayAppointments =
    appointments.filter(
      (appointment) =>
        getLocalDateString(
          appointment.date
        ) === todayString &&
        appointment.status !==
          "cancelled"
    );

  const upcomingAppointments =
    appointments.filter(
      (appointment) =>
        getLocalDateString(
          appointment.date
        ) >= todayString &&
        appointment.status ===
          "upcoming"
    );

  const uniquePatientIds = new Set(
    appointments
      .map(
        (appointment) =>
          appointment.patient?._id
      )
      .filter(Boolean)
  );

    const totalPatients =
    uniquePatientIds.size;

  // =========================
  // REVIEW STATISTICS
  // =========================

  const totalReviews = reviews.length;

  const averageRating =
    totalReviews > 0
      ? (
          reviews.reduce(
            (total, review) =>
              total + Number(review.rating),
            0
          ) / totalReviews
        ).toFixed(1)
      : "0.0";

  const dashboardAppointments =
    upcomingAppointments.slice(0, 3);


  // =========================
  // FORMAT DATES
  // =========================

  const formatAppointmentDate = (
      dateValue
    ) => {
      return new Date(
        dateValue
      ).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      });
    };

  const formatNotificationTime = (
    dateValue
  ) => {
    const date = new Date(dateValue);

    return date.toLocaleString(
      "en-GB",
      {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      }
    );
  };

  // =========================
  // UPDATE APPOINTMENT STATUS
  // =========================

  const updateAppointmentStatus =
    async (id, status) => {
      try {
        const response = await fetch(
          `http://localhost:5000/api/appointments/${id}/status`,
          {
            method: "PATCH",

            headers: {
              "Content-Type":
                "application/json",

              Authorization:
                `Bearer ${token}`,
            },

            body: JSON.stringify({
              status,
            }),
          }
        );

        const data =
          await response.json();

        if (!response.ok) {
          setMessage(
            data.message ||
              "Could not update appointment."
          );
          return;
        }

        setAppointments((current) =>
          current.map(
            (appointment) =>
              appointment._id === id
                ? {
                    ...appointment,
                    status:
                      data.appointment
                        .status,
                  }
                : appointment
          )
        );

        if (status === "completed") {
          setMessage(
            "Appointment marked as completed."
          );
        } else if (
          status === "delayed"
        ) {
          setMessage(
            "Appointment marked as delayed."
          );
        } else if (
          status === "cancelled"
        ) {
          setMessage(
            "Appointment cancelled successfully."
          );
        }
      } catch (error) {
        console.error(
          "Update appointment status error:",
          error
        );

        setMessage(
          "Cannot connect to the server."
        );
      }
    };

  // =========================
  // MARK NOTIFICATION AS READ
  // =========================

  const markNotificationAsRead =
    async (notificationId) => {
      const currentNotification =
        notifications.find(
          (notification) =>
            notification._id ===
            notificationId
        );

      if (
        !currentNotification ||
        currentNotification.isRead
      ) {
        return;
      }

      try {
        const response = await fetch(
          `http://localhost:5000/api/notifications/${notificationId}/read`,
          {
            method: "PATCH",

            headers: {
              Authorization:
                `Bearer ${token}`,
            },
          }
        );

        const data =
          await response.json();

        if (!response.ok) {
          setMessage(
            data.message ||
              "Could not update notification."
          );
          return;
        }

        setNotifications((current) =>
          current.map(
            (notification) =>
              notification._id ===
              notificationId
                ? {
                    ...notification,
                    isRead: true,
                  }
                : notification
          )
        );

        setUnreadCount((current) =>
          Math.max(0, current - 1)
        );
      } catch (error) {
        console.error(
          "Mark notification read error:",
          error
        );
      }
    };

  // =========================
  // MARK ALL AS READ
  // =========================

  const markAllNotificationsAsRead =
    async () => {
      try {
        const response = await fetch(
          "http://localhost:5000/api/notifications/read-all",
          {
            method: "PATCH",

            headers: {
              Authorization:
                `Bearer ${token}`,
            },
          }
        );

        const data =
          await response.json();

        if (!response.ok) {
          setMessage(
            data.message ||
              "Could not update notifications."
          );
          return;
        }

        setNotifications((current) =>
          current.map(
            (notification) => ({
              ...notification,
              isRead: true,
            })
          )
        );

        setUnreadCount(0);
      } catch (error) {
        console.error(
          "Mark all notifications read error:",
          error
        );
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
  // CLINIC LOCATION REMINDER
  // =========================

  const showClinicReminder =
    !loading &&
    verificationStatus === "approved" &&
    clinicLocation !== null &&
    (
      !clinicLocation.clinicName.trim() ||
      !clinicLocation.clinicAddress.trim() ||
      clinicLocation.clinicLatitude === null ||
      clinicLocation.clinicLongitude === null
    );

  // =========================
  // VERIFICATION TEXT
  // =========================

  const verificationText =
    verificationStatus === "approved"
      ? "Approved"
      : verificationStatus ===
        "rejected"
      ? "Rejected"
      : "Pending";

  // =========================
  // JSX
  // =========================

  return (
    <div className="doctor-dashboard">

      {/* SIDEBAR */}

      <aside className="doctor-sidebar">
        <div className="doctor-sidebar-logo">
          <img
            src="/Designer.png"
            alt="MyAppointment logo"
          />

          <span>MyAppointment</span>
        </div>

        <nav className="doctor-dashboard-nav">
          <button
            type="button"
            className="active"
          >
            🏠 Dashboard
          </button>

          <button
            type="button"
            onClick={() => {
              window.location.href =
                "/doctor-appointments";
            }}
          >
            📅 Appointments
          </button>

          <button
            type="button"
            className="doctor-messages-nav-button"
            onClick={() => {
              window.location.href =
                "/messages";
            }}
          >
            <span>
              💬 Patient Messages
            </span>

            {messageUnreadCount > 0 && (
              <span className="doctor-messages-count">
                {messageUnreadCount > 9
                  ? "9+"
                  : messageUnreadCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              window.location.href =
                "/doctor-availability";
            }}
          >
            🕒 Availability
          </button>

          <button
            type="button"
            onClick={() => {
              window.location.href =
                "/doctor-profile";
            }}
          >
            👤 My Profile
          </button>

          <button
              type="button"
              onClick={() => {
                window.location.href = "/doctor-settings";
              }}
            >
              ⚙ Settings
            </button>
        </nav>

        <button
          type="button"
          className="doctor-logout"
          onClick={handleLogout}
        >
          Log out
        </button>
      </aside>

      {/* MAIN CONTENT */}

      <main className="doctor-dashboard-content">

        {/* HEADER */}

        <header className="doctor-dashboard-header">
          <div>
            <p>Doctor Dashboard</p>

            <h1>
              Welcome back,{" "}
              {user?.name || "Doctor"}
            </h1>

            <span>
              Here's an overview of your
              practice.
            </span>
          </div>

          <div className="doctor-dashboard-header-actions">

            {/* NOTIFICATIONS */}

            <div
                className="doctor-notifications-wrapper"
                ref={notificationsRef}
              >
              <button
                type="button"
                className="doctor-notification-button"
                onClick={() =>
                  setNotificationsOpen(
                    (current) =>
                      !current
                  )
                }
              >
                <span className="notification-bell">
                  🔔
                </span>

                {unreadCount > 0 && (
                  <span className="notification-count">
                    {unreadCount > 9
                      ? "9+"
                      : unreadCount}
                  </span>
                )}
              </button>

              {notificationsOpen && (
                <div className="doctor-notifications-panel">

                  {/* PANEL HEADER */}

                  <div className="notifications-panel-header">
                    <div>
                      <h3>
                        Notifications
                      </h3>

                      <span>
                        {unreadCount} unread
                      </span>
                    </div>

                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={
                          markAllNotificationsAsRead
                        }
                      >
                        Mark all as read
                      </button>
                    )}
                  </div>

                  {/* LIST */}

                  <div className="notifications-list">
                    {notificationsLoading ? (
                      <div className="notifications-empty">
                        Loading
                        notifications...
                      </div>
                    ) : notifications.length ===
                      0 ? (
                      <div className="notifications-empty">
                        <span>🔔</span>

                        <strong>
                          No notifications
                        </strong>

                        <p>
                          New appointment
                          notifications will
                          appear here.
                        </p>
                      </div>
                    ) : (
                      notifications.map(
                        (notification) => (
                          <button
                            key={
                              notification._id
                            }
                            type="button"
                            className={
                              notification.isRead
                                ? "notification-item"
                                : "notification-item notification-unread"
                            }
                            onClick={async () => {
                                await markNotificationAsRead(
                                  notification._id
                                );

                                const appointmentId =
                                  notification.appointment?._id ||
                                  notification.appointment;

                                if (appointmentId) {
                                  window.location.href =
                                    `/doctor-appointments?appointment=${appointmentId}`;
                                }
                              }}
                          >
                            <span className="notification-item-icon">
                              {notification.type ===
                              "appointment_cancelled"
                                ? "✕"
                                : notification.type ===
                                  "appointment_delayed"
                                ? "🕒"
                                : "📅"}
                            </span>

                            <span className="notification-item-content">
                              <strong>
                                {
                                  notification.title
                                }
                              </strong>

                              <p>
                                {
                                  notification.message
                                }
                              </p>

                              <small>
                                {formatNotificationTime(
                                  notification.createdAt
                                )}
                              </small>
                            </span>

                            {!notification.isRead && (
                              <span className="notification-unread-dot" />
                            )}
                          </button>
                        )
                      )
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* USER */}

            <button
              type="button"
              className="doctor-dashboard-user"
              onClick={() => {
                window.location.href = "/doctor-profile";
              }}
              title="View profile"
            >
              <div className="dashboard-avatar">
                {user?.name
                  ?.charAt(0)
                  .toUpperCase() || "D"}
              </div>

              <div>
                <strong>
                  {user?.name || "Doctor"}
                </strong>

                <span>Doctor</span>
              </div>
            </button>
          </div>
        </header>

        {/* MESSAGE */}

        {message && (
          <div className="dashboard-error">
            <span>⚠</span>
            {message}
          </div>
        )}

        {/* VERIFICATION */}

        <section
          className={`verification-card verification-${verificationStatus}`}
         >
          <div>
            <span className="verification-icon">
              {verificationStatus ===
              "approved"
                ? "✓"
                : verificationStatus ===
                  "rejected"
                ? "×"
                : "!"}
            </span>
          </div>

          <div>
            <h3>Profile verification</h3>

            <p>
              {verificationStatus ===
              "approved"
                ? "Your doctor profile has been verified and is visible to patients."
                : verificationStatus ===
                  "rejected"
                ? "Your verification was rejected. Please review your professional documents."
                : "Your professional documents have been submitted and are waiting for verification."}
            </p>
          </div>

          <span className="verification-status">
            {verificationText}
          </span>
        </section>

        {/* CLINIC LOCATION REMINDER */}

      {showClinicReminder && (
        <section className="clinic-location-reminder">
          <div className="clinic-reminder-icon">
            📍
          </div>

          <div className="clinic-reminder-content">
            <h3>Complete your clinic location</h3>

            <p>
              Your clinic location is incomplete.
              Add your clinic name, address and map
              location so patients can find you easily.
            </p>
          </div>

          <button
            type="button"
            className="clinic-reminder-button"
            onClick={() => {
              window.location.href = "/doctor-profile?edit=clinic";
            }}
          >
            Complete Clinic Location →
          </button>
        </section>
      )}

        {/* STATISTICS */}

        <section className="doctor-stats">
          <div className="doctor-stat-card">
            <span>📅</span>

            <div>
              <p>Today's Appointments</p>

              <h2>
                {loading
                  ? "..."
                  : todayAppointments.length}
              </h2>
            </div>
          </div>

          <div className="doctor-stat-card">
            <span>🕒</span>

            <div>
              <p>Upcoming</p>

              <h2>
                {loading
                  ? "..."
                  : upcomingAppointments.length}
              </h2>
            </div>
          </div>

          <div className="doctor-stat-card">
            <span>👥</span>

            <div>
              <p>Total Patients</p>

              <h2>
                {loading
                  ? "..."
                  : totalPatients}
              </h2>
            </div>
          </div>

          <div className="doctor-stat-card">
            <span>⭐</span>

            <div>
              <p>Average Rating</p>

              <h2>
                {reviewsLoading
                  ? "..."
                  : averageRating}
              </h2>

              <small>
                {reviewsLoading
                  ? "Loading reviews..."
                  : totalReviews === 1
                  ? "1 review"
                  : `${totalReviews} reviews`}
              </small>
            </div>
          </div>
        </section>

        {/* APPOINTMENTS */}

        <section className="dashboard-section">
          <div className="dashboard-section-header">
            <div>
              <h2>
                Upcoming Appointments
              </h2>

              <p>
                Your next scheduled
                patient visits.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                window.location.href =
                  "/doctor-appointments";
              }}
            >
              View All
            </button>
          </div>

          {loading ? (
            <div className="empty-appointments">
              <div>⏳</div>

              <h3>
                Loading appointments...
              </h3>
            </div>
          ) : dashboardAppointments.length ===
            0 ? (
            <div className="empty-appointments">
              <div>📅</div>

              <h3>
                No upcoming appointments
              </h3>

              <p>
                New appointments from
                patients will appear here.
              </p>
            </div>
          ) : (
            <div className="dashboard-appointments-list">
              {dashboardAppointments.map(
                (appointment) => (
                  <article
                    className="dashboard-appointment-card"
                    key={
                      appointment._id
                    }
                  >
                    {/* PATIENT */}

                    <div className="appointment-patient">
                      <div className="patient-avatar">
                        {appointment.patient
                          ?.name
                          ?.charAt(0)
                          .toUpperCase() ||
                          "P"}
                      </div>

                      <div>
                        <strong>
                          {appointment
                            .patient?.name ||
                            "Patient"}
                        </strong>

                        <span>
                          {appointment
                            .patient?.email ||
                            "No email"}
                        </span>
                      </div>
                    </div>

                    {/* DETAILS */}

              <div className="appointment-details">

                <div>
                  <span className="detail-label">
                    Time
                  </span>

                  <strong>
                    {appointment.time}
                  </strong>
                </div>

                <div>
                  <span className="detail-label">
                    Date
                  </span>

                  <strong>
                    {formatAppointmentDate(
                      appointment.date
                    )}
                  </strong>
                </div>

                <div>
                  <span className="detail-label">
                    Status
                  </span>

                  <span
                    className={`appointment-status appointment-status-${appointment.status}`}
                  >
                    {appointment.status}
                  </span>
                </div>

              </div>

                    {/* REASON */}

                    <div className="appointment-reason">
                      <span className="detail-label">
                        Reason for visit
                      </span>

                      <p>
                        {appointment.reason?.trim()
                          ? appointment.reason
                          : "No reason was provided by the patient."}
                      </p>
                    </div>

                    {/* ACTIONS */}

                    <div className="doctor-appointment-actions">
                      <button
                        type="button"
                        className="complete-appointment-btn"
                        onClick={() =>
                          updateAppointmentStatus(
                            appointment._id,
                            "completed"
                          )
                        }
                      >
                        ✓ Mark Completed
                      </button>

                      <button
                        type="button"
                        className="delay-appointment-btn"
                        onClick={() =>
                          updateAppointmentStatus(
                            appointment._id,
                            "delayed"
                          )
                        }
                      >
                        🕒 Mark Delayed
                      </button>
                    </div>
                  </article>
                )
              )}
            </div>
          )}
        </section>

        {/* QUICK ACTIONS */}

        <section className="dashboard-section">
          <div className="dashboard-section-header">
            <div>
              <h2>Quick Actions</h2>

              <p>
                Manage your doctor profile
                and schedule.
              </p>
            </div>
          </div>

          <div className="doctor-quick-actions">
            <button
              type="button"
              onClick={() => {
                window.location.href =
                  "/doctor-availability";
              }}
            >
              <span>🕒</span>

              <div>
                <strong>
                  Manage Availability
                </strong>

                <p>
                  Set your available days
                  and hours.
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                window.location.href =
                  "/doctor-profile";
              }}
            >
              <span>👤</span>

              <div>
                <strong>
                  Edit Profile
                </strong>

                <p>
                  Update your professional
                  information.
                </p>
              </div>
            </button>
             <button
                  type="button"
                  onClick={() => {
                    window.location.href =
                      "/messages";
                  }}
                >
                  <span>💬</span>

                  <div>
                    <strong>
                      Patient Messages
                    </strong>

                    <p>
                      View and reply to messages from
                      your patients.
                    </p>
                  </div>
                </button>
          </div>
        </section>
      </main>
    </div>
  );
}

export default DoctorDashboard;