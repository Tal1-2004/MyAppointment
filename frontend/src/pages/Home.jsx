import { useEffect, useRef, useState } from "react";
import "./Home.css";


function Home() {

  const handleBookAppointment = () => {
  const user = JSON.parse(
    localStorage.getItem("user") || sessionStorage.getItem("user")
  );

  if (!user) {
    window.location.href = "/login";
    return;
  }

  window.location.href = "/book-appointment";
  };

  const sliderRef = useRef(null);
  const [appointmentSuccess, setAppointmentSuccess] = useState("");

  const [featuredDoctors, setFeaturedDoctors] =
  useState([]);

  const [doctorsLoading, setDoctorsLoading] =
  useState(true);

    // =========================
  // LOAD FEATURED DOCTORS
  // =========================

  useEffect(() => {
    const fetchFeaturedDoctors = async () => {
      try {
        setDoctorsLoading(true);

        const response = await fetch(
          "http://localhost:5000/api/doctors"
        );

        const data = await response.json();

        if (!response.ok) {
          console.error(
            "Could not load featured doctors:",
            data.message
          );
          return;
        }

        const realDoctors =
          data.doctors || [];

        // Për momentin shfaqim deri në 4
        // doktorë realë të aprovuar.
        setFeaturedDoctors(
          realDoctors.slice(0, 4)
        );
      } catch (error) {
        console.error(
          "Load featured doctors error:",
          error
        );
      } finally {
        setDoctorsLoading(false);
      }
    };

    fetchFeaturedDoctors();
  }, []);

  useEffect(() => {
    const successMessage = sessionStorage.getItem("appointmentSuccess");

    if (!successMessage) return;

    sessionStorage.removeItem("appointmentSuccess");

    setAppointmentSuccess(successMessage);

    setTimeout(() => {
      setAppointmentSuccess("");
    }, 5000);
  }, []);

  const scrollServices = (direction) => {
  const slider = sliderRef.current;

      if (!slider) return;

      const scrollAmount = 350;
      const maxScroll = slider.scrollWidth - slider.clientWidth;

      if (direction === "right") {
        if (slider.scrollLeft >= maxScroll - 10) {
          slider.scrollTo({
            left: 0,
            behavior: "smooth",
          });
        } else {
          slider.scrollBy({
            left: scrollAmount,
            behavior: "smooth",
          });
        }
      }

      if (direction === "left") {
        if (slider.scrollLeft <= 10) {
          slider.scrollTo({
            left: maxScroll,
            behavior: "smooth",
          });
        } else {
          slider.scrollBy({
            left: -scrollAmount,
            behavior: "smooth",
          });
        }
      }
    };

      // =========================
  // MEDICAL SERVICES
  // =========================

  const medicalServices = [
    {
      label: "General Medicine",
      value: "General Practitioner",
      icon: "🩺",
      description:
        "General medical consultations and routine health checkups.",
    },
    {
      label: "Family Medicine",
      value: "Family Physician",
      icon: "🏥",
      description:
        "Ongoing healthcare for individuals and families.",
    },
    {
      label: "Cardiology",
      value: "Cardiologist",
      icon: "❤️",
      description:
        "Professional consultations and care for your heart health.",
    },
    {
      label: "Dermatology",
      value: "Dermatologist",
      icon: "✨",
      description:
        "Professional care for your skin, hair, and nails.",
    },
    {
      label: "Dentistry",
      value: "Dentist",
      icon: "🦷",
      description:
        "Dental examinations, treatments, and oral healthcare.",
    },
    {
      label: "Neurology",
      value: "Neurologist",
      icon: "🧠",
      description:
        "Specialist consultations for neurological health concerns.",
    },
    {
      label: "Paediatrics",
      value: "Paediatrician",
      icon: "🧸",
      description:
        "Healthcare services and medical checkups for children.",
    },
    {
      label: "Ophthalmology",
      value: "Ophthalmologist",
      icon: "👁️",
      description:
        "Eye examinations and specialist care for your vision.",
    },
    {
      label: "Orthopaedics",
      value: "Orthopaedist",
      icon: "🦴",
      description:
        "Care for bones, joints, muscles, and mobility problems.",
    },
    {
      label: "Gynaecology",
      value: "Gynaecologist",
      icon: "🌸",
      description:
        "Specialist consultations and reproductive healthcare.",
    },
    {
      label: "Psychiatry",
      value: "Psychiatrist",
      icon: "💬",
      description:
        "Professional mental health assessment and care.",
    },
    {
      label: "Urology",
      value: "Urologist",
      icon: "🩺",
      description:
        "Specialist care for urinary and urological conditions.",
    },
    {
      label: "Oncology",
      value: "Oncologist",
      icon: "🎗️",
      description:
        "Specialist consultations for cancer-related healthcare.",
    },
    {
      label: "Radiology",
      value: "Radiologist",
      icon: "🔬",
      description:
        "Medical imaging and specialist diagnostic services.",
    },
    {
      label: "Surgery",
      value: "Surgeon",
      icon: "🏥",
      description:
        "Surgical consultations and specialist care.",
    },
    {
      label: "Endocrinology",
      value: "Endocrinologist",
      icon: "🧬",
      description:
        "Care for hormonal and metabolic health conditions.",
    },
    {
      label: "Gastroenterology",
      value: "Gastroenterologist",
      icon: "🩺",
      description:
        "Specialist care for digestive system health.",
    },
    {
      label: "Pulmonology",
      value: "Pulmonologist",
      icon: "🫁",
      description:
        "Specialist consultations for lung and respiratory health.",
    },
    {
      label: "Nephrology",
      value: "Nephrologist",
      icon: "🩺",
      description:
        "Specialist care for kidney health and related conditions.",
    },
    {
      label: "Rheumatology",
      value: "Rheumatologist",
      icon: "🦴",
      description:
        "Care for joints and rheumatic health conditions.",
    },
    {
      label: "Haematology",
      value: "Haematologist",
      icon: "🩸",
      description:
        "Specialist consultations for blood-related conditions.",
    },
    {
      label: "Allergology",
      value: "Allergist",
      icon: "🌿",
      description:
        "Diagnosis and specialist care for allergies.",
    },
    {
      label: "Immunology",
      value: "Immunologist",
      icon: "🛡️",
      description:
        "Specialist care for immune system conditions.",
    },
    {
      label: "Infectious Diseases",
      value: "Infectious Disease Specialist",
      icon: "🦠",
      description:
        "Specialist consultations for infectious diseases.",
    },
    {
      label: "ENT",
      value: "Otolaryngologist",
      icon: "👂",
      description:
        "Care for ear, nose, and throat conditions.",
    },
    {
      label: "Plastic Surgery",
      value: "Plastic Surgeon",
      icon: "🏥",
      description:
        "Plastic and reconstructive surgery consultations.",
    },
    {
      label: "Vascular Surgery",
      value: "Vascular Surgeon",
      icon: "🩸",
      description:
        "Specialist surgical care for vascular conditions.",
    },
    {
      label: "Neurosurgery",
      value: "Neurosurgeon",
      icon: "🧠",
      description:
        "Specialist surgical care for neurological conditions.",
    },
    {
      label: "Anaesthesiology",
      value: "Anaesthesiologist",
      icon: "💉",
      description:
        "Anaesthesia and perioperative medical care.",
    },
    {
      label: "Emergency Medicine",
      value: "Emergency Medicine Physician",
      icon: "🚑",
      description:
        "Medical care for urgent and emergency health needs.",
    },
    {
      label: "Sports Medicine",
      value: "Sports Medicine Physician",
      icon: "🏃",
      description:
        "Care for sports injuries, movement, and physical performance.",
    },
    {
      label:
        "Physical Medicine & Rehabilitation",
      value: "Physiatrist",
      icon: "♿",
      description:
        "Rehabilitation care focused on mobility and recovery.",
    },
  ];

      const handleServiceClick = (
      specialty
    ) => {
      sessionStorage.setItem(
        "doctorSpecialtyFilter",
        specialty
      );

      window.location.href = "/doctors";
    };


    // =========================
    // BOOK SELECTED DOCTOR
    // =========================

    const handleBookDoctor = (doctor) => {
      const user = JSON.parse(
        localStorage.getItem("user") ||
          sessionStorage.getItem("user") ||
          "null"
      );

      if (!user) {
        window.location.href = "/login";
        return;
      }

      sessionStorage.setItem(
        "selectedDoctor",
        JSON.stringify({
          id: doctor._id,

          name:
            doctor.user?.name ||
            "Doctor",

          specialties:
            doctor.specialties?.length > 0
              ? doctor.specialties
              : doctor.specialty
              ? [doctor.specialty]
              : [],

          location: doctor.location || "",
        })
      );

      window.location.href =
        "/book-appointment";
    };

  return (
    <main>
            {appointmentSuccess && (
          <div className="appointment-success-toast">
          <div className="success-toast-icon">✓</div>

          <div className="success-toast-content">
            <strong>Appointment confirmed</strong>
            <span>{appointmentSuccess}</span>
          </div>

          <button
            type="button"
            className="success-toast-close"
            onClick={() => setAppointmentSuccess("")}
            aria-label="Close notification"
          >
            ×
          </button>
        </div>
      )}
      {/* HERO SECTION */}
      <section className="hero">
        <div className="hero-content">
          <p className="hero-small">Your health, our priority</p>

          <h1>
            Healthcare made <span>simple.</span>
          </h1>

          <p className="hero-text">
            Book and manage your medical appointments easily.
            Find the right doctor and choose the time that works best for you.
          </p>

          <div className="hero-buttons">
            <button
              className="primary-btn"
              onClick={handleBookAppointment}
            >
              Book Appointment
            </button>

            <button className="secondary-btn">
              Our Services
            </button>
          </div>
        </div>

        <div className="hero-image">
          <img
            src="/Designer.png"
            alt="MyAppointment healthcare"
          />
        </div>
      </section>

        {/* SERVICES */}

      <section className="services" id="services">
        <div className="section-title">
          <p>Our Services</p>

          <h2>
            Find care by medical specialty
          </h2>

          <span className="services-subtitle">
            Choose a medical specialty to find
            available doctors.
          </span>
        </div>

        <div className="services-slider-wrapper">

          {/* LEFT */}

          <button
            type="button"
            className="slider-btn slider-left"
            onClick={() =>
              scrollServices("left")
            }
            aria-label="Previous services"
          >
            ‹
          </button>

          {/* CARDS */}

          <div
            className="service-cards"
            ref={sliderRef}
          >
            {medicalServices.map(
              (service) => (
                <button
                  type="button"
                  className="service-card service-card-clickable"
                  key={service.value}
                  onClick={() =>
                    handleServiceClick(
                      service.value
                    )
                  }
                >
                  <div className="service-icon">
                    {service.icon}
                  </div>

                  <h3>
                    {service.label}
                  </h3>

                  <p>
                    {service.description}
                  </p>

                  <span className="service-card-action">
                    Find Doctors →
                  </span>
                </button>
              )
            )}
          </div>

          {/* RIGHT */}

          <button
            type="button"
            className="slider-btn slider-right"
            onClick={() =>
              scrollServices("right")
            }
            aria-label="Next services"
          >
            ›
          </button>
        </div>
      </section>
            
            {/* FEATURED DOCTORS */}

        <section className="popular-doctors">
          <div className="section-title">
            <p>Our Specialists</p>

            <h2>Featured Doctors</h2>

            <span className="featured-doctors-subtitle">
              Meet some of our verified healthcare
              professionals.
            </span>
          </div>

          {doctorsLoading ? (
            <div className="home-doctors-state">
              Loading doctors...
            </div>
          ) : featuredDoctors.length === 0 ? (
            <div className="home-doctors-state">
              No doctors are currently available.
            </div>
          ) : (
            <div className="doctors-grid">
              {featuredDoctors.map(
                (doctor) => {
                  const doctorName =
                    doctor.user?.name ||
                    "Doctor";

                  const specialties =
                    doctor.specialties?.length >
                    0
                      ? doctor.specialties
                      : doctor.specialty
                      ? [doctor.specialty]
                      : [];

                  const initial =
                    doctorName
                      .charAt(0)
                      .toUpperCase();

                  return (
                    <div
                      className="doctor-card"
                      key={doctor._id}
                    >
                     {/* PROFILE IMAGE */}

                    <div className="doctor-image doctor-avatar-image">
                      {doctor.profileImage ? (
                        <img
                          src={`http://localhost:5000/${doctor.profileImage}`}
                          alt={doctorName}
                          className="doctor-profile-image"
                        />
                      ) : (
                        <div className="doctor-list-avatar">
                          {initial}
                        </div>
                      )}
                    </div>

                      {/* INFO */}

                      <div className="doctor-info">

                        <div className="doctor-specialties">
                          {specialties.map(
                            (specialty) => (
                              <span
                                className="doctor-specialty"
                                key={specialty}
                              >
                                {specialty}
                              </span>
                            )
                          )}
                        </div>

                        <h3>
                          {doctorName}
                        </h3>

                        <p className="doctor-location">
                          📍{" "}
                          {doctor.location ||
                            "Location not provided"}
                        </p>

                        <p className="doctor-experience">
                          {doctor.experience || 0}{" "}
                          {Number(
                            doctor.experience
                          ) === 1
                            ? "year"
                            : "years"}{" "}
                          of experience
                        </p>

                        {/* RATING */}

                        <div className="doctor-rating">
                          <span className="doctor-rating-star">
                            ★
                          </span>

                          <strong>
                            {Number(
                              doctor.averageRating || 0
                            ).toFixed(1)}
                          </strong>

                          <small>
                            ({doctor.reviewCount || 0}{" "}
                            {Number(doctor.reviewCount) === 1
                              ? "review"
                              : "reviews"})
                          </small>
                        </div>

                        <p className="availability">
                          ● Verified doctor
                        </p>

                        <div className="doctor-buttons">
                          <button
                              type="button"
                              className="profile-btn"
                              onClick={() => {
                                window.location.href =
                                  `/doctor/${doctor.user?._id}`;
                              }}
                            >
                              View Profile
                          </button>

                          <button
                            type="button"
                            className="doctor-book-btn"
                            onClick={() =>
                              handleBookDoctor(
                                doctor
                              )
                            }
                          >
                            Book
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                }
              )}
            </div>
          )}

          <div className="view-all-doctors">
            <button
              type="button"
              onClick={() => {
                window.location.href =
                  "/doctors";
              }}
            >
              View All Doctors
            </button>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="how-it-works">
          <div className="section-title">
            <p>Simple &amp; Fast</p>
            <h2>Book your appointment in 3 steps</h2>
          </div>

          <div className="steps">
            <div className="step">
              <span>01</span>
              <h3>Choose a Doctor</h3>
              <p>
                Find the right healthcare professional for your needs.
              </p>
            </div>

            <div className="step">
              <span>02</span>
              <h3>Select a Time</h3>
              <p>
                Choose an available date and time that works for you.
              </p>
            </div>

            <div className="step">
              <span>03</span>
              <h3>Book Appointment</h3>
              <p>
                Confirm your appointment and you&apos;re ready to go.
              </p>
            </div>
          </div>
        </section>

      {/* WHY US */}
      <section className="why-us">
        <div className="why-content">
          <p className="section-small">
            Why MyAppointment?
          </p>

          <h2>Your healthcare, made easier.</h2>

          <p>
            MyAppointment helps you find healthcare professionals
            and manage your appointments in one simple place.
          </p>

          <div className="benefit">
            <span>✓</span>
            Easy online booking
          </div>

          <div className="benefit">
            <span>✓</span>
            Qualified healthcare professionals
          </div>

          <div className="benefit">
            <span>✓</span>
            Simple appointment management
          </div>

          <div className="benefit">
            <span>✓</span>
            Fast and easy to use
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta">
        <h2>Ready to book your appointment?</h2>

        <p>
          Find the right doctor and schedule your visit today.
        </p>

        <button onClick={handleBookAppointment}>
          Book Appointment
        </button>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <div>
          <h3>MyAppointment</h3>
          <p>
            Making healthcare appointments simple and accessible.
          </p>
        </div>

        <div className="footer-links">
          <h4>Quick Links</h4>

          <a href="/">Home</a>
          <a href="#services">Services</a>
          <a href="#appointments">Appointments</a>
          <a href="#about">About Us</a>
        </div>

        <div>
          <h4>Contact</h4>
          <p>Prishtina, Kosovo</p>
          <p>info@myappointment.com</p>
        </div>

        <div>
          <h4>Opening Hours</h4>
          <p>Mon - Fri: 08:00 - 20:00</p>
          <p>Sat: 09:00 - 17:00</p>
        </div>
      </footer>
    </main>
  );
};


export default Home;