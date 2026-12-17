import { Routes, Route } from "react-router";

import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import BookAppointment from "./pages/BookAppointment";
import Doctors from "./pages/Doctors";
import DoctorRegister from "./pages/DoctorRegister";
import DoctorDashboard from "./pages/DoctorDashboard";
import ForDoctors from "./pages/ForDoctors";
import AdminDashboard from "./pages/AdminDashboard";
import AdminDoctorProfile from "./pages/AdminDoctorProfile";
import DoctorLogin from "./pages/DoctorLogin";
import DoctorAvailability from "./pages/DoctorAvailability";
import DoctorProfile from "./pages/DoctorProfile";
import DoctorAppointments from "./pages/DoctorAppointments";
import DoctorSettings from "./pages/DoctorSettings";
import PatientProfile from "./pages/PatientProfile";
import PatientAppointments from "./pages/PatientAppointments";
import PatientDashboard from "./pages/PatientDashboard";
import PatientSettings from "./pages/PatientSettings";
import Reviews from "./pages/Reviews";
import PublicDoctorProfile from "./pages/PublicDoctorProfile";
import VerifyEmail from "./pages/VerifyEmail";
import VerifyTwoFactor from "./pages/VerifyTwoFactor";
import Messages from "./pages/Messages";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import AboutUs from "./pages/AboutUs";
import ContactUs from "./pages/ContactUs";

import MyHealthAssistant from "./components/MyHealthAssistant";

function App() {
  // =========================
  // LOGGED IN USER
  // =========================

  const user = JSON.parse(
    localStorage.getItem("user") ||
      sessionStorage.getItem("user") ||
      "null"
  );

  return (
    <>
      <Routes>

        {/* =========================
            PUBLIC
        ========================= */}

        <Route
          path="/"
          element={
            <>
              <Navbar />
              <Home />
            </>
          }
        />

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/register"
          element={<Register />}
        />

        {/* FORGOT PASSWORD */}
        <Route
          path="/forgot-password"
          element={<ForgotPassword />}
        />

        {/* RESET PASSWORD */}
        <Route
          path="/reset-password"
          element={<ResetPassword />}
        />

        <Route
          path="/verify-email"
          element={<VerifyEmail />}
        />

        <Route
          path="/verify-2fa"
          element={<VerifyTwoFactor />}
        />

        <Route
          path="/for-doctors"
          element={<ForDoctors />}
        />

        <Route
          path="/about"
          element={
            <>
              <Navbar />
              <AboutUs />
            </>
          }
        />

        <Route
          path="/contact"
          element={
            <>
              <Navbar />
              <ContactUs />
            </>
          }
        />

        

        {/* =========================
            DOCTORS PUBLIC
        ========================= */}

        <Route
          path="/doctors"
          element={
            <>
              <Navbar />
              <Doctors />
            </>
          }
        />

        <Route
          path="/doctor/:userId"
          element={
            <PublicDoctorProfile />
          }
        />

        {/* =========================
            BOOKING
        ========================= */}

        <Route
          path="/book-appointment"
          element={
            <BookAppointment />
          }
        />

        {/* =========================
            PATIENT
        ========================= */}

        <Route
          path="/patient-dashboard"
          element={
            <PatientDashboard />
          }
        />

        <Route
          path="/patient-profile"
          element={
            <PatientProfile />
          }
        />

        <Route
          path="/my-appointments"
          element={
            <PatientAppointments />
          }
        />

        <Route
          path="/patient-settings"
          element={
            <PatientSettings />
          }
        />

        <Route
          path="/appointments/:appointmentId/review"
          element={<Reviews />}
        />

        {/* =========================
            MESSAGES
        ========================= */}

        <Route
          path="/messages"
          element={<Messages />}
        />

        {/* =========================
            DOCTOR AUTH
        ========================= */}

        <Route
          path="/doctor-register"
          element={
            <DoctorRegister />
          }
        />

        <Route
          path="/doctor-login"
          element={
            <DoctorLogin />
          }
        />

        {/* =========================
            DOCTOR
        ========================= */}

        <Route
          path="/doctor-dashboard"
          element={
            <DoctorDashboard />
          }
        />

        <Route
          path="/doctor-availability"
          element={
            <DoctorAvailability />
          }
        />

        <Route
          path="/doctor-profile"
          element={
            <DoctorProfile />
          }
        />

        <Route
          path="/doctor-appointments"
          element={
            <DoctorAppointments />
          }
        />

        <Route
          path="/doctor-settings"
          element={
            <DoctorSettings />
          }
        />

        {/* =========================
            ADMIN
        ========================= */}

        <Route
          path="/admin-dashboard"
          element={
            <AdminDashboard />
          }
        />

        <Route
          path="/admin/doctors/:id"
          element={
            <AdminDoctorProfile />
          }
        />

      </Routes>

      {/* =========================
          MYHEALTH ASSISTANT
          PATIENT ONLY
      ========================= */}

      {user?.role === "patient" && (
        <MyHealthAssistant />
      )}
    </>
  );
}

export default App;