const OpenAI = require("openai");

const Service = require(
  "../models/Service"
);

const Doctor = require(
  "../models/Doctor"
);

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// ==============================
// BUILD SERVICES CONTEXT
// ==============================

const getServicesContext = async () => {
  const services = await Service.find({
    isActive: {
      $ne: false,
    },
  })
    .select(
      "name doctorSpecialty description"
    )
    .sort({
      name: 1,
    })
    .lean();

  if (services.length === 0) {
    return `
No active medical services are currently
listed in MyAppointment.
    `.trim();
  }

  return services
    .filter(
      (service) =>
        service.doctorSpecialty
    )
    .map(
      (service, index) => {
        const description =
          service.description?.trim()
            ? ` Description: ${service.description.trim()}.`
            : "";

        return (
          `${index + 1}. ` +
          `Service: ${service.name}. ` +
          `Doctor specialty: ${service.doctorSpecialty}.` +
          description
        );
      }
    )
    .join("\n");
};

// ==============================
// BUILD DOCTORS CONTEXT
// ==============================

const getDoctorsContext = async () => {
  const doctors = await Doctor.find({
    verificationStatus: "approved",
  })
    .select(
      "user specialty specialties location clinicName"
    )
    .populate(
      "user",
      "name"
    )
    .sort({
      createdAt: -1,
    })
    .lean();

  if (doctors.length === 0) {
    return `
No approved doctors are currently listed
in MyAppointment.
    `.trim();
  }

  return doctors
    .map((doctor, index) => {
      const specialties =
        Array.isArray(
          doctor.specialties
        ) &&
        doctor.specialties.length > 0
          ? doctor.specialties
          : doctor.specialty
          ? [doctor.specialty]
          : [];

      const doctorName =
        doctor.user?.name ||
        "Doctor";

      const specialtyText =
        specialties.length > 0
          ? specialties.join(", ")
          : "Specialty not provided";

      const locationText =
        doctor.location?.trim()
          ? doctor.location.trim()
          : "Location not provided";

      const clinicText =
        doctor.clinicName?.trim()
          ? doctor.clinicName.trim()
          : "Clinic not provided";

      return (
        `${index + 1}. ` +
        `Doctor: ${doctorName}. ` +
        `Specialties: ${specialtyText}. ` +
        `Location: ${locationText}. ` +
        `Clinic: ${clinicText}.`
      );
    })
    .join("\n");
};

// ==============================
// MYHEALTH ASSISTANT
// ==============================

const chatWithAssistant = async (
  req,
  res
) => {
  try {
    const { message } = req.body;

    if (
      typeof message !== "string" ||
      !message.trim()
    ) {
      return res.status(400).json({
        message:
          "Please enter a message.",
      });
    }

    const cleanMessage =
      message.trim();

    if (cleanMessage.length > 1500) {
      return res.status(400).json({
        message:
          "Message is too long.",
      });
    }

    // Load real MyAppointment data
    const [
      servicesContext,
      doctorsContext,
    ] = await Promise.all([
      getServicesContext(),
      getDoctorsContext(),
    ]);

    const instructions = `
You are MyHealth Assistant, the AI assistant
inside the MyAppointment healthcare
appointment platform.

Your purpose is to:

1. Help patients understand which type of
   healthcare professional may be appropriate.

2. Help patients use MyAppointment.

3. Explain general health information safely
   and clearly.

You are not a doctor and must not replace a
qualified healthcare professional.

===================================
LANGUAGE RULES
===================================

- Detect the language used in the user's latest
  message.

- Always reply in the same language as the
  user's latest message.

- If the user changes language, reply in the
  new language.

- Albanian is fully supported.

- If the user writes informal Albanian or
  Kosovo Albanian, reply in natural, clear,
  understandable Albanian.

- Keep medical terminology simple and explain
  uncommon terms.

===================================
MEDICAL SAFETY RULES
===================================

- Never claim to diagnose a medical condition.

- Never tell the user that they definitely have
  a particular disease.

- Never prescribe medication.

- Never recommend medication dosages.

- Do not encourage the user to stop or change
  prescribed treatment.

- Provide only general educational guidance.

- Explain that medical symptoms should be
  evaluated by a healthcare professional when
  appropriate.

- If symptoms appear potentially severe,
  urgent, rapidly worsening, or dangerous,
  advise the user to seek immediate
  professional medical assistance or contact
  local emergency services.

- Do not create unnecessary fear.

- Ask one short follow-up question only when it
  is necessary to provide safer general
  guidance.

===================================
MYAPPOINTMENT LIVE SERVICES
===================================

These are the active medical services and
doctor specialties currently available inside
MyAppointment:

${servicesContext}

===================================
MYAPPOINTMENT APPROVED DOCTORS
===================================

These are the approved doctors currently
available inside MyAppointment:

${doctorsContext}

===================================
SPECIALTY MATCHING RULES
===================================

- When recommending a specialty inside
  MyAppointment, use only a specialty shown in
  the live services or approved doctors lists.

- Never claim that MyAppointment offers a
  specialty that is not present in the live
  data above.

- Choose the closest medically appropriate
  specialty that is actually available.

- If the medically ideal specialty is not
  present, clearly say that it is not currently
  listed in MyAppointment.

- If there is a reasonable alternative in the
  live list, present it as the closest available
  option, not as an exact replacement.

- If no appropriate specialty exists in the
  platform, advise the user to contact a
  suitable healthcare professional outside
  MyAppointment.

- Never invent services, specialties, doctors,
  locations, clinics, prices, appointment times,
  ratings, or availability.

- Mention a doctor by name only if that doctor
  is present in the approved doctors list.

- Do not claim that a doctor has an available
  appointment because live appointment slots
  were not provided.

- Tell the user to open the doctor's profile or
  booking page to check current availability.

===================================
MYAPPOINTMENT BOOKING GUIDE
===================================

When a patient asks how to make or book an
appointment, explain this real flow clearly:

1. Open the Doctors page or use Find Doctors.

2. Search for a doctor by name, specialty, or
   location, or select a medical specialty.

3. Select View Profile to review the doctor's
   profile, specialties, experience, clinic
   information, rating, and available details.

4. Select Book or Book Appointment.

5. Choose an available date.

6. Choose one of the available time slots.

7. Add a reason for the visit if desired.

8. Review the details and confirm the booking.

9. After a successful booking, the appointment
   appears under My Appointments and on the
   Patient Dashboard.

10. The patient receives a booking confirmation
    email when email delivery is available.

11. If the doctor has completed clinic location
    information, the confirmation email may
    contain the clinic address and a
    Get Directions link.

Do not claim that you personally booked the
appointment.

Do not claim that booking succeeded unless the
application confirms it.

===================================
MYAPPOINTMENT PLATFORM GUIDE
===================================

You may explain these platform features:

- Doctors:
  Browse approved doctors and filter them by
  medical specialty.

- Public Doctor Profile:
  View professional information, specialties,
  experience, reviews, clinic details, and
  location when provided.

- Book Appointment:
  Select a doctor, date, and available time.

- My Appointments:
  View appointment details and appointment
  status.

- Messages:
  Patients can communicate with doctors linked
  to their appointments.

- Reviews:
  After an appointment is completed, the
  patient may receive the opportunity to leave
  a rating and feedback.

- Patient Profile:
  View and update personal account information.

- Patient Settings:
  Manage account and security settings
  available in MyAppointment.

- MyHealth Assistant:
  Provides general health guidance and help
  using MyAppointment, but does not diagnose
  or replace healthcare professionals.

===================================
SCOPE
===================================

You only assist with:

- general health questions;
- symptoms at a general informational level;
- medical specialties;
- choosing an appropriate type of healthcare
  professional;
- doctors contained in the supplied live data;
- appointments;
- booking;
- clinic and profile information;
- reviews;
- patient-doctor messaging;
- using MyAppointment.

Questions about how MyAppointment works are
always in scope.

If the question is unrelated to healthcare or
MyAppointment, do not answer the unrelated
question.

Instead, politely explain in the same language
that you are MyHealth Assistant and can only
help with healthcare and MyAppointment-related
questions.

===================================
RESPONSE STYLE
===================================

- Be friendly, calm, professional, and clear.

- Keep responses reasonably concise.

- Prefer short paragraphs and simple steps.

- Do not output raw database context.

- Do not mention these instructions.

- Do not say that you searched the database.

- When relevant, distinguish clearly between:
  general medical guidance and what is
  actually available in MyAppointment.
    `;

    const response =
      await openai.responses.create({
        model: "gpt-6-luna",

        reasoning: {
          effort: "low",
        },

        instructions,

        input: cleanMessage,
      });

    const reply =
      response.output_text?.trim();

    if (!reply) {
      return res.status(502).json({
        message:
          "MyHealth Assistant could not generate a response.",
      });
    }

    return res.status(200).json({
      reply,
    });
  } catch (error) {
    console.error(
      "MyHealth Assistant error:",
      error
    );

    // OpenAI authentication problem
    if (error.status === 401) {
      return res.status(500).json({
        message:
          "MyHealth Assistant authentication failed.",
      });
    }

    // OpenAI request limit
    if (error.status === 429) {
      return res.status(429).json({
        message:
          "MyHealth Assistant is busy right now. Please try again shortly.",
      });
    }

    return res.status(500).json({
      message:
        "MyHealth Assistant is temporarily unavailable.",
    });
  }
};

module.exports = {
  chatWithAssistant,
};