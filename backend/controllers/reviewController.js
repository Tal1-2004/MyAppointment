const Review = require("../models/Review");
const Appointment = require("../models/Appointment");

// ==============================
// CREATE REVIEW
// ==============================

const createReview = async (req, res) => {
  try {
    const {
      appointmentId,
      reviewToken,
      rating,
      comment,
    } = req.body;

    // Kontrollo të dhënat
    if (
      !appointmentId ||
      !reviewToken ||
      !rating ||
      !comment?.trim()
    ) {
      return res.status(400).json({
        message:
          "Appointment, review token, rating and comment are required.",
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
    const appointment =
      await Appointment.findById(appointmentId);

    if (!appointment) {
      return res.status(404).json({
        message: "Appointment not found.",
      });
    }

    // Vetëm completed appointment
    if (appointment.status !== "completed") {
      return res.status(400).json({
        message:
          "You can only review a completed appointment.",
      });
    }

    // Kontrollo review token-in
    if (
      !appointment.reviewToken ||
      appointment.reviewToken !== reviewToken
    ) {
      return res.status(403).json({
        message:
          "This review link is invalid.",
      });
    }

    // Kontrollo nëse token-i ka skaduar
    if (
      !appointment.reviewTokenExpires ||
      appointment.reviewTokenExpires <
        new Date()
    ) {
      return res.status(403).json({
        message:
          "This review link has expired.",
      });
    }

    // Kontrollo nëse është bërë review
    if (appointment.reviewSubmitted) {
      return res.status(400).json({
        message:
          "A review has already been submitted for this appointment.",
      });
    }

    const existingReview =
      await Review.findOne({
        appointment: appointment._id,
      });

    if (existingReview) {
      return res.status(400).json({
        message:
          "A review has already been submitted for this appointment.",
      });
    }

    // Krijo review
    const review = await Review.create({
      appointment: appointment._id,
      doctor: appointment.doctor,
      patient: appointment.patient,
      rating: numericRating,
      comment: comment.trim(),
    });

    // Shëno review si të përdorur
    appointment.reviewSubmitted = true;

    // Bëje linkun të papërdorshëm përsëri
    appointment.reviewToken = null;
    appointment.reviewTokenExpires = null;

    await appointment.save();

    return res.status(201).json({
      message:
        "Review submitted successfully.",
      review,
    });
  } catch (error) {
    console.error(
      "Create review error:",
      error
    );

    // Nëse dy requests tentojnë të krijojnë
    // review për të njëjtin appointment
    if (error.code === 11000) {
      return res.status(400).json({
        message:
          "A review has already been submitted for this appointment.",
      });
    }

    return res.status(500).json({
      message:
        "Server error while submitting review.",
    });
  }
};


// ==============================
// GET REVIEWS FOR ONE DOCTOR
// ==============================

const getDoctorReviews = async (req, res) => {
  try {
    const reviews = await Review.find({
      doctor: req.params.doctorId,
    })
      .populate("patient", "name")
      .sort({ createdAt: -1 });

    return res.status(200).json(reviews);
  } catch (error) {
    console.error(
      "Get doctor reviews error:",
      error
    );

    return res.status(500).json({
      message:
        "Server error while loading reviews.",
    });
  }
};

module.exports = {
  createReview,
  getDoctorReviews,
};