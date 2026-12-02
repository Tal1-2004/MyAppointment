const express = require("express");

const {
  getActiveServices,
} = require("../controllers/serviceController");

const router = express.Router();

// Public
// Home, Doctors, Doctor Registration, etc.
router.get("/", getActiveServices);

module.exports = router;