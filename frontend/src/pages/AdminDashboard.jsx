import {
  useEffect,
  useState,
} from "react";

import "./AdminDashboard.css";
import AdminContactMessages from "../components/AdminContactMessages";


function AdminDashboard() {
  const [pendingDoctors, setPendingDoctors] =
    useState([]);

  const [approvedDoctors, setApprovedDoctors] =
    useState([]);

  const [appointments, setAppointments] =
    useState([]);

  const [services, setServices] =
    useState([]);

  const [newService, setNewService] =
    useState({
      name: "",
      doctorSpecialty: "",
      icon: "",
      description: "",
    });

  const [activeSection, setActiveSection] =
    useState("overview");
  const [unreadContactCount, setUnreadContactCount] = useState(0);

  const [loading, setLoading] =
    useState(true);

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
  // FILE URL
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
  // OPEN DOCTOR PROFILE
  // =========================

  const openDoctorProfile = (doctorId) => {
    window.location.href =
      `/admin/doctors/${doctorId}`;
  };

  // =========================
  // GET DOCTORS
  // =========================

  const getDoctors = async () => {
    try {
      const [
        pendingResponse,
        approvedResponse,
      ] = await Promise.all([
        fetch(
          "http://localhost:5000/api/admin/doctors/pending",
          {
            headers: {
              Authorization:
                `Bearer ${token}`,
            },
          }
        ),

        fetch(
          "http://localhost:5000/api/admin/doctors/approved",
          {
            headers: {
              Authorization:
                `Bearer ${token}`,
            },
          }
        ),
      ]);

      const pendingData =
        await pendingResponse.json();

      const approvedData =
        await approvedResponse.json();

      if (
        !pendingResponse.ok ||
        !approvedResponse.ok
      ) {
        throw new Error(
          pendingData.message ||
            approvedData.message ||
            "Could not load doctors."
        );
      }

      setPendingDoctors(
        pendingData.doctors || []
      );

      setApprovedDoctors(
        approvedData.doctors || []
      );
    } catch (error) {
      console.error(
        "Load doctors error:",
        error
      );

      setMessage(
        error.message ||
          "Could not load doctors."
      );
    }
  };

  // =========================
  // GET SERVICES
  // =========================

  const getServices = async () => {
    try {
      const response = await fetch(
        "http://localhost:5000/api/admin/services",
        {
          headers: {
            Authorization:
              `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Could not load services."
        );
      }

      setServices(data.services || []);
    } catch (error) {
      console.error(
        "Load services error:",
        error
      );

      setMessage(
        error.message ||
          "Could not load services."
      );
    }
  };

  // =========================
  // GET APPOINTMENTS
  // =========================

  const getAppointments = async () => {
    try {
      const response = await fetch(
        "http://localhost:5000/api/admin/appointments",
        {
          headers: {
            Authorization:
              `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Could not load appointments."
        );
      }

      setAppointments(
        data.appointments || []
      );
    } catch (error) {
      console.error(
        "Load appointments error:",
        error
      );

      setMessage(
        error.message ||
          "Could not load appointments."
      );
    }
  };

  // =========================
  // LOAD ADMIN DATA
  // =========================

  useEffect(() => {
    const loadAdminData = async () => {
      if (
        !token ||
        !user ||
        user.role !== "admin"
      ) {
        window.location.href = "/login";
        return;
      }

      try {
        setLoading(true);
        setMessage("");

        await Promise.all([
          getDoctors(),
          getServices(),
          getAppointments(),
        ]);
      } finally {
        setLoading(false);
      }
    };

    loadAdminData();
  }, []);

  // =========================
  // APPROVE DOCTOR
  // =========================

  const approveDoctor = async (id) => {
    try {
      setMessage("");

      const response = await fetch(
        `http://localhost:5000/api/admin/doctors/${id}/approve`,
        {
          method: "PATCH",

          headers: {
            Authorization:
              `Bearer ${token}`,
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

      await getDoctors();
    } catch (error) {
      console.error(
        "Approve doctor error:",
        error
      );

      setMessage(
        "Cannot connect to the server."
      );
    }
  };

  // =========================
  // REJECT DOCTOR
  // =========================

  const rejectDoctor = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to reject this doctor application?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setMessage("");

      const response = await fetch(
        `http://localhost:5000/api/admin/doctors/${id}/reject`,
        {
          method: "PATCH",

          headers: {
            Authorization:
              `Bearer ${token}`,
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

      await getDoctors();
    } catch (error) {
      console.error(
        "Reject doctor error:",
        error
      );

      setMessage(
        "Cannot connect to the server."
      );
    }
  };

  // =========================
  // REMOVE DOCTOR
  // =========================

  const removeDoctor = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to permanently remove this doctor?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setMessage("");

      const response = await fetch(
        `http://localhost:5000/api/admin/doctors/${id}`,
        {
          method: "DELETE",

          headers: {
            Authorization:
              `Bearer ${token}`,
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

      setMessage(
        "Doctor removed successfully."
      );

      await getDoctors();
    } catch (error) {
      console.error(
        "Remove doctor error:",
        error
      );

      setMessage(
        "Cannot connect to the server."
      );
    }
  };

  // =========================
  // ADD SERVICE
  // =========================

  const addService = async (event) => {
    event.preventDefault();

    if (
      !newService.name.trim() ||
      !newService.doctorSpecialty.trim()
    ) {
      setMessage(
        "Service name and doctor specialty are required."
      );

      return;
    }

    try {
      setMessage("");

      const response = await fetch(
        "http://localhost:5000/api/admin/services",
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json",

            Authorization:
              `Bearer ${token}`,
          },

          body: JSON.stringify(
            newService
          ),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setMessage(
          data.message ||
            "Could not create service."
        );

        return;
      }

      setNewService({
        name: "",
        doctorSpecialty: "",
        icon: "",
        description: "",
      });

      setMessage(
        "Service added successfully."
      );

      await getServices();
    } catch (error) {
      console.error(
        "Add service error:",
        error
      );

      setMessage(
        "Cannot connect to the server."
      );
    }
  };

  // =========================
  // ACTIVATE / DEACTIVATE
  // =========================

  const toggleServiceStatus = async (
    service
  ) => {
    try {
      setMessage("");

      const response = await fetch(
        `http://localhost:5000/api/admin/services/${service._id}/status`,
        {
          method: "PATCH",

          headers: {
            "Content-Type":
              "application/json",

            Authorization:
              `Bearer ${token}`,
          },

          body: JSON.stringify({
            active: !service.active,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setMessage(
          data.message ||
            "Could not update service."
        );

        return;
      }

      setMessage(
        service.active
          ? "Service deactivated successfully."
          : "Service activated successfully."
      );

      await getServices();
    } catch (error) {
      console.error(
        "Update service status error:",
        error
      );

      setMessage(
        "Cannot connect to the server."
      );
    }
  };

  // =========================
  // CANCEL APPOINTMENT
  // =========================

  const cancelAppointment = async (
    id
  ) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this appointment?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setMessage("");

      const response = await fetch(
        `http://localhost:5000/api/admin/appointments/${id}/cancel`,
        {
          method: "PATCH",

          headers: {
            Authorization:
              `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setMessage(
          data.message ||
            "Could not cancel appointment."
        );

        return;
      }

      setMessage(
        "Appointment cancelled successfully."
      );

      await getAppointments();
    } catch (error) {
      console.error(
        "Cancel appointment error:",
        error
      );

      setMessage(
        "Cannot connect to the server."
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

    window.location.href = "/login";
  };

  // =========================
  // STATISTICS
  // =========================

  const activeServicesCount =
    services.filter(
      (service) => service.active
    ).length;

  const upcomingAppointmentsCount =
    appointments.filter(
      (appointment) =>
        appointment.status === "upcoming"
    ).length;

  const completedAppointmentsCount =
    appointments.filter(
      (appointment) =>
        appointment.status === "completed"
    ).length;

  const cancelledAppointmentsCount =
    appointments.filter(
      (appointment) =>
        appointment.status === "cancelled"
    ).length;

  // =========================
  // DATE FORMAT
  // =========================

  const formatAppointmentDate = (
    date
  ) => {
    return new Date(
      date
    ).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // =========================
  // LOADING
  // =========================

  if (loading) {
    return (
      <main className="admin-dashboard">
        <div className="admin-loading">
          <div className="admin-loading-spinner" />

          <h2>
            Loading admin dashboard...
          </h2>

          <p>
            Preparing platform information.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="admin-dashboard">

      {/* HEADER */}

      <header className="admin-header">
        <div>
          <p className="admin-header-label">
            Platform Management
          </p>

          <h1>Admin Dashboard</h1>

          <span>
            Manage doctors, services and
            appointments from one place.
          </span>
        </div>

        <button
          type="button"
          onClick={handleLogout}
        >
          Log out
        </button>
      </header>

      {/* MESSAGE */}

      {message && (
        <div className="admin-message">
          <span>✓</span>

          <p>{message}</p>

          <button
            type="button"
            onClick={() =>
              setMessage("")
            }
            aria-label="Close message"
          >
            ×
          </button>
        </div>
      )}

      {/* NAVIGATION */}

      <nav className="admin-navigation">
        <button
          type="button"
          className={
            activeSection === "overview"
              ? "active"
              : ""
          }
          onClick={() =>
            setActiveSection("overview")
          }
        >
          <span>⌂</span>
          Overview
        </button>

        <button
          type="button"
          className={
            activeSection === "doctors"
              ? "active"
              : ""
          }
          onClick={() =>
            setActiveSection("doctors")
          }
        >
          <span>♚</span>
          Doctors

          {pendingDoctors.length > 0 && (
            <small>
              {pendingDoctors.length}
            </small>
          )}
        </button>

        <button
          type="button"
          className={
            activeSection === "services"
              ? "active"
              : ""
          }
          onClick={() =>
            setActiveSection("services")
          }
        >
          <span>✦</span>
          Services
        </button>

        <button
          type="button"
          className={
            activeSection ===
            "appointments"
              ? "active"
              : ""
          }
          onClick={() =>
            setActiveSection(
              "appointments"
            )
          }
        >
          <span>▣</span>
          Appointments
        </button>

        <button
          type="button"
          className={
            activeSection === "contact"
              ? "active"
              : ""
          }
          onClick={() => setActiveSection("contact")}
        >
          <span>✉</span>
          Contact Messages

          {unreadContactCount > 0 && (
            <small>{unreadContactCount}</small>
          )}
        </button>
      </nav>

      {/* =========================
          OVERVIEW
      ========================= */}

      {activeSection === "overview" && (
        <section className="admin-view">
          <div className="admin-view-heading">
            <div>
              <p>Dashboard Overview</p>

              <h2>Platform summary</h2>

              <span>
                Review the current activity
                across MyAppointment.
              </span>
            </div>
          </div>

          <div className="admin-statistics-grid">
            <button
              type="button"
              className="admin-stat-card pending"
              onClick={() =>
                setActiveSection("doctors")
              }
            >
              <span className="admin-stat-icon">
                ⏳
              </span>

              <div>
                <small>
                  Pending doctors
                </small>

                <strong>
                  {pendingDoctors.length}
                </strong>

                <p>
                  Awaiting verification
                </p>
              </div>
            </button>

            <button
              type="button"
              className="admin-stat-card doctors"
              onClick={() =>
                setActiveSection("doctors")
              }
            >
              <span className="admin-stat-icon">
                🩺
              </span>

              <div>
                <small>
                  Approved doctors
                </small>

                <strong>
                  {approvedDoctors.length}
                </strong>

                <p>
                  Verified professionals
                </p>
              </div>
            </button>

            <button
              type="button"
              className="admin-stat-card services"
              onClick={() =>
                setActiveSection("services")
              }
            >
              <span className="admin-stat-icon">
                ✦
              </span>

              <div>
                <small>
                  Active services
                </small>

                <strong>
                  {activeServicesCount}
                </strong>

                <p>
                  Visible in the platform
                </p>
              </div>
            </button>

            <button
              type="button"
              className="admin-stat-card appointments"
              onClick={() =>
                setActiveSection(
                  "appointments"
                )
              }
            >
              <span className="admin-stat-icon">
                📅
              </span>

              <div>
                <small>
                  Total appointments
                </small>

                <strong>
                  {appointments.length}
                </strong>

                <p>
                  Across all doctors
                </p>
              </div>
            </button>
          </div>

          <div className="admin-overview-grid">
            <section className="admin-overview-card">
              <div className="admin-overview-card-heading">
                <div>
                  <h3>
                    Appointment status
                  </h3>

                  <p>
                    Current appointment
                    distribution.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setActiveSection(
                      "appointments"
                    )
                  }
                >
                  View all
                </button>
              </div>

              <div className="admin-status-summary">
                <div>
                  <span className="status-dot upcoming" />
                  <p>Upcoming</p>

                  <strong>
                    {
                      upcomingAppointmentsCount
                    }
                  </strong>
                </div>

                <div>
                  <span className="status-dot completed" />
                  <p>Completed</p>

                  <strong>
                    {
                      completedAppointmentsCount
                    }
                  </strong>
                </div>

                <div>
                  <span className="status-dot cancelled" />
                  <p>Cancelled</p>

                  <strong>
                    {
                      cancelledAppointmentsCount
                    }
                  </strong>
                </div>
              </div>
            </section>

            <section className="admin-overview-card">
              <div className="admin-overview-card-heading">
                <div>
                  <h3>Quick actions</h3>

                  <p>
                    Open a management section.
                  </p>
                </div>
              </div>

              <div className="admin-quick-actions">
                <button
                  type="button"
                  onClick={() =>
                    setActiveSection(
                      "doctors"
                    )
                  }
                >
                  <span>🩺</span>

                  <div>
                    <strong>
                      Manage doctors
                    </strong>

                    <small>
                      Review and manage accounts
                    </small>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setActiveSection(
                      "services"
                    )
                  }
                >
                  <span>✦</span>

                  <div>
                    <strong>
                      Manage services
                    </strong>

                    <small>
                      Add or deactivate services
                    </small>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setActiveSection(
                      "appointments"
                    )
                  }
                >
                  <span>📅</span>

                  <div>
                    <strong>
                      View appointments
                    </strong>

                    <small>
                      Review platform bookings
                    </small>
                  </div>
                </button>
              </div>
            </section>
          </div>
        </section>
      )}

      {/* =========================
          DOCTORS
      ========================= */}

      {activeSection === "doctors" && (
        <section className="admin-view">
          <div className="admin-view-heading">
            <div>
              <p>Doctor Management</p>

              <h2>Doctors</h2>

              <span>
                Review applications and
                manage approved doctors.
              </span>
            </div>

            <div className="admin-heading-count">
              {pendingDoctors.length +
                approvedDoctors.length}{" "}
              total doctors
            </div>
          </div>

          {/* PENDING */}

          <section className="admin-content-card">
            <div className="admin-content-card-heading">
              <div>
                <h3>
                  Pending applications
                </h3>

                <p>
                  Open the full profile and
                  review submitted documents.
                </p>
              </div>

              <span className="admin-count-badge pending">
                {pendingDoctors.length}
              </span>
            </div>

            {pendingDoctors.length === 0 ? (
              <div className="admin-empty-state">
                <span>✓</span>

                <h3>
                  No pending applications
                </h3>

                <p>
                  All doctor applications
                  have been reviewed.
                </p>
              </div>
            ) : (
              <div className="admin-doctors-grid">
                {pendingDoctors.map(
                  (doctor) => {
                    const doctorName =
                      doctor.user?.name ||
                      "Doctor";

                    const imageUrl =
                      getFileUrl(
                        doctor.profileImage
                      );

                    return (
                      <article
                        className="admin-doctor-card pending-doctor"
                        key={doctor._id}
                      >
                        <div className="admin-doctor-card-top">
                          <div className="admin-doctor-avatar">
                            {imageUrl ? (
                              <img
                                src={imageUrl}
                                alt={doctorName}
                                style={{
                                  objectPosition:
                                    `center ${
                                      doctor.profileImagePosition ??
                                      50
                                    }%`,
                                }}
                              />
                            ) : (
                              doctorName
                                .charAt(0)
                                .toUpperCase()
                            )}
                          </div>

                          <div>
                            <h3>
                              {doctorName}
                            </h3>

                            <p>
                              {doctor.user
                                ?.email ||
                                "No email"}
                            </p>
                          </div>

                          <span className="admin-doctor-status pending">
                            Pending
                          </span>
                        </div>

                        <div className="admin-doctor-details">
                          <div>
                            <span>
                              Specialty
                            </span>

                            <strong>
                              {doctor.specialties
                                ?.length > 0
                                ? doctor.specialties.join(
                                    ", "
                                  )
                                : doctor.specialty}
                            </strong>
                          </div>

                          <div>
                            <span>
                              Location
                            </span>

                            <strong>
                              {doctor.location ||
                                "Not provided"}
                            </strong>
                          </div>

                          <div>
                            <span>
                              Experience
                            </span>

                            <strong>
                              {doctor.experience ||
                                0}{" "}
                              years
                            </strong>
                          </div>
                        </div>

                        <button
                          type="button"
                          className="admin-view-doctor-btn"
                          onClick={() =>
                            openDoctorProfile(
                              doctor._id
                            )
                          }
                        >
                          View Full Profile
                        </button>

                        <div className="admin-actions">
                          <button
                            type="button"
                            onClick={() =>
                              approveDoctor(
                                doctor._id
                              )
                            }
                          >
                            Approve
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              rejectDoctor(
                                doctor._id
                              )
                            }
                          >
                            Reject
                          </button>
                        </div>
                      </article>
                    );
                  }
                )}
              </div>
            )}
          </section>

          {/* APPROVED */}

          <section className="admin-content-card">
            <div className="admin-content-card-heading">
              <div>
                <h3>
                  Approved doctors
                </h3>

                <p>
                  Verified professionals active
                  on the platform.
                </p>
              </div>

              <span className="admin-count-badge approved">
                {approvedDoctors.length}
              </span>
            </div>

            {approvedDoctors.length === 0 ? (
              <div className="admin-empty-state">
                <span>🩺</span>

                <h3>
                  No approved doctors
                </h3>

                <p>
                  Approved doctors will
                  appear here.
                </p>
              </div>
            ) : (
              <div className="admin-doctors-grid">
                {approvedDoctors.map(
                  (doctor) => {
                    const doctorName =
                      doctor.user?.name ||
                      "Doctor";

                    const imageUrl =
                      getFileUrl(
                        doctor.profileImage
                      );

                    return (
                      <article
                        className="admin-doctor-card"
                        key={doctor._id}
                      >
                        <div className="admin-doctor-card-top">
                          <div className="admin-doctor-avatar approved">
                            {imageUrl ? (
                              <img
                                src={imageUrl}
                                alt={doctorName}
                                style={{
                                  objectPosition:
                                    `center ${
                                      doctor.profileImagePosition ??
                                      50
                                    }%`,
                                }}
                              />
                            ) : (
                              doctorName
                                .charAt(0)
                                .toUpperCase()
                            )}
                          </div>

                          <div>
                            <h3>
                              {doctorName}
                            </h3>

                            <p>
                              {doctor.user
                                ?.email ||
                                "No email"}
                            </p>
                          </div>

                          <span className="admin-doctor-status approved">
                            Approved
                          </span>
                        </div>

                        <div className="admin-doctor-details">
                          <div>
                            <span>
                              Specialty
                            </span>

                            <strong>
                              {doctor.specialties
                                ?.length > 0
                                ? doctor.specialties.join(
                                    ", "
                                  )
                                : doctor.specialty}
                            </strong>
                          </div>

                          <div>
                            <span>
                              Location
                            </span>

                            <strong>
                              {doctor.location ||
                                "Not provided"}
                            </strong>
                          </div>

                          <div>
                            <span>
                              Experience
                            </span>

                            <strong>
                              {doctor.experience ||
                                0}{" "}
                              years
                            </strong>
                          </div>
                        </div>

                        {doctor.bio && (
                          <p className="admin-doctor-bio">
                            {doctor.bio}
                          </p>
                        )}

                        <button
                          type="button"
                          className="admin-view-doctor-btn"
                          onClick={() =>
                            openDoctorProfile(
                              doctor._id
                            )
                          }
                        >
                          View Full Profile
                        </button>

                        <button
                          type="button"
                          className="remove-doctor-btn"
                          onClick={() =>
                            removeDoctor(
                              doctor._id
                            )
                          }
                        >
                          Remove doctor
                        </button>
                      </article>
                    );
                  }
                )}
              </div>
            )}
          </section>
        </section>
      )}

      {/* =========================
          SERVICES
      ========================= */}

      {activeSection === "services" && (
        <section className="admin-view">
          <div className="admin-view-heading">
            <div>
              <p>Service Management</p>

              <h2>
                Medical services
              </h2>

              <span>
                Control which specialties
                appear across the application.
              </span>
            </div>

            <div className="admin-heading-count">
              {activeServicesCount} active of{" "}
              {services.length}
            </div>
          </div>

          <section className="admin-content-card">
            <div className="admin-content-card-heading">
              <div>
                <h3>
                  Add a new service
                </h3>

                <p>
                  Create a service and connect
                  it with a doctor specialty.
                </p>
              </div>
            </div>

            <form
              className="admin-service-form"
              onSubmit={addService}
            >
              <div className="admin-service-field">
                <label>
                  Service name
                </label>

                <input
                  type="text"
                  placeholder="e.g. Cardiology"
                  value={newService.name}
                  onChange={(event) =>
                    setNewService(
                      (current) => ({
                        ...current,
                        name:
                          event.target.value,
                      })
                    )
                  }
                />
              </div>

              <div className="admin-service-field">
                <label>
                  Doctor specialty
                </label>

                <input
                  type="text"
                  placeholder="e.g. Cardiologist"
                  value={
                    newService.doctorSpecialty
                  }
                  onChange={(event) =>
                    setNewService(
                      (current) => ({
                        ...current,

                        doctorSpecialty:
                          event.target.value,
                      })
                    )
                  }
                />
              </div>

              <div className="admin-service-field icon-field">
                <label>Icon</label>

                <input
                  type="text"
                  placeholder="❤️"
                  value={newService.icon}
                  onChange={(event) =>
                    setNewService(
                      (current) => ({
                        ...current,
                        icon:
                          event.target.value,
                      })
                    )
                  }
                />
              </div>

              <div className="admin-service-field description-field">
                <label>
                  Description
                </label>

                <input
                  type="text"
                  placeholder="Short service description"
                  value={
                    newService.description
                  }
                  onChange={(event) =>
                    setNewService(
                      (current) => ({
                        ...current,

                        description:
                          event.target.value,
                      })
                    )
                  }
                />
              </div>

              <button type="submit">
                + Add Service
              </button>
            </form>
          </section>

          <section className="admin-content-card">
            <div className="admin-content-card-heading">
              <div>
                <h3>
                  Existing services
                </h3>

                <p>
                  Activate or deactivate
                  services shown to patients.
                </p>
              </div>

              <span className="admin-count-badge approved">
                {services.length}
              </span>
            </div>

            {services.length === 0 ? (
              <div className="admin-empty-state">
                <span>✦</span>

                <h3>
                  No services found
                </h3>

                <p>
                  Add the first medical
                  service using the form above.
                </p>
              </div>
            ) : (
              <div className="admin-services-list">
                {services.map(
                  (service) => (
                    <article
                      className={`admin-service-card ${
                        service.active
                          ? ""
                          : "service-inactive"
                      }`}
                      key={service._id}
                    >
                      <div className="admin-service-main">
                        <div className="admin-service-icon">
                          {service.icon ||
                            "⚕️"}
                        </div>

                        <div>
                          <div className="admin-service-title">
                            <h3>
                              {service.name}
                            </h3>

                            <span
                              className={
                                service.active
                                  ? "active"
                                  : "inactive"
                              }
                            >
                              {service.active
                                ? "Active"
                                : "Inactive"}
                            </span>
                          </div>

                          <p>
                            <strong>
                              Doctor specialty:
                            </strong>{" "}
                            {
                              service.doctorSpecialty
                            }
                          </p>

                          {service.description && (
                            <p>
                              {
                                service.description
                              }
                            </p>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          toggleServiceStatus(
                            service
                          )
                        }
                      >
                        {service.active
                          ? "Deactivate"
                          : "Activate"}
                      </button>
                    </article>
                  )
                )}
              </div>
            )}
          </section>
        </section>
      )}

      {/* =========================
          APPOINTMENTS
      ========================= */}

      {activeSection ===
        "appointments" && (
        <section className="admin-view">
          <div className="admin-view-heading">
            <div>
              <p>
                Appointment Management
              </p>

              <h2>
                All appointments
              </h2>

              <span>
                Review appointments made
                across the platform.
              </span>
            </div>

            <div className="admin-heading-count">
              {appointments.length}{" "}
              appointments
            </div>
          </div>

          <section className="admin-content-card">
            {appointments.length === 0 ? (
              <div className="admin-empty-state">
                <span>📅</span>

                <h3>
                  No appointments found
                </h3>

                <p>
                  Patient appointments will
                  appear here.
                </p>
              </div>
            ) : (
              <div className="appointments-table-wrapper">
                <table className="appointments-table">
                  <thead>
                    <tr>
                      <th>Patient</th>
                      <th>Doctor</th>
                      <th>Specialty</th>
                      <th>Date</th>
                      <th>Time</th>
                      <th>Reason</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {appointments.map(
                      (appointment) => (
                        <tr
                          key={
                            appointment._id
                          }
                        >
                          <td>
                            <div className="patient-cell">
                              <strong>
                                {appointment
                                  .patient
                                  ?.name ||
                                  "Patient"}
                              </strong>

                              <span>
                                {appointment
                                  .patient
                                  ?.email ||
                                  "N/A"}
                              </span>
                            </div>
                          </td>

                          <td>
                            {
                              appointment.doctorName
                            }
                          </td>

                          <td>
                            {
                              appointment.specialty
                            }
                          </td>

                          <td>
                            {formatAppointmentDate(
                              appointment.date
                            )}
                          </td>

                          <td>
                            {
                              appointment.time
                            }
                          </td>

                          <td>
                            <span className="appointment-reason">
                              {appointment.reason ||
                                "Not provided"}
                            </span>
                          </td>

                          <td>
                            <span
                              className={`appointment-status ${appointment.status}`}
                            >
                              {
                                appointment.status
                              }
                            </span>
                          </td>

                          <td>
                            {appointment.status ===
                            "upcoming" ? (
                              <button
                                type="button"
                                className="cancel-appointment-btn"
                                onClick={() =>
                                  cancelAppointment(
                                    appointment._id
                                  )
                                }
                              >
                                Cancel
                              </button>
                            ) : (
                              <span className="no-action">
                                {appointment.status ===
                                "completed"
                                  ? "Completed"
                                  : appointment.status ===
                                    "delayed"
                                  ? "Delayed"
                                  : "Cancelled"}
                              </span>
                            )}
                          </td>
                        </tr>
                      )
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </section>
      )}
      {activeSection === "contact" && (
        <AdminContactMessages
          onUnreadChange={setUnreadContactCount}
        />
      )}
    </main>
  );
}

export default AdminDashboard;