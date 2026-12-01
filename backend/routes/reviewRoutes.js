const express = require("express");

const {
  createReview,
  getDoctorReviews,
} = require("../controllers/reviewController");

const router = express.Router();

// Submit review through secure email review token
router.post("/", createReview);

// Get reviews for a specific doctor
router.get("/doctor/:doctorId", getDoctorReviews);

module.exports = router;