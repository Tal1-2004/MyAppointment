import "./AboutUs.css";

function AboutUs() {
  return (
    <main className="about-page">
      <section className="about-hero">
        <span className="about-label">
          ABOUT MYAPPOINTMENT
        </span>

        <h1>
          Healthcare appointments,
          <span> made simpler.</span>
        </h1>

        <p>
          MyAppointment is a modern healthcare
          appointment platform designed to make
          connecting patients with doctors easier,
          faster, and more convenient.
        </p>

        <div className="about-hero-actions">
          <a href="/doctors" className="about-primary-btn">
            Find a Doctor
          </a>

          <a href="/for-doctors" className="about-secondary-btn">
            For Doctors
          </a>
        </div>
      </section>

      <section className="about-mission">
        <div className="about-section-heading">
          <span className="about-label">OUR MISSION</span>

          <h2>Making healthcare more accessible</h2>

          <p>
            We believe that finding the right doctor
            and booking an appointment should be
            simple and stress-free.
          </p>
        </div>

        <div className="about-cards">
          <article className="about-card">
            <div className="about-card-icon">01</div>

            <h3>Easy Booking</h3>

            <p>
              Browse doctors, check their availability,
              and book appointments in just a few steps.
            </p>
          </article>

          <article className="about-card">
            <div className="about-card-icon">02</div>

            <h3>Better Communication</h3>

            <p>
              Stay connected with your healthcare
              provider through a convenient
              messaging experience.
            </p>
          </article>

          <article className="about-card">
            <div className="about-card-icon">03</div>

            <h3>Smarter Healthcare</h3>

            <p>
              Manage your appointments and access
              helpful features designed to support
              your healthcare journey.
            </p>
          </article>
        </div>
      </section>

      <section className="about-how">
        <div className="about-section-heading">
          <span className="about-label">HOW IT WORKS</span>

          <h2>Three simple steps</h2>
        </div>

        <div className="about-steps">
          <div className="about-step">
            <span>1</span>
            <h3>Find a Doctor</h3>
            <p>
              Explore available doctors and
              their professional profiles.
            </p>
          </div>

          <div className="about-step">
            <span>2</span>
            <h3>Choose a Time</h3>
            <p>
              Select an available appointment
              that works for your schedule.
            </p>
          </div>

          <div className="about-step">
            <span>3</span>
            <h3>Manage Your Appointment</h3>
            <p>
              Keep track of your bookings
              through your personal dashboard.
            </p>
          </div>
        </div>
      </section>

      <section className="about-cta">
        <h2>Ready to get started?</h2>

        <p>
          Discover a simpler way to connect
          with healthcare professionals.
        </p>

        <a href="/doctors">
          Explore Doctors
        </a>
      </section>
    </main>
  );
}

export default AboutUs;