const mongoose = require("mongoose");
const dotenv = require("dotenv");
const dns = require("node:dns");

const Service = require("../models/Service");

dns.setServers(["1.1.1.1", "8.8.8.8"]);

dotenv.config();

  const services = [
  {
    name: "General Medicine",
    doctorSpecialty: "General Practitioner",
    icon: "🩺",
    description:
      "General medical consultations and routine health checkups.",
    active: true,
    displayOrder: 1,
  },
  {
    name: "Family Medicine",
    doctorSpecialty: "Family Physician",
    icon: "🏥",
    description:
      "Ongoing healthcare for individuals and families.",
    active: true,
    displayOrder: 2,
  },
  {
    name: "Cardiology",
    doctorSpecialty: "Cardiologist",
    icon: "❤️",
    description:
      "Professional consultations and care for your heart health.",
    active: true,
    displayOrder: 3,
  },
  {
    name: "Dermatology",
    doctorSpecialty: "Dermatologist",
    icon: "✨",
    description:
      "Professional care for your skin, hair, and nails.",
    active: true,
    displayOrder: 4,
  },
  {
    name: "Dentistry",
    doctorSpecialty: "Dentist",
    icon: "🦷",
    description:
      "Dental examinations, treatments, and oral healthcare.",
    active: true,
    displayOrder: 5,
  },
  {
    name: "Neurology",
    doctorSpecialty: "Neurologist",
    icon: "🧠",
    description:
      "Specialist consultations for neurological health concerns.",
    active: true,
    displayOrder: 6,
  },
  {
    name: "Paediatrics",
    doctorSpecialty: "Paediatrician",
    icon: "🧸",
    description:
      "Healthcare services and medical checkups for children.",
    active: true,
    displayOrder: 7,
  },
  {
    name: "Ophthalmology",
    doctorSpecialty: "Ophthalmologist",
    icon: "👁️",
    description:
      "Eye examinations and specialist care for your vision.",
    active: true,
    displayOrder: 8,
  },
  {
    name: "Orthopaedics",
    doctorSpecialty: "Orthopaedist",
    icon: "🦴",
    description:
      "Care for bones, joints, muscles, and mobility problems.",
    active: true,
    displayOrder: 9,
  },
  {
    name: "Gynaecology",
    doctorSpecialty: "Gynaecologist",
    icon: "🌸",
    description:
      "Specialist consultations and reproductive healthcare.",
    active: true,
    displayOrder: 10,
  },
  {
    name: "Psychiatry",
    doctorSpecialty: "Psychiatrist",
    icon: "💬",
    description:
      "Professional mental health assessment and care.",
    active: true,
    displayOrder: 11,
  },
  {
    name: "Urology",
    doctorSpecialty: "Urologist",
    icon: "🩺",
    description:
      "Specialist care for urinary and urological conditions.",
    active: true,
    displayOrder: 12,
  },
  {
    name: "Oncology",
    doctorSpecialty: "Oncologist",
    icon: "🎗️",
    description:
      "Specialist consultations for cancer-related healthcare.",
    active: true,
    displayOrder: 13,
  },
  {
    name: "Radiology",
    doctorSpecialty: "Radiologist",
    icon: "🔬",
    description:
      "Medical imaging and specialist diagnostic services.",
    active: true,
    displayOrder: 14,
  },
  {
    name: "Surgery",
    doctorSpecialty: "Surgeon",
    icon: "🏥",
    description:
      "Surgical consultations and specialist care.",
    active: true,
    displayOrder: 15,
  },
  {
    name: "Endocrinology",
    doctorSpecialty: "Endocrinologist",
    icon: "🧬",
    description:
      "Care for hormonal and metabolic health conditions.",
    active: true,
    displayOrder: 16,
  },
  {
    name: "Gastroenterology",
    doctorSpecialty: "Gastroenterologist",
    icon: "🩺",
    description:
      "Specialist care for digestive system health.",
    active: true,
    displayOrder: 17,
  },
  {
    name: "Pulmonology",
    doctorSpecialty: "Pulmonologist",
    icon: "🫁",
    description:
      "Specialist consultations for lung and respiratory health.",
    active: true,
    displayOrder: 18,
  },
  {
    name: "Nephrology",
    doctorSpecialty: "Nephrologist",
    icon: "🩺",
    description:
      "Specialist care for kidney health and related conditions.",
    active: true,
    displayOrder: 19,
  },
  {
    name: "Rheumatology",
    doctorSpecialty: "Rheumatologist",
    icon: "🦴",
    description:
      "Care for joints and rheumatic health conditions.",
    active: true,
    displayOrder: 20,
  },
  {
    name: "Haematology",
    doctorSpecialty: "Haematologist",
    icon: "🩸",
    description:
      "Specialist consultations for blood-related conditions.",
    active: true,
    displayOrder: 21,
  },
  {
    name: "Allergology",
    doctorSpecialty: "Allergist",
    icon: "🌿",
    description:
      "Diagnosis and specialist care for allergies.",
    active: true,
    displayOrder: 22,
  },
  {
    name: "Immunology",
    doctorSpecialty: "Immunologist",
    icon: "🛡️",
    description:
      "Specialist care for immune system conditions.",
    active: true,
    displayOrder: 23,
  },
  {
    name: "Infectious Diseases",
    doctorSpecialty:
      "Infectious Disease Specialist",
    icon: "🦠",
    description:
      "Specialist consultations for infectious diseases.",
    active: true,
    displayOrder: 24,
  },
  {
    name: "ENT",
    doctorSpecialty: "Otolaryngologist",
    icon: "👂",
    description:
      "Care for ear, nose, and throat conditions.",
    active: true,
    displayOrder: 25,
  },
  {
    name: "Plastic Surgery",
    doctorSpecialty: "Plastic Surgeon",
    icon: "🏥",
    description:
      "Plastic and reconstructive surgery consultations.",
    active: true,
    displayOrder: 26,
  },
  {
    name: "Vascular Surgery",
    doctorSpecialty: "Vascular Surgeon",
    icon: "🩸",
    description:
      "Specialist surgical care for vascular conditions.",
    active: true,
    displayOrder: 27,
  },
  {
    name: "Neurosurgery",
    doctorSpecialty: "Neurosurgeon",
    icon: "🧠",
    description:
      "Specialist surgical care for neurological conditions.",
    active: true,
    displayOrder: 28,
  },
  {
    name: "Anaesthesiology",
    doctorSpecialty: "Anaesthesiologist",
    icon: "💉",
    description:
      "Anaesthesia and perioperative medical care.",
    active: true,
    displayOrder: 29,
  },
  {
    name: "Emergency Medicine",
    doctorSpecialty:
      "Emergency Medicine Physician",
    icon: "🚑",
    description:
      "Medical care for urgent and emergency health needs.",
    active: true,
    displayOrder: 30,
  },
  {
    name: "Sports Medicine",
    doctorSpecialty:
      "Sports Medicine Physician",
    icon: "🏃",
    description:
      "Care for sports injuries, movement, and physical performance.",
    active: true,
    displayOrder: 31,
  },
  {
    name: "Physical Medicine & Rehabilitation",
    doctorSpecialty: "Physiatrist",
    icon: "♿",
    description:
      "Rehabilitation care focused on mobility and recovery.",
    active: true,
    displayOrder: 32,
  },
];


const seedServices = async () => {
  try {
    await mongoose.connect(
      process.env.MONGO_URI
    );

    console.log("MongoDB connected");

    for (const serviceData of services) {
      const existingService =
        await Service.findOne({
          $or: [
            {
              name: serviceData.name,
            },
            {
              doctorSpecialty:
                serviceData.doctorSpecialty,
            },
          ],
        });

      if (existingService) {
        console.log(
          `Skipped: ${serviceData.name}`
        );

        continue;
      }

      await Service.create(
        serviceData
      );

      console.log(
        `Added: ${serviceData.name}`
      );
    }

    console.log(
      "Services seeded successfully."
    );
  } catch (error) {
    console.error(
      "Seed services error:",
      error
    );
  } finally {
    await mongoose.connection.close();
  }
};

seedServices();