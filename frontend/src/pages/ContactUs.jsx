import { useState } from "react";
import "./ContactUs.css";

function ContactUs() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState({
    type: "",
    message: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (form.name.trim().length < 2) {
      newErrors.name = "Please enter your full name.";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      newErrors.email = "Please enter a valid email address.";
    }

    if (!form.subject.trim()) {
      newErrors.subject = "Please select a subject.";
    }

    if (form.message.trim().length < 10) {
      newErrors.message =
        "Your message must contain at least 10 characters.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
  e.preventDefault();

  setFeedback({ type: "", message: "" });

  if (!validateForm()) return;

  setLoading(true);

  try {
    const response = await fetch(
      "http://localhost:5000/api/contact",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message || "Failed to send message."
      );
    }

    setFeedback({
      type: "success",
      message: "Your message has been sent successfully!",
    });

    setForm({
      name: "",
      email: "",
      subject: "",
      message: "",
    });

    setErrors({});
  } catch (error) {
    setFeedback({
      type: "error",
      message: error.message || "Something went wrong.",
    });
  } finally {
    setLoading(false);
  }
};

  return (
    <main className="contact-page">
      <section className="contact-hero">
        <span className="contact-label">
          CONTACT MYAPPOINTMENT
        </span>

        <h1>
          We're here to <span>help you.</span>
        </h1>

        <p>
          Have a question, suggestion, or need assistance?
          Send us a message and we'll be happy to help.
        </p>
      </section>

      <section className="contact-content">
        <div className="contact-info">
          <span className="contact-label">
            GET IN TOUCH
          </span>

          <h2>Let's talk.</h2>

          <p>
            Whether you're a patient looking for
            assistance or a doctor interested in
            our platform, we'd love to hear from you.
          </p>

          <div className="contact-info-card">
            <div className="contact-info-icon">✉</div>

            <div>
              <h3>Send us a message</h3>
              <p>
                Use the contact form to reach
                our support team.
              </p>
            </div>
          </div>

          <div className="contact-info-card">
            <div className="contact-info-icon">✓</div>

            <div>
              <h3>We're here to help</h3>
              <p>
                Questions about appointments,
                accounts, or using MyAppointment?
                Let us know.
              </p>
            </div>
          </div>
        </div>

        <div className="contact-form-card">
          <h2>Send a Message</h2>

          <p className="contact-form-description">
            Fill out the form below to get in touch.
          </p>

          <form onSubmit={handleSubmit} noValidate>
            <div className="contact-field">
              <label htmlFor="contact-name">
                Full Name
              </label>

              <input
                id="contact-name"
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Enter your full name"
                autoComplete="name"
              />

              {errors.name && (
                <small className="contact-error">
                  {errors.name}
                </small>
              )}
            </div>

            <div className="contact-field">
              <label htmlFor="contact-email">
                Email Address
              </label>

              <input
                id="contact-email"
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="Enter your email"
                autoComplete="email"
              />

              {errors.email && (
                <small className="contact-error">
                  {errors.email}
                </small>
              )}
            </div>

            <div className="contact-field">
              <label htmlFor="contact-subject">
                Subject
              </label>

              <select
                id="contact-subject"
                name="subject"
                value={form.subject}
                onChange={handleChange}
              >
                <option value="">
                  Select a subject
                </option>

                <option value="Appointment Support">
                  Appointment Support
                </option>

                <option value="Account Support">
                  Account Support
                </option>

                <option value="Doctor Registration">
                  Doctor Registration
                </option>

                <option value="Feedback">
                  Feedback & Suggestions
                </option>

                <option value="Other">
                  Other
                </option>
              </select>

              {errors.subject && (
                <small className="contact-error">
                  {errors.subject}
                </small>
              )}
            </div>

            <div className="contact-field">
              <label htmlFor="contact-message">
                Your Message
              </label>

              <textarea
                id="contact-message"
                name="message"
                value={form.message}
                onChange={handleChange}
                placeholder="Tell us how we can help..."
                rows="6"
                maxLength={2000}
              />

              <div className="contact-field-footer">
                {errors.message ? (
                  <small className="contact-error">
                    {errors.message}
                  </small>
                ) : (
                  <span />
                )}

                <small>
                  {form.message.length}/2000
                </small>
              </div>
            </div>

            {feedback.message && (
              <div
                className={`contact-feedback ${feedback.type}`}
                role="status"
              >
                {feedback.message}
              </div>
            )}

            <button
              type="submit"
              className="contact-submit-btn"
              disabled={loading}
            >
              {loading ? "Sending..." : "Send Message"}
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}

export default ContactUs;