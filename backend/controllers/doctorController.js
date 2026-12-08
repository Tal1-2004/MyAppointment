const User = require("../models/User");
const Doctor = require("../models/Doctor");
const bcrypt = require("bcryptjs");
const Review = require("../models/Review");
const Appointment = require(
  "../models/Appointment"
);

  const registerDoctor = async (req, res) => {
    try {
      const {
        name,
        email,
        password,
        specialty,
        specialties,
        experience,
        location,
        bio,
      } = req.body;

      // Kontrollo dokumentet
      if (
        !req.files?.cv ||
        !req.files?.diploma ||
        !req.files?.licence
      ) {
        return res.status(400).json({
          message:
            "CV, diploma and medical licence are required",
        });
      }

      // =========================
      // SPECIALTIES
      // =========================

      let parsedSpecialties = [];

      try {
        parsedSpecialties = specialties
          ? JSON.parse(specialties)
          : specialty
          ? [specialty]
          : [];
      } catch (error) {
        return res.status(400).json({
          message: "Invalid specialties format",
        });
      }

      if (
        !Array.isArray(parsedSpecialties) ||
        parsedSpecialties.length === 0 ||
        parsedSpecialties.length > 2
      ) {
        return res.status(400).json({
          message:
            "Please select one or two specialties",
        });
      }

      // Kontrollo a ekziston email-i
      const existingUser = await User.findOne({
        email,
      });

      if (existingUser) {
        return res.status(400).json({
          message: "User already exists",
        });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(
        password,
        10
      );

      // Krijo account-in me role doctor
      const user = await User.create({
        name,
        email,
        password: hashedPassword,
        role: "doctor",
      });

      try {
        // Krijo profilin profesional
        const doctor = await Doctor.create({
          user: user._id,

          // Primary specialty për kompatibilitet
          specialty: parsedSpecialties[0],

          // 1 ose 2 specialties
          specialties: parsedSpecialties,

          experience,
          location,
          bio,

          documents: {
            cv: req.files?.cv?.[0]?.path || "",
            diploma:
              req.files?.diploma?.[0]?.path || "",
            licence:
              req.files?.licence?.[0]?.path || "",
          },

          verificationStatus: "pending",
        });

        return res.status(201).json({
          message:
            "Doctor registration submitted for verification",

          user: {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
          },

          doctor: {
            id: doctor._id,
            specialty: doctor.specialty,
            specialties: doctor.specialties,
            experience: doctor.experience,
            location: doctor.location,
            verificationStatus:
              doctor.verificationStatus,
          },
        });
      } catch (doctorError) {
        // Nëse krijimi i Doctor dështon,
        // fshije User-in që sapo u krijua
        await User.findByIdAndDelete(user._id);

        throw doctorError;
      }
    } catch (error) {
      console.error(
        "Doctor registration error:",
        error
      );

      return res.status(500).json({
        message: "Server error",
        error: error.message,
      });
    }
  };
  const getApprovedDoctors = async (req, res) => {
  try {
    const doctors = await Doctor.find({
      verificationStatus: "approved",
    })
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .lean();

    const doctorIds = doctors.map(
      (doctor) => doctor._id
    );

    const reviewStatistics =
      await Review.aggregate([
        {
          $match: {
            doctor: {
              $in: doctorIds,
            },
          },
        },
        {
          $group: {
            _id: "$doctor",
            averageRating: {
              $avg: "$rating",
            },
            reviewCount: {
              $sum: 1,
            },
          },
        },
      ]);

    const statisticsMap = new Map(
      reviewStatistics.map((item) => [
        item._id.toString(),
        {
          averageRating: Number(
            item.averageRating.toFixed(1)
          ),
          reviewCount: item.reviewCount,
        },
      ])
    );

    const doctorsWithRatings =
      doctors.map((doctor) => {
        const statistics =
          statisticsMap.get(
            doctor._id.toString()
          );

        return {
          ...doctor,

          averageRating:
            statistics?.averageRating || 0,

          reviewCount:
            statistics?.reviewCount || 0,
        };
      });

    return res.status(200).json({
      doctors: doctorsWithRatings,
    });
  } catch (error) {
    console.error(
      "Get doctors error:",
      error
    );

    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

    const updateDoctorAvailability = async (
  req,
  res
) => {
  try {
    const {
      userId,
      availability,
      appointmentDuration,
    } = req.body;

    if (!userId || !availability) {
      return res.status(400).json({
        message:
          "User ID and availability are required",
      });
    }

    const duration = Number(
      appointmentDuration
    );

    const allowedDurations = [
      15,
      30,
      45,
      60,
    ];

    if (
      !allowedDurations.includes(duration)
    ) {
      return res.status(400).json({
        message:
          "Appointment duration must be 15, 30, 45 or 60 minutes.",
      });
    }

    const doctor = await Doctor.findOne({
      user: userId,
    });

    if (!doctor) {
      return res.status(404).json({
        message:
          "Doctor profile not found",
      });
    }

    // ==============================
    // TIME HELPERS
    // ==============================

    const convertTimeToMinutes = (
      time
    ) => {
      const [hours, minutes] =
        time.split(":").map(Number);

      return hours * 60 + minutes;
    };

    const dayNames = [
      "sunday",
      "monday",
      "tuesday",
      "wednesday",
      "thursday",
      "friday",
      "saturday",
    ];

    // ==============================
    // GET ACTIVE FUTURE APPOINTMENTS
    // ==============================

    const today = new Date();

    today.setHours(0, 0, 0, 0);

    const activeAppointments =
      await Appointment.find({
        doctor: doctor._id,

        date: {
          $gte: today,
        },

        status: {
          $in: [
            "upcoming",
            "delayed",
          ],
        },
      })
        .select(
          "date time status doctorName"
        )
        .sort({
          date: 1,
          time: 1,
        });

    // ==============================
    // PROTECT EXISTING APPOINTMENTS
    // ==============================

    for (
      const appointment
      of activeAppointments
    ) {
      const appointmentDate =
        new Date(appointment.date);

      const dayName =
        dayNames[
          appointmentDate.getUTCDay()
        ];

      const newDayAvailability =
        availability[dayName];

      const formattedDate =
        appointmentDate.toLocaleDateString(
          "en-GB",
          {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            timeZone: "UTC",
          }
        );

      // Dita e appointment-it
      // nuk mund të çaktivizohet
      if (
        !newDayAvailability ||
        !newDayAvailability.enabled
      ) {
        return res.status(409).json({
          message:
            `Availability cannot be updated because you have an active appointment on ${formattedDate} at ${appointment.time}. Keep ${dayName} enabled or manage that appointment first.`,
        });
      }

      const appointmentStart =
        convertTimeToMinutes(
          appointment.time
        );

      const appointmentEnd =
        appointmentStart + duration;

      const periods =
        newDayAvailability.periods || [];

      const appointmentFits =
        periods.some((period) => {
          if (
            !period.startTime ||
            !period.endTime
          ) {
            return false;
          }

          const periodStart =
            convertTimeToMinutes(
              period.startTime
            );

          const periodEnd =
            convertTimeToMinutes(
              period.endTime
            );

          return (
            appointmentStart >=
              periodStart &&
            appointmentEnd <= periodEnd
          );
        });

      if (!appointmentFits) {
        return res.status(409).json({
          message:
            `Availability cannot be updated because the appointment on ${formattedDate} at ${appointment.time} would fall outside the new working hours or appointment duration. Keep that time covered or manage the appointment first.`,
        });
      }
    }

    // ==============================
    // SAVE SAFE CHANGES
    // ==============================

    doctor.availability =
      availability;

    doctor.appointmentDuration =
      duration;

    await doctor.save();

    return res.status(200).json({
      message:
        activeAppointments.length > 0
          ? "Availability updated successfully. Existing appointments remain protected."
          : "Availability updated successfully.",

      availability:
        doctor.availability,

      appointmentDuration:
        doctor.appointmentDuration,
    });
  } catch (error) {
    console.error(
      "Update doctor availability error:",
      error
    );

    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

    const getDoctorProfile = async (req, res) => {
      try {
        const doctor = await Doctor.findOne({
          user: req.params.userId,
        })
          .populate("user", "name email")
          .lean();

        if (!doctor) {
          return res.status(404).json({
            message: "Doctor profile not found",
          });
        }

        const reviews = await Review.find({
          doctor: doctor._id,
        })
          .populate("patient", "name")
          .sort({ createdAt: -1 })
          .lean();

        const reviewCount = reviews.length;

        const averageRating =
          reviewCount > 0
            ? Number(
                (
                  reviews.reduce(
                    (total, review) =>
                      total +
                      Number(review.rating),
                    0
                  ) / reviewCount
                ).toFixed(1)
              )
            : 0;

        return res.status(200).json({
          doctor: {
            ...doctor,
            averageRating,
            reviewCount,
          },

          reviews,
        });
      } catch (error) {
        console.error(
          "Get doctor profile error:",
          error
        );

        return res.status(500).json({
          message: "Server error",
          error: error.message,
        });
      }
    };

    const updateDoctorProfile = async (req, res) => {
      try {
        const {
          specialty,
          specialties,
          experience,
          location,
          bio,
          profileImagePosition,
          clinicName,
          clinicAddress,
          clinicLatitude,
          clinicLongitude,
        } = req.body;

        const doctor = await Doctor.findOne({
          user: req.params.userId,
        });

        if (!doctor) {
          return res.status(404).json({
            message: "Doctor profile not found",
          });
        }

        // =========================
        // EXPERIENCE
        // =========================

        if (experience !== undefined) {
          doctor.experience = Number(experience);
        }

        // =========================
        // LOCATION
        // =========================

        if (location !== undefined) {
          doctor.location = location;
        }

        // =========================
        // CLINIC LOCATION
        // =========================

        if (clinicName !== undefined) {
          doctor.clinicName = clinicName;
        }

        if (clinicAddress !== undefined) {
          doctor.clinicAddress = clinicAddress;
        }

        if (clinicLatitude !== undefined && clinicLatitude !== "") {
          const latitude = Number(clinicLatitude);

          if (Number.isNaN(latitude) || latitude < -90 || latitude > 90) {
            return res.status(400).json({
              message: "Invalid clinic latitude",
            });
          }

          doctor.clinicLatitude = latitude;
        }

        if (clinicLongitude !== undefined && clinicLongitude !== "") {
          const longitude = Number(clinicLongitude);

          if (
            Number.isNaN(longitude) ||
            longitude < -180 ||
            longitude > 180
          ) {
            return res.status(400).json({
              message: "Invalid clinic longitude",
            });
          }

          doctor.clinicLongitude = longitude;
        }

        // =========================
        // BIO
        // =========================

        if (bio !== undefined) {
          doctor.bio = bio;
        }

        // =========================
        // SPECIALTIES
        // =========================

        if (specialties !== undefined) {
          let parsedSpecialties;

          try {
            parsedSpecialties =
              typeof specialties === "string"
                ? JSON.parse(specialties)
                : specialties;
          } catch (error) {
            return res.status(400).json({
              message: "Invalid specialties format",
            });
          }

          if (
            !Array.isArray(parsedSpecialties) ||
            parsedSpecialties.length === 0 ||
            parsedSpecialties.length > 2
          ) {
            return res.status(400).json({
              message:
                "Select between one and two specialties",
            });
          }

          doctor.specialties =
            parsedSpecialties;

          // Specialiteti i parë mbetet primary
          doctor.specialty =
            parsedSpecialties[0];
        } else if (specialty !== undefined) {
          doctor.specialty = specialty;
          doctor.specialties = [specialty];
        }

        // =========================
        // PROFILE IMAGE POSITION
        // =========================

        if (profileImagePosition !== undefined) {
          const position = Number(
            profileImagePosition
          );

          if (
            Number.isNaN(position) ||
            position < 0 ||
            position > 100
          ) {
            return res.status(400).json({
              message:
                "Profile image position must be between 0 and 100.",
            });
          }

          doctor.profileImagePosition =
            position;
        }

        // =========================
        // PROFILE IMAGE
        // =========================

        if (req.file) {
          doctor.profileImage =
            req.file.path.replaceAll("\\", "/");
        }

        // =========================
        // SAVE
        // =========================

        await doctor.save();

        await doctor.populate(
          "user",
          "name email"
        );

        return res.status(200).json({
          message:
            "Doctor profile updated successfully",
          doctor,
        });
      } catch (error) {
        console.error(
          "Update doctor profile error:",
          error
        );

        return res.status(500).json({
          message: "Server error",
          error: error.message,
        });
      }
    };
  
  
  module.exports = {
    registerDoctor,
    getApprovedDoctors,
    updateDoctorAvailability,
    getDoctorProfile,
    updateDoctorProfile,
  };