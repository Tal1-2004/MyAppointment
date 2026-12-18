
import { useEffect, useRef, useState } from "react";
import "./DoctorAppointments.css";

const API_URL = "http://localhost:5000";

const getStoredUser = () => {
  try {
    return JSON.parse(
      localStorage.getItem("user") ||
        sessionStorage.getItem("user") ||
        "null"
    );
  } catch {
    return null;
  }
};

function DoctorAppointments() {
  const user = getStoredUser();

  const token =
    localStorage.getItem("token") ||
    sessionStorage.getItem("token");

  const params = new URLSearchParams(window.location.search);
  const highlightedAppointmentId = params.get("appointment");

  const [appointments, setAppointments] = useState([]);
  const [activeFilter, setActiveFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [openingChatId, setOpeningChatId] = useState(null);

  // Prevent polling from overwriting an in-progress status update.
  const updatingRef = useRef(false);
  const appointmentsRequestRef = useRef(false);

  // =========================
  // LOAD APPOINTMENTS
  // AUTO REFRESH EVERY 10 SECONDS
  // =========================

  useEffect(() => {
    if (!user?.id) {
      window.location.href = "/doctor-login";
      return;
    }

    let active = true;
    let requestRunning = false;
    let controller = null;

    const fetchAppointments = async (initialLoad = false) => {
      if (requestRunning || updatingRef.current) return;

      requestRunning = true;
      appointmentsRequestRef.current = true;

      const requestController = new AbortController();
      controller = requestController;

      try {
        if (initialLoad) {
          setLoading(true);
          setMessage("");
        }

        const response = await fetch(
          `${API_URL}/api/appointments/doctor/user/${user.id}`,
          { signal: requestController.signal }
        );

        const data = await response.json();

        if (!response.ok) {
          if (initialLoad && active) {
            setMessage(
              data.message || "Could not load appointments."
            );
          }
          return;
        }

        if (active && !updatingRef.current) {
          setAppointments(data.appointments || []);
        }
      } catch (error) {
        if (error.name !== "AbortError") {
          console.error("Load appointments error:", error);

          if (initialLoad && active) {
            setMessage("Cannot connect to the server.");
          }
        }
      } finally {
        requestRunning = false;
        appointmentsRequestRef.current = false;

        if (active && initialLoad) {
          setLoading(false);
        }
      }
    };

    fetchAppointments(true);

    const interval = setInterval(() => {
      if (!document.hidden && !updatingRef.current) {
        fetchAppointments();
      }
    }, 10000);

    return () => {
      active = false;
      clearInterval(interval);
      controller?.abort();
    };
  }, [user?.id]);

  // =========================
  // HIGHLIGHT APPOINTMENT
  // =========================

  useEffect(() => {
    if (loading || !highlightedAppointmentId) return;

    setActiveFilter("all");

    const timer = setTimeout(() => {
      const element = document.getElementById(
        `appointment-${highlightedAppointmentId}`
      );

      element?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }, 100);

    return () => clearTimeout(timer);
  }, [loading, highlightedAppointmentId]);

  // =========================
  // UPDATE APPOINTMENT STATUS
  // =========================

  const updateAppointmentStatus = async (id, status) => {
    if (updatingRef.current) return;

    updatingRef.current = true;

    try {
      setUpdatingId(id);
      setMessage("");

      const response = await fetch(
        `${API_URL}/api/appointments/${id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setMessage(
          data.message || "Could not update appointment."
        );
        return;
      }

      setAppointments((current) =>
        current.map((appointment) =>
          appointment._id === id
            ? {
                ...appointment,
                status: data.appointment.status,
              }
            : appointment
        )
      );

      if (status === "completed") {
        setMessage("Appointment marked as completed.");
      } else if (status === "delayed") {
        setMessage("Appointment marked as delayed.");
      } else if (status === "cancelled") {
        setMessage("Appointment cancelled successfully.");
      }
    } catch (error) {
      console.error("Update appointment error:", error);
      setMessage("Cannot connect to the server.");
    } finally {
      updatingRef.current = false;
      setUpdatingId(null);
    }
  };

  // =========================
  // MESSAGE PATIENT
  // =========================

  const openPatientChat = async (appointmentId) => {
    try {
      setOpeningChatId(appointmentId);
      setMessage("");

      const response = await fetch(
        `${API_URL}/api/messages/conversations`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ appointmentId }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setMessage(
          data.message || "Could not open conversation."
        );
        return;
      }

      if (data.conversation?._id) {
        sessionStorage.setItem(
          "selectedConversationId",
          data.conversation._id
        );
      }

      window.location.href = "/messages";
    } catch (error) {
      console.error("Open patient chat error:", error);
      setMessage("Cannot connect to the server.");
    } finally {
      setOpeningChatId(null);
    }
  };

  // =========================
  // FILTERS
  // =========================

  const filteredAppointments =
    activeFilter === "all"
      ? appointments
      : appointments.filter(
          (appointment) => appointment.status === activeFilter
        );

  const getCount = (status) => {
    if (status === "all") return appointments.length;

    return appointments.filter(
      (appointment) => appointment.status === status
    ).length;
  };

  // =========================
  // DATE HELPERS
  // =========================

  const formatDate = (dateValue) =>
    new Date(dateValue).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });

  const getLocalDateKey = (dateValue) => {
    const date = new Date(dateValue);

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  const getDateLabel = (dateValue) => {
    const dateKey = getLocalDateKey(dateValue);
    const today = new Date();
    const tomorrow = new Date();

    tomorrow.setDate(today.getDate() + 1);

    if (dateKey === getLocalDateKey(today)) return "Today";
    if (dateKey === getLocalDateKey(tomorrow)) return "Tomorrow";

    return formatDate(dateValue);
  };

  // =========================
  // GROUP APPOINTMENTS BY DATE
  // =========================

  const groupedAppointments = filteredAppointments.reduce(
    (groups, appointment) => {
      const dateKey = getLocalDateKey(appointment.date);

      if (!groups[dateKey]) {
        groups[dateKey] = [];
      }

      groups[dateKey].push(appointment);

      return groups;
    },
    {}
  );

  const sortedAppointmentGroups = Object.entries(groupedAppointments)
    .sort(([firstDate], [secondDate]) =>
      firstDate.localeCompare(secondDate)
    )
    .map(([date, items]) => ({
      date,
      appointments: [...items].sort((first, second) =>
        (first.time || "").localeCompare(second.time || "")
      ),
    }));

  // =========================
  // JSX
  // =========================

  return (
    <main className="doctor-appointments-page">
      <div className="doctor-appointments-container">

        {/* HEADER */}

        <div className="doctor-appointments-header">
          <div>
            <p>Doctor Schedule</p>
            <h1>Appointments</h1>
            <span>
              View and manage your patient appointments.
            </span>
          </div>

          <button
            type="button"
            className="appointments-back-btn"
            onClick={() => {
              window.location.href = "/doctor-dashboard";
            }}
          >
            ← Dashboard
          </button>
        </div>

        {/* FILTERS */}

        <div className="appointment-filters">
          {[
            ["all", "All"],
            ["upcoming", "Upcoming"],
            ["completed", "Completed"],
            ["delayed", "Delayed"],
            ["cancelled", "Cancelled"],
          ].map(([value, label]) => (
            <button
              key={value}
              type="button"
              className={
                activeFilter === value
                  ? "appointment-filter active"
                  : "appointment-filter"
              }
              onClick={() => setActiveFilter(value)}
            >
              {label}
              <span>{getCount(value)}</span>
            </button>
          ))}
        </div>

        {/* MESSAGE */}

        {message && (
          <div className="appointments-message" role="status">
            {message}
          </div>
        )}

        {/* CONTENT */}

        {loading ? (
          <div className="appointments-empty">
            <h3>Loading appointments...</h3>
          </div>
        ) : filteredAppointments.length === 0 ? (
          <div className="appointments-empty">
            <div>📅</div>
            <h3>
              No {activeFilter === "all" ? "" : activeFilter} appointments
            </h3>
            <p>
              Appointments matching this filter will appear here.
            </p>
          </div>
        ) : (
          <div className="doctor-all-appointments">
            {sortedAppointmentGroups.map((group) => (
              <section
                className="appointment-date-group"
                key={group.date}
              >
                {/* DATE HEADER */}

                <div className="appointment-date-header">
                  <div>
                    <span>{getDateLabel(group.date)}</span>

                    {["Today", "Tomorrow"].includes(
                      getDateLabel(group.date)
                    ) && (
                      <strong>{formatDate(group.date)}</strong>
                    )}
                  </div>

                  <small>
                    {group.appointments.length}{" "}
                    {group.appointments.length === 1
                      ? "appointment"
                      : "appointments"}
                  </small>
                </div>

                {/* APPOINTMENTS */}

                <div className="appointment-date-list">
                  {group.appointments.map((appointment) => (
                    <article
                      key={appointment._id}
                      id={`appointment-${appointment._id}`}
                      className={
                        appointment._id === highlightedAppointmentId
                          ? "doctor-full-appointment-card appointment-highlighted"
                          : "doctor-full-appointment-card"
                      }
                    >
                      {/* PATIENT */}

                      <div className="full-appointment-patient">
                        <div className="appointment-patient-avatar">
                          {appointment.patient?.name
                            ?.charAt(0)
                            .toUpperCase() || "P"}
                        </div>

                        <div>
                          <strong>
                            {appointment.patient?.name || "Patient"}
                          </strong>
                          <span>
                            {appointment.patient?.email || "No email"}
                          </span>
                        </div>
                      </div>

                      {/* INFORMATION */}

                      <div className="full-appointment-info">
                        <div>
                          <span>Date</span>
                          <strong>
                            {formatDate(appointment.date)}
                          </strong>
                        </div>

                        <div>
                          <span>Time</span>
                          <strong>{appointment.time}</strong>
                        </div>

                        <div>
                          <span>Specialty</span>
                          <strong>{appointment.specialty}</strong>
                        </div>

                        <div>
                          <span>Status</span>
                          <strong
                            className={`full-status status-${appointment.status}`}
                          >
                            {appointment.status}
                          </strong>
                        </div>
                      </div>

                      {/* REASON */}

                      <div className="full-appointment-reason">
                        <span>Reason for visit</span>
                        <p>
                          {appointment.reason?.trim()
                            ? appointment.reason
                            : "No reason was provided by the patient."}
                        </p>
                      </div>

                      {/* MESSAGE PATIENT */}

                      {appointment.status !== "cancelled" && (
                        <div className="full-appointment-message-action">
                          <button
                            type="button"
                            className="appointment-message-btn"
                            disabled={
                              openingChatId === appointment._id
                            }
                            onClick={() =>
                              openPatientChat(appointment._id)
                            }
                          >
                            {openingChatId === appointment._id
                              ? "Opening..."
                              : "💬 Message Patient"}
                          </button>
                        </div>
                      )}

                      {/* UPCOMING ACTIONS */}

                      {appointment.status === "upcoming" && (
                        <div className="full-appointment-actions">
                          <button
                            type="button"
                            className="appointment-complete-btn"
                            disabled={updatingId !== null}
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
                            className="appointment-delay-btn"
                            disabled={updatingId !== null}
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
                      )}

                      {/* DELAYED ACTIONS */}

                      {appointment.status === "delayed" && (
                        <div className="full-appointment-actions">
                          <button
                            type="button"
                            className="appointment-complete-btn"
                            disabled={updatingId !== null}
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
                            className="appointment-cancel-btn"
                            disabled={updatingId !== null}
                            onClick={() =>
                              updateAppointmentStatus(
                                appointment._id,
                                "cancelled"
                              )
                            }
                          >
                            ✕ Cancel Appointment
                          </button>
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

export default DoctorAppointments;