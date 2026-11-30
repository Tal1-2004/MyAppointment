const Review = require("../models/Review");
const Appointment = require("../models/Appointment");

// CREATE REVIEW
const createReview = async (req, res) => {
  try {
    const { appointmentId, rating, comment } = req.body;

    // Kontrollo të dhënat
    if (!appointmentId || !rating || !comment?.trim()) {
      return res.status(400).json({
        message: "Appointment, rating and comment are required.",
      });
    }

    // Rating vetëm 1-5
    const numericRating = Number(rating);

    if (
      !Number.isInteger(numericRating) ||
      numericRating < 1 ||
      numericRating > 5
    ) {
      return res.status(400).json({
        message: "Rating must be between 1 and 5.",
      });
    }

    // Gjeje appointment-in
    const appointment = await Appointment.findById(appointmentId);

    if (!appointment) {
      return res.status(404).json({
        message: "Appointment not found.",
      });
    }

    // Vetëm completed appointments mund të marrin review
    if (appointment.status !== "completed") {
      return res.status(400).json({
        message: "You can only review a completed appointment.",
      });
    }

    // Vetëm pacienti i këtij appointment-i mund të bëjë review
      if (
        appointment.patient.toString() !==
        req.user._id.toString()
      ) {
        return res.status(403).json({
          message: "You can only review your own appointment.",
        });
      }

    // Kontrollo nëse appointment-i veç ka review
    const existingReview = await Review.findOne({
      appointment: appointment._id,
    });

    if (existingReview) {
      return res.status(400).json({
        message: "A review has already been submitted for this appointment.",
      });
    }

    const review = await Review.create({
      appointment: appointment._id,
      doctor: appointment.doctor,
      patient: appointment.patient,
      rating: numericRating,
      comment: comment.trim(),
    });

    return res.status(201).json({
      message: "Review submitted successfully.",
      review,
    });
  } catch (error) {
    console.error("Create review error:", error);

    return res.status(500).json({
      message: "Server error while submitting review.",
    });
  }
};


// GET REVIEWS FOR ONE DOCTOR
const getDoctorReviews = async (req, res) => {
  try {
    const reviews = await Review.find({
      doctor: req.params.doctorId,
    })
      .populate("patient", "name")
      .sort({ createdAt: -1 });

    return res.status(200).json(reviews);
  } catch (error) {
    console.error("Get doctor reviews error:", error);

    return res.status(500).json({
      message: "Server error while loading reviews.",
    });
  }
};

module.exports = {
  createReview,
  getDoctorReviews,
};