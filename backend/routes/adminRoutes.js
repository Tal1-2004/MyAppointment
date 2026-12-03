const express = require("express");

const {
  getPendingDoctors,
  approveDoctor,
  rejectDoctor,
  getApprovedDoctorsAdmin,
  getDoctorDetails,
  removeDoctor,
  getAllAppointments,
  cancelAppointment,
} = require("../controllers/adminController");

const {
  getAllServices,
  createService,
  updateService,
  updateServiceStatus,
} = require("../controllers/serviceController");

const {
  protect,
  adminOnly,
} = require("../middleware/authMiddleware");

const router = express.Router();

// Vetëm admini mundet me përdor krejt routes poshtë
router.use(protect);
router.use(adminOnly);

// Merr doktorët pending
router.get("/doctors/pending", getPendingDoctors);

// Merr doktorët approved
router.get("/doctors/approved", getApprovedDoctorsAdmin);

// Merr profilin e plotë të një doktori
router.get(
  "/doctors/:id",
  getDoctorDetails
);

// Aprovo doktorin
router.patch("/doctors/:id/approve", approveDoctor);

// Refuzo doktorin
router.patch("/doctors/:id/reject", rejectDoctor);

// Largo doktorin
router.delete("/doctors/:id", removeDoctor);

// Merr krejt appointments
router.get("/appointments", getAllAppointments);

// Cancel rezervimin
router.patch(
  "/appointments/:id/cancel",
  cancelAppointment
);
// =========================
// SERVICES
// =========================

// Merr krejt services, active + inactive
router.get(
  "/services",
  getAllServices
);

// Shto service të ri
router.post(
  "/services",
  createService
);

// Ndrysho service
router.put(
  "/services/:id",
  updateService
);

// Activate / Deactivate
router.patch(
  "/services/:id/status",
  updateServiceStatus
);



module.exports = router;