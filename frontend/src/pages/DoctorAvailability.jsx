import { useEffect, useRef, useState } from "react";
import "./DoctorAvailability.css";


function DoctorAvailability() {
  const user = JSON.parse(
    localStorage.getItem("user") ||
      sessionStorage.getItem("user")
  );

  const createDayAvailability = () => ({
    enabled: false,
    periods: [
      {
        startTime: "",
        endTime: "",
      },
    ],
  });

  const [availability, setAvailability] = useState({
    monday: createDayAvailability(),
    tuesday: createDayAvailability(),
    wednesday: createDayAvailability(),
    thursday: createDayAvailability(),
    friday: createDayAvailability(),
    saturday: createDayAvailability(),
    sunday: createDayAvailability(),
  });

  const [message, setMessage] = useState("");

  const [messageType, setMessageType] = useState("error");
  const toastTimer = useRef(null);

  const showToast = (text, type = "error") => {
    clearTimeout(toastTimer.current);

    setMessage(text);
    setMessageType(type);

    toastTimer.current = setTimeout(() => {
      setMessage("");
    }, 4000);
  };

  useEffect(() => {
    return () => clearTimeout(toastTimer.current);
  }, []);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [appointmentDuration, setAppointmentDuration] =
  useState(30);


    // =========================
  // LOAD SAVED AVAILABILITY
  // =========================

  useEffect(() => {
    const fetchDoctorAvailability = async () => {
      if (!user?.id) {
        window.location.href = "/login";
        return;
      }

      try {
        setLoading(true);

        const response = await fetch(
          "http://localhost:5000/api/doctors"
        );

        const data = await response.json();

        if (!response.ok) {
          showToast(
            data.message ||
              "Could not load saved availability."
          );
          return;
        }

        const doctors = data.doctors || [];

        const currentDoctor = doctors.find((doctor) => {
          const doctorUserId =
            doctor.user?._id || doctor.user;

          return String(doctorUserId) === String(user.id);
        });

        if (!currentDoctor) {
          showToast("Doctor profile was not found.");
          return;
        }

        if (currentDoctor.availability) {
          const loadedAvailability = {};

          days.forEach((day) => {
            const savedDay =
              currentDoctor.availability[day];

            loadedAvailability[day] = {
              enabled: savedDay?.enabled || false,

              periods:
                savedDay?.periods?.length > 0
                  ? savedDay.periods.map((period) => ({
                      startTime:
                        period.startTime || "",
                      endTime:
                        period.endTime || "",
                    }))
                  : [
                      {
                        startTime: "",
                        endTime: "",
                      },
                    ],
            };
          });

          setAvailability(loadedAvailability);
        }

        setAppointmentDuration(
          Number(currentDoctor.appointmentDuration) ||
            30
        );
      } catch (error) {
        console.error(
          "Load availability error:",
          error
        );

        showToast(
          "Cannot load saved availability from the server."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDoctorAvailability();
  }, [user?.id]);

  const days = [
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday",
    "sunday",
  ];

  // =========================
  // 15-MINUTE TIME OPTIONS
  // =========================

  const generateTimeOptions = () => {
    const options = [];

    const openingHour = 8;
    const closingHour = 20;

    for (
      let totalMinutes = openingHour * 60;
      totalMinutes <= closingHour * 60;
      totalMinutes += 15
    ) {
      const hours = Math.floor(totalMinutes / 60);
      const minutes = totalMinutes % 60;

      const formattedHour = String(hours).padStart(
        2,
        "0"
      );

      const formattedMinutes = String(
        minutes
      ).padStart(2, "0");

      options.push(
        `${formattedHour}:${formattedMinutes}`
      );
    }

    return options;
  };

  const timeOptions = generateTimeOptions();

  // =========================
  // TOGGLE DAY
  // =========================

  const handleToggle = (day) => {
    setMessage("");

    setAvailability((current) => ({
      ...current,

      [day]: {
        ...current[day],
        enabled: !current[day].enabled,

        periods:
          current[day].periods.length > 0
            ? current[day].periods
            : [
                {
                  startTime: "",
                  endTime: "",
                },
              ],
      },
    }));
  };

  // =========================
  // CHANGE PERIOD TIME
  // =========================

  const handleTimeChange = (
    day,
    periodIndex,
    field,
    value
  ) => {
    setMessage("");

    setAvailability((current) => {
      const updatedPeriods = current[
        day
      ].periods.map((period, index) => {
        if (index !== periodIndex) {
          return period;
        }

        if (field === "startTime") {
          return {
            ...period,
            startTime: value,
            endTime: "",
          };
        }

        return {
          ...period,
          [field]: value,
        };
      });

      return {
        ...current,

        [day]: {
          ...current[day],
          periods: updatedPeriods,
        },
      };
    });
  };

  // =========================
  // ADD PERIOD AFTER BREAK
  // =========================

 const handleAddSecondPeriod = (day) => {
  setMessage("");

  const dayData = availability[day];

  if (dayData.periods.length >= 2) {
    return;
  }

  const firstPeriod = dayData.periods[0];

  if (!firstPeriod.startTime || !firstPeriod.endTime) {
    showToast(
      `Complete the first working period for ${day} before adding hours after the break.`
    );
    return;
  }

  setAvailability((current) => {
    const updated = { ...current };

    updated[day] = {
      ...current[day],
      periods: [
        ...current[day].periods,
        {
          startTime: "",
          endTime: "",
        },
      ],
    };

    return updated;
  });
};

  // =========================
  // REMOVE SECOND PERIOD
  // =========================

  const handleRemoveSecondPeriod = (day) => {
    setMessage("");

    setAvailability((current) => ({
      ...current,

      [day]: {
        ...current[day],
        periods: current[day].periods.slice(0, 1),
      },
    }));
  };

  // =========================
  // END TIME OPTIONS
  // =========================

  const getEndTimeOptions = (
    day,
    periodIndex
  ) => {
    const currentPeriod =
      availability[day].periods[periodIndex];

    if (!currentPeriod?.startTime) {
      return [];
    }

    return timeOptions.filter(
      (time) => time > currentPeriod.startTime
    );
  };

  // =========================
  // SECOND PERIOD START OPTIONS
  // =========================

  const getSecondPeriodStartOptions = (day) => {
    const firstPeriod =
      availability[day].periods[0];

    if (!firstPeriod?.endTime) {
      return [];
    }

    return timeOptions.filter(
      (time) => time > firstPeriod.endTime
    );
  };

  // =========================
  // VALIDATION
  // =========================

    const validateAvailability = () => {
      for (const day of days) {
        const dayData = availability[day];

        // Nëse dita është OFF, kalojmë te dita tjetër
        if (!dayData.enabled) {
          continue;
        }

        const dayName =
          day.charAt(0).toUpperCase() +
          day.slice(1);

        // Duhet të ketë të paktën një periudhë pune
        if (dayData.periods.length === 0) {
          return `${dayName} needs at least one working period.`;
        }

        // Kontrollo secilën periudhë
        for (
          let index = 0;
          index < dayData.periods.length;
          index++
        ) {
          const period = dayData.periods[index];

          if (
            !period.startTime ||
            !period.endTime
          ) {
            return `Complete all working hours for ${dayName}.`;
          }

          if (
            period.startTime >= period.endTime
          ) {
            return `The end time must be after the start time for ${dayName}.`;
          }
        }

        // Nëse ka periudhë pas pauzës
        if (dayData.periods.length === 2) {
          const firstPeriod =
            dayData.periods[0];

          const secondPeriod =
            dayData.periods[1];

          if (
            secondPeriod.startTime <=
            firstPeriod.endTime
          ) {
            return `Hours after the break must begin after the first working period on ${dayName}.`;
          }
        }
      }

      return "";
    };

    // =========================
  // SAVE AVAILABILITY
  // =========================

  const handleSave = async () => {
    if (!user?.id) {
      window.location.href = "/login";
      return;
    }

    setMessage("");

    const validationMessage =
      validateAvailability();

    if (validationMessage) {
      showToast(validationMessage);
      return;
    }

    try {
      setSaving(true);

      const response = await fetch(
        "http://localhost:5000/api/doctors/availability",
        {
          method: "PUT",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            userId: user.id,
            availability,
            appointmentDuration,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        showToast(
          data.message ||
            "Could not save availability."
        );
        return;
      }

      if (data.availability) {
        setAvailability(data.availability);
      }

      if (data.appointmentDuration) {
        setAppointmentDuration(
          Number(data.appointmentDuration)
        );
      }

      // Pas ruajtjes dërgoje doktorin te profili
      showToast("Availability updated successfully!", "success");
    } catch (error) {
      console.error(
        "Save availability error:",
        error
      );

      showToast(
        "Cannot connect to the server."
      );
    } finally {
      setSaving(false);
    }
  };

  // =========================
  // JSX
  // =========================

  return (
    <main className="availability-page">

      {message && (
        <div
          className={`availability-toast ${messageType}`}
          role="alert"
        >
          <span>{message}</span>

          <button
            type="button"
            onClick={() => setMessage("")}
            aria-label="Close notification"
          >
            ×
          </button>
        </div>
      )}

      <div className="availability-card">

        {/* HEADER */}

        <div className="availability-header">
          <div>
            <p>Doctor Schedule</p>

            <h1>Manage Availability</h1>

            <span>
              Choose the days and hours when
              patients can book appointments
              with you.
            </span>
          </div>

          <button
            type="button"
            className="availability-back"
            onClick={() => {
              window.location.href =
                "/doctor-dashboard";
            }}
          >
            ← Dashboard
          </button>
        </div>

        {/* DAYS */}

        <div className="appointment-duration-section">
          <div>
            <h3>Appointment duration</h3>
            <p>
              Choose how much time you normally need
              for each patient.
            </p>
          </div>

          <div className="duration-options">
            {[15, 30, 45, 60].map((duration) => (
              <button
                key={duration}
                type="button"
                className={
                  appointmentDuration === duration
                    ? "duration-option duration-active"
                    : "duration-option"
                }
                onClick={() =>
                  setAppointmentDuration(duration)
                }
              >
                {duration === 60
                  ? "1 hour"
                  : `${duration} min`}
              </button>
            ))}
          </div>
        </div>

        <div className="availability-days">
          {days.map((day) => {
            const dayData = availability[day];

            const dayName =
              day.charAt(0).toUpperCase() +
              day.slice(1);

            return (
              <div
                key={day}
                className={`availability-day ${
                  dayData.enabled
                    ? "availability-day-active"
                    : ""
                }`}
              >
                <div className="availability-day-top">
                  <div className="availability-day-name">
                    <strong>{dayName}</strong>

                    <span>
                      {dayData.enabled
                        ? "Available"
                        : "Day off"}
                    </span>
                  </div>

                  <button
                    type="button"
                    className={`availability-toggle ${
                      dayData.enabled
                        ? "toggle-active"
                        : ""
                    }`}
                    onClick={() =>
                      handleToggle(day)
                    }
                  >
                    {dayData.enabled
                      ? "ON"
                      : "OFF"}
                  </button>
                </div>

                {dayData.enabled && (
                  <div className="availability-periods">

                    {dayData.periods.map(
                      (period, periodIndex) => {
                        const isSecondPeriod =
                          periodIndex === 1;

                        const startOptions =
                          isSecondPeriod
                            ? getSecondPeriodStartOptions(
                                day
                              )
                            : timeOptions.slice(
                                0,
                                -1
                              );

                        const endOptions =
                          getEndTimeOptions(
                            day,
                            periodIndex
                          );

                        return (
                          <div
                            className="availability-period"
                            key={`${day}-${periodIndex}`}
                          >
                            <div className="period-heading">
                              <strong>
                                {dayData.periods
                                  .length === 1
                                  ? "Working hours"
                                  : isSecondPeriod
                                    ? "After break"
                                    : "Before break"}
                              </strong>
                            </div>

                            <div className="availability-hours">
                              <label>
                                <span>From</span>

                                <select
                                  value={
                                    period.startTime
                                  }
                                  onChange={(e) =>
                                    handleTimeChange(
                                      day,
                                      periodIndex,
                                      "startTime",
                                      e.target.value
                                    )
                                  }
                                >
                                  <option value="">
                                    Select start
                                  </option>

                                  {startOptions.map(
                                    (time) => (
                                      <option
                                        key={time}
                                        value={time}
                                      >
                                        {time}
                                      </option>
                                    )
                                  )}
                                </select>
                              </label>

                              <span className="availability-arrow">
                                →
                              </span>

                              <label>
                                <span>To</span>

                                <select
                                  value={
                                    period.endTime
                                  }
                                  disabled={
                                    !period.startTime
                                  }
                                  onChange={(e) =>
                                    handleTimeChange(
                                      day,
                                      periodIndex,
                                      "endTime",
                                      e.target.value
                                    )
                                  }
                                >
                                  <option value="">
                                    {period.startTime
                                      ? "Select end"
                                      : "Select start first"}
                                  </option>

                                  {endOptions.map(
                                    (time) => (
                                      <option
                                        key={time}
                                        value={time}
                                      >
                                        {time}
                                      </option>
                                    )
                                  )}
                                </select>
                              </label>
                            </div>
                          </div>
                        );
                      }
                    )}

                    {dayData.periods.length === 1 ? (
                      <div className="break-option">
                        <p>
                          Do you have a break during
                          the day?
                        </p>

                        <button
                          type="button"
                          className="add-break-period"
                          onClick={() =>
                            handleAddSecondPeriod(
                              day
                            )
                          }
                        >
                          + Add hours after break
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        className="remove-break-period"
                        onClick={() =>
                          handleRemoveSecondPeriod(
                            day
                          )
                        }
                      >
                        Remove hours after break
                      </button>
                    )}

                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* SAVE */}

        <button
          type="button"
          className="availability-save"
          onClick={handleSave}
          disabled={saving || loading}
        >
          {loading
            ? "Loading availability..."
            : saving
            ? "Saving..."
            : "Update Availability"}
        </button>

      </div>
    </main>
  );
}

export default DoctorAvailability;