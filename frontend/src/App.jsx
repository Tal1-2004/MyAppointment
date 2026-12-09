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


function App() {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <>
            <Navbar />
            <Home />
          </>
        }
      />

      <Route path="/login" element={<Login />} />
      <Route
        path="/verify-2fa"
        element={<VerifyTwoFactor />}
      />

      <Route path="/register" element={<Register />} />
      <Route
        path="/verify-email"
        element={<VerifyEmail />}
      />
      <Route path="/book-appointment" element={<BookAppointment />} />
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
        path="/doctor-register"
        element={<DoctorRegister />}
      />
      <Route
          path="/doctor-dashboard"
          element={<DoctorDashboard />}
        />
      <Route
        path="/admin-dashboard"
        element={<AdminDashboard />}
      />
      <Route
        path="/admin/doctors/:id"
        element={<AdminDoctorProfile />}
      />
          <Route
      path="/for-doctors"
      element={<ForDoctors />}
      />
        <Route
      path="/doctor-login"
      element={<DoctorLogin />}
      />
      <Route
      path="/doctor-availability"
      element={<DoctorAvailability />}
      />
      <Route
        path="/doctor-profile"
        element={<DoctorProfile />}
      />
      <Route
        path="/doctor-appointments"
        element={<DoctorAppointments />}
      />
      <Route
        path="/doctor-settings"
        element={<DoctorSettings />}
      />
      <Route
        path="/patient-dashboard"
        element={<PatientDashboard />}
      />
        <Route
          path="/patient-profile"
          element={<PatientProfile />}
        />
        <Route
          path="/my-appointments"
          element={<PatientAppointments />}
        />
        <Route
            path="/patient-settings"
            element={<PatientSettings />}
          />
          <Route
            path="/appointments/:appointmentId/review"
            element={<Reviews />}
          />
          <Route
            path="/doctor/:userId"
            element={<PublicDoctorProfile />}
          />
          <Route
            path="/messages"
            element={<Messages />}
          />

    </Routes>
    
  );
}

export default App;