require("dotenv").config();

const nodemailer = require("nodemailer");

console.log("EMAIL SERVICE CHECK:", {
  userLoaded: Boolean(process.env.EMAIL_USER),
  passLoaded: Boolean(process.env.EMAIL_PASS),
});

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

  // ==============================
  // EMAIL VERIFICATION
  // ==============================

  const sendVerificationEmail = async ({
    email,
    name,
    verificationToken,
  }) => {
    const verificationUrl =
      `http://localhost:5173/verify-email?token=${verificationToken}`;

    const info = await transporter.sendMail({
      from: `"MyAppointment" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: "Verify your email - MyAppointment",

      text: `
  Hi ${name},

  Thank you for registering with MyAppointment.

  Please verify your email address using the link below:

  ${verificationUrl}

  This verification link expires in 1 hour.

  If you did not create this account, you can ignore this email.

  MyAppointment
      `,

      html: `
        <div style="
          background:#f0fdf7;
          padding:40px 20px;
          font-family:Arial,sans-serif;
          color:#263b3a;
        ">
          <div style="
            max-width:600px;
            margin:auto;
            background:#ffffff;
            border:1px solid #e1eee9;
            border-radius:16px;
            overflow:hidden;
          ">
            <div style="
              background:#18a875;
              padding:24px;
              text-align:center;
              color:#ffffff;
            ">
              <h1 style="
                margin:0;
                font-size:24px;
              ">
                MyAppointment
              </h1>

              <p style="
                margin:8px 0 0;
              ">
                Email Verification
              </p>
            </div>

            <div style="
              padding:32px;
              text-align:center;
            ">
              <div style="
                width:56px;
                height:56px;
                margin:auto;
                background:#ecfdf5;
                color:#18a875;
                border-radius:50%;
                line-height:56px;
                font-size:26px;
                font-weight:bold;
              ">
                ✓
              </div>

              <h2 style="
                color:#16332b;
                margin:18px 0 10px;
              ">
                Verify your email address
              </h2>

              <p style="
                color:#64748b;
                line-height:1.6;
                margin-bottom:24px;
              ">
                Hi ${name}, thank you for registering with
                MyAppointment. Please verify your email address
                before signing in.
              </p>

              <a
                href="${verificationUrl}"
                style="
                  display:inline-block;
                  padding:13px 24px;
                  background:#18a875;
                  color:#ffffff;
                  text-decoration:none;
                  border-radius:9px;
                  font-weight:bold;
                  font-size:14px;
                "
              >
                Verify Email
              </a>

              <p style="
                color:#94a3b8;
                font-size:13px;
                line-height:1.6;
                margin-top:24px;
              ">
                This verification link expires in 1 hour.
                If you did not create this account, you can
                ignore this email.
              </p>
            </div>

            <div style="
              padding:18px;
              background:#f8faf9;
              color:#94a3b8;
              text-align:center;
              font-size:12px;
            ">
              MyAppointment • Email verification
            </div>
          </div>
        </div>
      `,
    });
    console.log("Verification email result:", {
    accepted: info.accepted,
    rejected: info.rejected,
    messageId: info.messageId,
  });
  };

// ==============================
// APPOINTMENT CONFIRMATION EMAIL
// ==============================

const sendAppointmentConfirmation = async ({
  email,
  patientName,
  doctorName,
  specialty,
  date,
  time,
  bookingId,

  // Clinic information
  clinicName,
  clinicAddress,
  clinicLatitude,
  clinicLongitude,
}) => {
  const formattedDate = new Date(
    date
  ).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  // Google Maps directions link
  const directionsUrl =
    clinicLatitude != null &&
    clinicLongitude != null
      ? `https://www.google.com/maps/dir/?api=1&destination=${clinicLatitude},${clinicLongitude}`
      : "";

  await transporter.sendMail({
    from: `"MyAppointment" <${process.env.EMAIL_USER}>`,
    to: email,

    subject:
      "Appointment Confirmation - MyAppointment",

    // ==============================
    // PLAIN TEXT VERSION
    // ==============================

    text: `
Appointment Confirmed

Patient: ${patientName}
Doctor: ${doctorName}
Specialty: ${specialty}
Date: ${formattedDate}
Time: ${time}
Booking ID: ${bookingId}

${clinicName ? `Clinic: ${clinicName}` : ""}
${clinicAddress ? `Address: ${clinicAddress}` : ""}
${
  directionsUrl
    ? `Get Directions: ${directionsUrl}`
    : ""
}

Please arrive 10 minutes before your scheduled appointment.

MyAppointment
    `,

    // ==============================
    // HTML VERSION
    // ==============================

    html: `
      <div style="
        background:#f0fdf7;
        padding:40px 20px;
        font-family:Arial,sans-serif;
        color:#263b3a;
      ">
        <div style="
          max-width:600px;
          margin:auto;
          background:#ffffff;
          border:1px solid #e1eee9;
          border-radius:16px;
          overflow:hidden;
        ">

          <!-- HEADER -->

          <div style="
            background:#18a875;
            padding:24px;
            text-align:center;
            color:white;
          ">
            <h1 style="
              margin:0;
              font-size:24px;
            ">
              MyAppointment
            </h1>

            <p style="
              margin:8px 0 0;
            ">
              Appointment Confirmation
            </p>
          </div>

          <!-- CONTENT -->

          <div style="padding:30px;">

            <!-- SUCCESS -->

            <div style="
              text-align:center;
              margin-bottom:28px;
            ">
              <div style="
                width:55px;
                height:55px;
                margin:auto;
                background:#ecfdf5;
                color:#18a875;
                border-radius:50%;
                line-height:55px;
                font-size:30px;
                font-weight:bold;
              ">
                ✓
              </div>

              <h2 style="
                color:#16332b;
                margin-bottom:5px;
              ">
                Appointment Confirmed
              </h2>

              <p style="
                color:#64748b;
                margin:0;
              ">
                Your appointment has been booked successfully.
              </p>
            </div>

            <!-- APPOINTMENT DETAILS -->

            <div style="
              border:1px solid #e5eee9;
              border-radius:12px;
              overflow:hidden;
            ">

              <div style="
                padding:14px 18px;
                border-bottom:1px solid #edf2f0;
              ">
                <strong>Patient:</strong>
                ${patientName}
              </div>

              <div style="
                padding:14px 18px;
                border-bottom:1px solid #edf2f0;
              ">
                <strong>Doctor:</strong>
                ${doctorName}
              </div>

              <div style="
                padding:14px 18px;
                border-bottom:1px solid #edf2f0;
              ">
                <strong>Specialty:</strong>
                ${specialty}
              </div>

              <div style="
                padding:14px 18px;
                border-bottom:1px solid #edf2f0;
              ">
                <strong>Date:</strong>
                ${formattedDate}
              </div>

              <div style="
                padding:14px 18px;
                border-bottom:1px solid #edf2f0;
              ">
                <strong>Time:</strong>
                ${time}
              </div>

              <div style="
                padding:14px 18px;
              ">
                <strong>Booking ID:</strong>
                ${bookingId}
              </div>

            </div>

            <!-- CLINIC LOCATION -->

            ${
              clinicName ||
              clinicAddress ||
              directionsUrl
                ? `
                  <div style="
                    margin-top:20px;
                    padding:20px;
                    background:#f8faf9;
                    border:1px solid #e5eee9;
                    border-radius:12px;
                  ">

                    <h3 style="
                      margin:0 0 15px;
                      color:#183a31;
                      font-size:16px;
                    ">
                      Clinic Location
                    </h3>

                    ${
                      clinicName
                        ? `
                          <div style="
                            margin-bottom:12px;
                          ">
                            <div style="
                              color:#94a3b8;
                              font-size:11px;
                              font-weight:bold;
                              text-transform:uppercase;
                              margin-bottom:4px;
                            ">
                              Clinic
                            </div>

                            <div style="
                              color:#334155;
                              font-size:14px;
                              font-weight:bold;
                            ">
                              ${clinicName}
                            </div>
                          </div>
                        `
                        : ""
                    }

                    ${
                      clinicAddress
                        ? `
                          <div style="
                            margin-bottom:${
                              directionsUrl
                                ? "18px"
                                : "0"
                            };
                          ">
                            <div style="
                              color:#94a3b8;
                              font-size:11px;
                              font-weight:bold;
                              text-transform:uppercase;
                              margin-bottom:4px;
                            ">
                              Address
                            </div>

                            <div style="
                              color:#475569;
                              font-size:14px;
                              line-height:1.5;
                            ">
                              ${clinicAddress}
                            </div>
                          </div>
                        `
                        : ""
                    }

                    ${
                      directionsUrl
                        ? `
                          <div style="
                            text-align:center;
                            margin-top:18px;
                          ">
                            <a
                              href="${directionsUrl}"
                              target="_blank"
                              style="
                                display:inline-block;
                                padding:12px 22px;
                                background:#18a875;
                                color:#ffffff;
                                text-decoration:none;
                                border-radius:9px;
                                font-weight:bold;
                                font-size:14px;
                              "
                            >
                              Get Directions
                            </a>
                          </div>
                        `
                        : ""
                    }

                  </div>
                `
                : ""
            }

            <!-- ARRIVAL NOTICE -->

            <p style="
              margin-top:25px;
              padding:14px;
              color:#475569;
              background:#f8faf9;
              border-radius:8px;
              text-align:center;
              font-size:14px;
            ">
              Please arrive 10 minutes before your scheduled appointment.
            </p>

          </div>

          <!-- FOOTER -->

          <div style="
            padding:18px;
            background:#f8faf9;
            color:#94a3b8;
            text-align:center;
            font-size:12px;
          ">
            MyAppointment • Appointment confirmation
          </div>

        </div>
      </div>
    `,
  });
};

// ==============================
// APPOINTMENT COMPLETED EMAIL
// ==============================

const sendAppointmentCompletedEmail = async ({
  email,
  patientName,
  doctorName,
  specialty,
  date,
  time,
  appointmentId,
  reviewToken,
}) => {
  const formattedDate =
    new Date(date).toLocaleDateString(
      "en-GB",
      {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      }
    );

  const reviewUrl =
    `http://localhost:5173/appointments/${appointmentId}/review?token=${reviewToken}`;

  await transporter.sendMail({
    from:
      `"MyAppointment" <${process.env.EMAIL_USER}>`,

    to: email,

    subject:
      "How was your appointment? - MyAppointment",

    text: `
Thank you for choosing MyAppointment!

Hi ${patientName},

Your appointment with ${doctorName} has been completed.

Appointment details:
Doctor: ${doctorName}
Specialty: ${specialty}
Time: ${time}
Date: ${formattedDate}

We would love to hear about your experience.

Rate your appointment:
${reviewUrl}

Your feedback helps us improve MyAppointment and helps other patients.

Thank you,
MyAppointment
    `,

    html: `
      <div style="
        background:#f0fdf7;
        padding:40px 20px;
        font-family:Arial,sans-serif;
        color:#263b3a;
      ">
        <div style="
          max-width:600px;
          margin:auto;
          background:#ffffff;
          border:1px solid #e1eee9;
          border-radius:16px;
          overflow:hidden;
        ">

          <div style="
            background:#18a875;
            padding:24px;
            text-align:center;
            color:white;
          ">
            <h1 style="
              margin:0;
              font-size:24px;
            ">
              MyAppointment
            </h1>

            <p style="
              margin:8px 0 0;
            ">
              Thank you for your visit
            </p>
          </div>

          <div style="
            padding:32px;
          ">

            <div style="
              text-align:center;
              margin-bottom:28px;
            ">
              <div style="
                width:56px;
                height:56px;
                margin:auto;
                background:#ecfdf5;
                color:#18a875;
                border-radius:50%;
                line-height:56px;
                font-size:27px;
                font-weight:bold;
              ">
                ✓
              </div>

              <h2 style="
                color:#16332b;
                margin:16px 0 7px;
              ">
                Appointment completed
              </h2>

              <p style="
                color:#64748b;
                margin:0;
                line-height:1.6;
              ">
                Thank you for choosing
                MyAppointment, ${patientName}.
              </p>
            </div>

            <div style="
              border:1px solid #e5eee9;
              border-radius:12px;
              overflow:hidden;
              margin-bottom:25px;
            ">

              <div style="
                padding:14px 18px;
                border-bottom:1px solid #edf2f0;
              ">
                <strong>Doctor:</strong>
                ${doctorName}
              </div>

              <div style="
                padding:14px 18px;
                border-bottom:1px solid #edf2f0;
              ">
                <strong>Specialty:</strong>
                ${specialty}
              </div>

              <div style="
                padding:14px 18px;
                border-bottom:1px solid #edf2f0;
              ">
                <strong>Time:</strong>
                ${time}
              </div>

              <div style="
                padding:14px 18px;
              ">
                <strong>Date:</strong>
                ${formattedDate}
              </div>

            </div>

            <div style="
              padding:22px;
              background:#f8faf9;
              border-radius:12px;
              text-align:center;
            ">

              <h3 style="
                margin:0 0 8px;
                color:#183a31;
              ">
                How was your experience?
              </h3>

              <div style="
                color:#f5b301;
                font-size:27px;
                letter-spacing:3px;
                margin:12px 0;
              ">
                ★★★★★
              </div>

              <p style="
                color:#64748b;
                font-size:14px;
                line-height:1.6;
                margin:0 0 18px;
              ">
                Rate your appointment and
                leave a comment or feedback.
                Your experience can help us
                improve and help other patients.
              </p>

              <a
                href="${reviewUrl}"
                style="
                  display:inline-block;
                  padding:12px 22px;
                  background:#18a875;
                  color:#ffffff;
                  text-decoration:none;
                  border-radius:9px;
                  font-weight:bold;
                  font-size:14px;
                "
              >
                Rate Your Visit
              </a>
            </div>

          </div>

          <div style="
            padding:18px;
            background:#f8faf9;
            color:#94a3b8;
            text-align:center;
            font-size:12px;
          ">
            MyAppointment • Thank you for
            trusting us with your healthcare
          </div>

        </div>
      </div>
    `,
  });
};
// ==============================
// TWO-FACTOR AUTHENTICATION EMAIL
// ==============================

const sendTwoFactorCode = async ({
  email,
  name,
  code,
}) => {
  await transporter.sendMail({
    from:
      `"MyAppointment" <${process.env.EMAIL_USER}>`,

    to: email,

    subject:
      "Your security code - MyAppointment",

    text: `
Hi ${name},

Your MyAppointment two-factor authentication code is:

${code}

This code will expire shortly.

If you did not try to sign in, please ignore this email.

MyAppointment
    `,

    html: `
      <div style="
        background:#f0fdf7;
        padding:40px 20px;
        font-family:Arial,sans-serif;
        color:#263b3a;
      ">
        <div style="
          max-width:600px;
          margin:auto;
          background:#ffffff;
          border:1px solid #e1eee9;
          border-radius:16px;
          overflow:hidden;
        ">

          <div style="
            background:#18a875;
            padding:24px;
            text-align:center;
            color:#ffffff;
          ">
            <h1 style="
              margin:0;
              font-size:24px;
            ">
              MyAppointment
            </h1>

            <p style="
              margin:8px 0 0;
            ">
              Two-Factor Authentication
            </p>
          </div>

          <div style="
            padding:32px;
            text-align:center;
          ">

            <h2 style="
              color:#16332b;
              margin:0 0 10px;
            ">
              Your security code
            </h2>

            <p style="
              color:#64748b;
              line-height:1.6;
            ">
              Hi ${name}, use the code below
              to complete your sign in.
            </p>

            <div style="
              margin:25px auto;
              padding:18px;
              max-width:260px;
              background:#ecfdf5;
              border:1px solid #b7ead5;
              border-radius:12px;
              color:#16332b;
              font-size:32px;
              font-weight:bold;
              letter-spacing:8px;
            ">
              ${code}
            </div>

            <p style="
              color:#94a3b8;
              font-size:13px;
              line-height:1.6;
            ">
              This code will expire shortly.
              If you did not try to sign in,
              please ignore this email.
            </p>

          </div>

          <div style="
            padding:18px;
            background:#f8faf9;
            color:#94a3b8;
            text-align:center;
            font-size:12px;
          ">
            MyAppointment • Account Security
          </div>

        </div>
      </div>
    `,
  });
};
// ==============================
// PASSWORD RESET EMAIL
// ==============================

const sendPasswordResetEmail = async ({
  email,
  name,
  resetToken,
}) => {
  const frontendUrl =
    process.env.FRONTEND_URL || "http://localhost:5173";

  const resetUrl =
    `${frontendUrl}/reset-password?token=${encodeURIComponent(resetToken)}`;

  await transporter.sendMail({
    from: `"MyAppointment" <${process.env.EMAIL_USER}>`,
    to: email,

    subject: "Reset your password - MyAppointment",

    text: `
Hi ${name},

We received a request to reset your MyAppointment password.

Use the following link to create a new password:

${resetUrl}

This link expires in 15 minutes.

If you did not request a password reset, you can safely ignore this email.

MyAppointment
    `,

    html: `
      <div style="
        background:#f0fdf7;
        padding:40px 20px;
        font-family:Arial,sans-serif;
        color:#263b3a;
      ">
        <div style="
          max-width:600px;
          margin:auto;
          background:#ffffff;
          border:1px solid #e1eee9;
          border-radius:16px;
          overflow:hidden;
        ">

          <div style="
            background:#18a875;
            padding:24px;
            text-align:center;
            color:#ffffff;
          ">
            <h1 style="margin:0;font-size:24px;">
              MyAppointment
            </h1>

            <p style="margin:8px 0 0;">
              Password Recovery
            </p>
          </div>

          <div style="
            padding:32px;
            text-align:center;
          ">

            <h2 style="
              color:#16332b;
              margin:0 0 12px;
            ">
              Reset your password
            </h2>

            <p style="
              color:#64748b;
              line-height:1.7;
              margin-bottom:24px;
            ">
              We received a request to reset your
              MyAppointment password.
              Click the button below to create
              a new password.
            </p>

            <a
              href="${resetUrl}"
              style="
                display:inline-block;
                padding:14px 28px;
                background:#18a875;
                color:#ffffff;
                text-decoration:none;
                border-radius:9px;
                font-weight:bold;
                font-size:14px;
              "
            >
              Reset Password
            </a>

            <p style="
              color:#64748b;
              font-size:13px;
              line-height:1.6;
              margin-top:26px;
            ">
              This link expires in
              <strong>15 minutes</strong>.
            </p>

            <p style="
              color:#94a3b8;
              font-size:13px;
              line-height:1.6;
            ">
              If you did not request a password reset,
              you can safely ignore this email.
            </p>

          </div>

          <div style="
            padding:18px;
            background:#f8faf9;
            color:#94a3b8;
            text-align:center;
            font-size:12px;
          ">
            MyAppointment • Account Security
          </div>

        </div>
      </div>
    `,
  });
};

const escapeHtml = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[char]);


  // ==============================
// CONTACT US - ADMIN REPLY EMAIL
// ==============================

const sendContactReplyEmail = async ({
  email,
  name,
  subject,
  reply,
}) => {
  const safeName = escapeHtml(name);
  const safeSubject = escapeHtml(subject);
  const safeReply = escapeHtml(reply);

  await transporter.sendMail({
    from: `"MyAppointment Support" <${process.env.EMAIL_USER}>`,

    to: email,
    replyTo: process.env.EMAIL_USER,

    subject: `Re: ${subject} - MyAppointment Support`,

    text: `
Hi ${safeName}, thank you for reaching

Thank you for contacting MyAppointment.

Our support team has responded to your request.

Your message subject:
${safeSubject}

Our response:
${safeReply}

If you have any further questions or need additional assistance,
simply reply to this email. Our support team will be happy to help.

Best regards,
MyAppointment Support Team
    `,

    html: `
      <div style="
        background:#f0fdf7;
        padding:40px 20px;
        font-family:Arial,sans-serif;
        color:#263b3a;
      ">
        <div style="
          max-width:600px;
          margin:auto;
          background:#ffffff;
          border:1px solid #e1eee9;
          border-radius:16px;
          overflow:hidden;
        ">

          <div style="
            background:#0aaa68;
            padding:25px;
            text-align:center;
            color:#ffffff;
          ">
            <h1 style="margin:0;font-size:24px;">
              MyAppointment
            </h1>

            <p style="margin:8px 0 0;">
              Support Team
            </p>
          </div>

          <div style="padding:32px;">

            <h2 style="
              color:#183b33;
              margin-top:0;
            ">
              Hello!
            </h2>

            <p style="
              color:#64748b;
              line-height:1.7;
            ">
              Hi ${name}, thank you for reaching
              out to MyAppointment.
            </p>

            <p style="
              color:#64748b;
              line-height:1.7;
            ">
              Our support team has reviewed
              your request and provided
              the following response.
            </p>

            <div style="
              background:#f8faf9;
              border:1px solid #e7efec;
              border-radius:12px;
              padding:20px;
              margin:25px 0;
            ">

              <p style="
                color:#64748b;
                font-size:12px;
                font-weight:bold;
                margin-top:0;
              ">
                SUBJECT
              </p>

              <h3 style="
                color:#183b33;
                margin-top:0;
              ">
                ${subject}
              </h3>

              <p style="
                color:#64748b;
                font-size:12px;
                font-weight:bold;
              ">
                SUPPORT RESPONSE
              </p>

              <p style="
                color:#334155;
                line-height:1.8;
                white-space:pre-wrap;
              ">
                ${reply}
              </p>
            </div>

            <p style="
              color:#64748b;
              line-height:1.7;
            ">
              If you need further assistance,
              please contact us again through
              MyAppointment.
            </p>

            <p style="
              color:#183b33;
              font-weight:bold;
              margin-top:25px;
            ">
              Best regards,<br/>
              MyAppointment Support Team
            </p>

          </div>

          <div style="
            padding:18px;
            background:#f8faf9;
            text-align:center;
            color:#94a3b8;
            font-size:12px;
          ">
            MyAppointment • Customer Support
          </div>

        </div>
      </div>
    `,
  });
};

module.exports = {
  sendVerificationEmail,
  sendTwoFactorCode,
  sendAppointmentConfirmation,
  sendAppointmentCompletedEmail,
  sendPasswordResetEmail,
  sendContactReplyEmail,
};