import { useEffect, useRef, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  useMapEvents,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import "./DoctorProfile.css";

function ClinicLocationMarker({
  position,
  setPosition,
  editing,
}) {
  useMapEvents({
    click(e) {
      if (!editing) {
        return;
      }

      setPosition({
        lat: e.latlng.lat,
        lng: e.latlng.lng,
      });
    },
  });

  if (!position) {
    return null;
  }

  return (
    <Marker
      position={[
        position.lat,
        position.lng,
      ]}
    />
  );
}

function DoctorProfile() {
  const user = JSON.parse(
    localStorage.getItem("user") ||
      sessionStorage.getItem("user")
  );

  const [doctor, setDoctor] = useState(null);
  const [clinicPosition, setClinicPosition] =
  useState(null);

  const [formData, setFormData] = useState({
    specialties: [],
    experience: "",
    location: "",
    clinicName: "",
    clinicAddress: "",
    bio: "",
  });

  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [specialtyOptions, setSpecialtyOptions] =
  useState([]);
  const clinicSectionRef = useRef(null);
  const clinicRedirectHandled = useRef(false);

  const [specialtiesLoading, setSpecialtiesLoading] =
    useState(true);

  // Fotoja e konfirmuar që do të ruhet në backend
  const [profileImage, setProfileImage] =
    useState(null);

  // Fotoja që shfaqet në profil
  const [imagePreview, setImagePreview] =
    useState("");

  // Modal-i i fotografisë
  const [photoModalOpen, setPhotoModalOpen] =
    useState(false);

  // Fotoja e zgjedhur brenda modal-it
  const [temporaryImage, setTemporaryImage] =
    useState(null);

  const [temporaryPreview, setTemporaryPreview] =
    useState("");

    const [
      profileImagePosition,
      setProfileImagePosition,
    ] = useState(50);

    const [
      temporaryImagePosition,
      setTemporaryImagePosition,
    ] = useState(50);

  const locations = [
    "Prishtina",
    "Prizren",
    "Peja",
    "Gjakova",
    "Ferizaj",
    "Gjilan",
    "Mitrovica",
  ];

  

  // =========================
  // PROFILE IMAGE URL
  // =========================

  const getProfileImageUrl = (imagePath) => {
    if (!imagePath) {
      return "";
    }

    if (imagePath.startsWith("http")) {
      return imagePath;
    }

    const cleanPath = imagePath
      .replaceAll("\\", "/")
      .replace(/^\/+/, "");

    return `http://localhost:5000/${cleanPath}`;
  };

  // =========================
// LOAD PROFILE AND SERVICES
// =========================

useEffect(() => {
  const fetchDoctorProfile = async () => {
    if (!user?.id) {
      window.location.href = "/doctor-login";
      return;
    }

    try {
      setLoading(true);
      setSpecialtiesLoading(true);
      setMessage("");

      const [
        profileResponse,
        servicesResponse,
      ] = await Promise.all([
        fetch(
          `http://localhost:5000/api/doctors/profile/${user.id}`
        ),

        fetch(
          "http://localhost:5000/api/services"
        ),
      ]);

      const profileData =
        await profileResponse.json();

      const servicesData =
        await servicesResponse.json();

      if (!profileResponse.ok) {
        setMessage(
          profileData.message ||
            "Could not load doctor profile."
        );

        return;
      }

      if (!servicesResponse.ok) {
        setMessage(
          servicesData.message ||
            "Could not load medical specialties."
        );

        return;
      }

      const loadedDoctor =
        profileData.doctor;

      const savedSpecialties =
        loadedDoctor.specialties?.length > 0
          ? loadedDoctor.specialties
          : loadedDoctor.specialty
          ? [loadedDoctor.specialty]
          : [];

      const activeSpecialties =
        (servicesData.services || []).map(
          (service) =>
            service.doctorSpecialty
        );

      /*
        Ruaji edhe specialties ekzistuese të doktorit
        në listë, edhe nëse admini i ka çaktivizu.
        Kjo parandalon humbjen aksidentale të tyre.
      */
      const availableOptions = [
        ...new Set([
          ...activeSpecialties,
          ...savedSpecialties,
        ]),
      ];

      setSpecialtyOptions(
        availableOptions
      );

      setDoctor(loadedDoctor);
      setProfileImage(null);

      if (
        loadedDoctor.clinicLatitude != null &&
        loadedDoctor.clinicLongitude != null
      ) {
        setClinicPosition({
          lat: Number(loadedDoctor.clinicLatitude),
          lng: Number(loadedDoctor.clinicLongitude),
        });
      } else {
        setClinicPosition(null);
      }

      setProfileImagePosition(
        loadedDoctor.profileImagePosition ?? 50
      );

      setImagePreview(
        getProfileImageUrl(
          loadedDoctor.profileImage
        )
      );

      setFormData({
      specialties: savedSpecialties,

      experience:
        loadedDoctor.experience ?? "",

      location:
        loadedDoctor.location || "",

      clinicName:
        loadedDoctor.clinicName || "",

      clinicAddress:
        loadedDoctor.clinicAddress || "",

      bio:
        loadedDoctor.bio || "",
    });
    } catch (error) {
      console.error(
        "Load doctor profile error:",
        error
      );

      setMessage(
        "Cannot connect to the server."
      );
    } finally {
      setLoading(false);
      setSpecialtiesLoading(false);
    }
  };

  fetchDoctorProfile();
}, [user?.id]);

  // =========================
  // AUTO EDIT CLINIC LOCATION
  // =========================

  useEffect(() => {
  const params = new URLSearchParams(window.location.search);

  if (params.get("edit") !== "clinic") return;
  if (loading || !doctor) return;

  setEditing(true);
}, [loading, doctor]);

useEffect(() => {
  const params = new URLSearchParams(window.location.search);

  if (params.get("edit") !== "clinic") return;
  if (!editing || !doctor) return;
  if (clinicRedirectHandled.current) return;

  clinicRedirectHandled.current = true;

  const timer = setTimeout(() => {
    clinicSectionRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  }, 300);

  return () => clearTimeout(timer);
}, [editing, doctor]);

  // =========================
  // FORM
  // =========================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));

    setMessage("");
  };

  // =========================
  // SPECIALTIES
  // =========================

  const handleSpecialtyToggle = (specialty) => {
    setMessage("");

    setFormData((current) => {
      const isSelected =
        current.specialties.includes(specialty);

      if (isSelected) {
        return {
          ...current,
          specialties:
            current.specialties.filter(
              (item) => item !== specialty
            ),
        };
      }

      if (current.specialties.length >= 2) {
        setMessage(
          "You can select a maximum of two specialties."
        );

        return current;
      }

      return {
        ...current,
        specialties: [
          ...current.specialties,
          specialty,
        ],
      };
    });
  };

  // =========================
  // PHOTO MODAL
  // =========================

  const openPhotoModal = () => {
    setTemporaryImage(null);
    setTemporaryPreview(imagePreview);

    setTemporaryImagePosition(
      profileImagePosition
    );

    setPhotoModalOpen(true);
    setMessage("");
  };

  const closePhotoModal = () => {
    setTemporaryImage(null);
    setTemporaryPreview("");
    setPhotoModalOpen(false);
  };

  const handleProfileImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) {
      return;
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
    ];

    if (!allowedTypes.includes(file.type)) {
      setMessage(
        "Please select a JPG or PNG image."
      );
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage(
        "Profile image must be smaller than 5 MB."
      );
      return;
    }

    setTemporaryImage(file);

    setTemporaryPreview(
      URL.createObjectURL(file)
    );

    setMessage("");
  };

    const confirmPhoto = () => {
      if (!temporaryImage) {
        setMessage(
          "Please choose a new image first."
        );
        return;
      }

      setProfileImage(temporaryImage);
      setImagePreview(temporaryPreview);

      setProfileImagePosition(
        temporaryImagePosition
      );

      setPhotoModalOpen(false);
      setMessage("");
};
  // =========================
  // CANCEL EDIT
  // =========================

  const handleCancel = () => {
    if (!doctor) {
      return;
    }

    if (
      doctor.clinicLatitude != null &&
      doctor.clinicLongitude != null
    ) {
      setClinicPosition({
        lat: Number(doctor.clinicLatitude),
        lng: Number(doctor.clinicLongitude),
      });
    } else {
      setClinicPosition(null);
    }

    setFormData({
      specialties:
        doctor.specialties?.length > 0
          ? doctor.specialties
          : doctor.specialty
          ? [doctor.specialty]
          : [],

      experience:
        doctor.experience ?? "",

      location:
        doctor.location || "",

      clinicName:
        doctor.clinicName || "",

      clinicAddress:
        doctor.clinicAddress || "",

      bio:
        doctor.bio || "",
    });

    setProfileImage(null);

    setProfileImagePosition(
      doctor.profileImagePosition ?? 50
    );

    setImagePreview(
      getProfileImageUrl(
        doctor.profileImage
      )
    );

    setPhotoModalOpen(false);
    setTemporaryImage(null);
    setTemporaryPreview("");

    setEditing(false);
    setMessage("");
  };

  // =========================
  // UPDATE PROFILE
  // =========================

  const handleSave = async () => {
  if (
    formData.specialties.length === 0 ||
    formData.experience === "" ||
    !formData.location.trim() ||
    !formData.bio.trim()
  ) {
    setMessage(
      "Please complete all profile fields."
    );
    return;
  }

  if (formData.specialties.length > 2) {
    setMessage(
      "You can select a maximum of two specialties."
    );
    return;
  }

  const experience = Number(formData.experience);

  if (
    Number.isNaN(experience) ||
    experience < 0
  ) {
    setMessage(
      "Experience must be a valid number."
    );
    return;
  }

  // =========================
  // PREPARE DATA
  // =========================

  const profileData = new FormData();

  profileData.append(
    "specialty",
    formData.specialties[0]
  );

  profileData.append(
    "specialties",
    JSON.stringify(formData.specialties)
  );

  profileData.append(
    "experience",
    experience
  );

  profileData.append(
    "location",
    formData.location.trim()
  );
    profileData.append(
    "clinicName",
    formData.clinicName.trim()
  );

  profileData.append(
    "clinicAddress",
    formData.clinicAddress.trim()
  );

  if (clinicPosition) {
  profileData.append(
    "clinicLatitude",
    clinicPosition.lat
  );

  profileData.append(
    "clinicLongitude",
    clinicPosition.lng
  );
}

  profileData.append(
    "bio",
    formData.bio.trim()
  );

  profileData.append(
    "profileImagePosition",
    profileImagePosition
  );

  // Nëse është zgjedhur foto e re
  if (profileImage) {
    profileData.append(
      "profileImage",
      profileImage
    );
  }

  // =========================
  // SAVE PROFILE
  // =========================

  try {
    setSaving(true);
    setMessage("");

    const response = await fetch(
      `http://localhost:5000/api/doctors/profile/${user.id}`,
      {
        method: "PUT",
        body: profileData,
      }
    );

    const data = await response.json();

    if (!response.ok) {
      setMessage(
        data.message ||
          "Could not update profile."
      );
      return;
    }

    // Profili i ri prej backend-it
    setDoctor(data.doctor);

    if (
      data.doctor.clinicLatitude != null &&
      data.doctor.clinicLongitude != null
    ) {
      setClinicPosition({
        lat: Number(data.doctor.clinicLatitude),
        lng: Number(data.doctor.clinicLongitude),
      });
    } else {
      setClinicPosition(null);
    }

    setProfileImagePosition(
      data.doctor.profileImagePosition ?? 50
    );

    // Fotoja tash është ruajtur
    setProfileImage(null);

    setImagePreview(
      getProfileImageUrl(
        data.doctor.profileImage
      )
    );

    // Rifresko formën me të dhënat e ruajtura
    setFormData({
      specialties:
        data.doctor.specialties?.length > 0
          ? data.doctor.specialties
          : data.doctor.specialty
          ? [data.doctor.specialty]
          : [],

      experience:
        data.doctor.experience ?? "",

      location:
        data.doctor.location || "",

      clinicName:
        data.doctor.clinicName || "",

      clinicAddress:
        data.doctor.clinicAddress || "",

      bio:
        data.doctor.bio || "",
    });

    // Pastro modalin e fotos
    setPhotoModalOpen(false);
    setTemporaryImage(null);
    setTemporaryPreview("");

    // Kthehu prej Edit Mode në profil normal
    setEditing(false);

    setMessage(
      "Profile updated successfully."
    );
  } catch (error) {
    console.error(
      "Update doctor profile error:",
      error
    );

    setMessage(
      "Cannot connect to the server."
    );
  } finally {
    setSaving(false);
  }
};

  // =========================
  // LOADING
  // =========================

  if (loading) {
    return (
      <main className="doctor-profile-page">
        <div className="doctor-profile-loading">
          Loading profile...
        </div>
      </main>
    );
  }

  if (!doctor) {
    return (
      <main className="doctor-profile-page">
        <div className="doctor-profile-loading">
          {message ||
            "Doctor profile not found."}
        </div>
      </main>
    );
  }

  // =========================
  // DOCTOR INFORMATION
  // =========================

  const verificationText =
    doctor.verificationStatus === "approved"
      ? "Approved"
      : doctor.verificationStatus ===
        "rejected"
      ? "Rejected"
      : "Pending";

  const doctorName =
    doctor.user?.name ||
    user?.name ||
    "Doctor";

  const doctorEmail =
    doctor.user?.email ||
    user?.email ||
    "";

  const doctorSpecialties =
    doctor.specialties?.length > 0
      ? doctor.specialties
      : doctor.specialty
      ? [doctor.specialty]
      : [];

      const savedClinicLatitude =
      doctor.clinicLatitude != null
        ? Number(doctor.clinicLatitude)
        : null;

      const savedClinicLongitude =
        doctor.clinicLongitude != null
          ? Number(doctor.clinicLongitude)
          : null;

      const currentClinicLatitude =
        clinicPosition?.lat ?? null;

      const currentClinicLongitude =
        clinicPosition?.lng ?? null;

      const hasChanges =
        profileImage !== null ||
        profileImagePosition !==
          (doctor.profileImagePosition ?? 50) ||
        currentClinicLatitude !== savedClinicLatitude ||
        currentClinicLongitude !== savedClinicLongitude ||
        JSON.stringify(formData.specialties) !==
          JSON.stringify(doctorSpecialties) ||
        String(formData.experience) !==
          String(doctor.experience ?? "") ||
        formData.location !==
          (doctor.location || "") ||
        formData.clinicName !==
          (doctor.clinicName || "") ||
        formData.clinicAddress !==
          (doctor.clinicAddress || "") ||
        formData.bio !==
          (doctor.bio || "");

  // =========================
  // JSX
  // =========================

  return (
    <main className="doctor-profile-page">
      <div className="doctor-profile-container">

        {/* HEADER */}

        <div className="doctor-profile-header">
          <div>
            <p>Doctor Account</p>

            <h1>My Profile</h1>

            <span>
              View and manage your professional
              information.
            </span>
          </div>

          <button
            type="button"
            className="doctor-profile-back"
            onClick={() => {
              window.location.href =
                "/doctor-dashboard";
            }}
          >
            ← Dashboard
          </button>
        </div>

        {/* PROFILE HERO */}

        <section className="doctor-profile-hero">

          {/* PROFILE PHOTO */}

          <div className="doctor-profile-photo-wrapper">
            <div className="doctor-profile-avatar">
              {imagePreview ? (
                <img
                    src={imagePreview}
                    alt={`${doctorName} profile`}
                    style={{
                      objectPosition:
                        `center ${profileImagePosition}%`,
                    }}
                />
              ) : (
                doctorName
                  .charAt(0)
                  .toUpperCase()
              )}
            </div>

            {editing && (
              <button
                type="button"
                className="doctor-change-photo-btn"
                onClick={openPhotoModal}
              >
                Change photo
              </button>
            )}
          </div>

          {/* DOCTOR INFO */}

          <div className="doctor-profile-identity">
            <h2>{doctorName}</h2>

            <p>{doctorEmail}</p>

            <div className="doctor-profile-badges">
              {doctorSpecialties.map(
                (specialty) => (
                  <span
                    className="specialty-badge"
                    key={specialty}
                  >
                    {specialty}
                  </span>
                )
              )}

              <span
                className={`verification-badge verification-${doctor.verificationStatus}`}
              >
                {verificationText}
              </span>
            </div>
          </div>

          {!editing && (
            <button
              type="button"
              className="doctor-profile-edit"
              onClick={() => {
                setEditing(true);
                setMessage("");
              }}
            >
              Edit Profile
            </button>
          )}
        </section>

        {/* PHOTO UPLOAD MODAL */}

        {photoModalOpen && (
          <div className="doctor-photo-modal-overlay">
            <div className="doctor-photo-modal">

              <div className="doctor-photo-modal-header">
                <h2>Upload profile photo</h2>

                <button
                  type="button"
                  className="doctor-photo-modal-close"
                  onClick={closePhotoModal}
                >
                  ×
                </button>
              </div>

              <div className="doctor-photo-preview">
                {temporaryPreview ? (
                  <img
                    src={temporaryPreview}
                    alt="Profile preview"
                    style={{
                      objectPosition:
                        `center ${temporaryImagePosition}%`,
                    }}
                  />
                ) : (
                  <span>
                    {doctorName
                      .charAt(0)
                      .toUpperCase()}
                  </span>
                )}
              </div>
              {temporaryPreview && (
              <div className="doctor-photo-position-control">
                <div className="doctor-photo-position-header">
                  <strong>
                    Adjust photo position
                  </strong>

                  <span>
                    {temporaryImagePosition}%
                  </span>
                </div>

                <input
                  type="range"
                  min="0"
                  max="100"
                  step="1"
                  value={temporaryImagePosition}
                  onChange={(event) =>
                    setTemporaryImagePosition(
                      Number(event.target.value)
                    )
                  }
                />

                <div className="doctor-photo-position-labels">
                  <span>Higher</span>
                  <span>Lower</span>
                </div>
              </div>
            )}

              <label
                htmlFor="doctor-photo-upload"
                className="doctor-photo-upload-box"
              >
                <strong>
                  📷 Upload image
                </strong>

                <span>
                  JPG or PNG, maximum 5 MB
                </span>
              </label>

              <input
                id="doctor-photo-upload"
                type="file"
                accept=".jpg,.jpeg,.png"
                onChange={
                  handleProfileImageChange
                }
                hidden
              />

              <div className="doctor-photo-modal-actions">
                <button
                  type="button"
                  className="doctor-photo-cancel-btn"
                  onClick={closePhotoModal}
                >
                  Cancel
                </button>

                <button
                  type="button"
                  className="doctor-photo-save-btn"
                  onClick={confirmPhoto}
                  disabled={!temporaryPreview}
                >
                  Save photo
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MESSAGE */}

        {message && (
          <div className="doctor-profile-message">
            {message}
          </div>
        )}

        {/* PROFESSIONAL INFORMATION */}

        <section className="doctor-profile-card">
          <div className="doctor-profile-card-header">
            <div>
              <h2>
                Professional Information
              </h2>

              <p>
                Information patients see on
                your doctor profile.
              </p>
            </div>
          </div>

          <div className="doctor-profile-form">

            {/* NAME */}

            <div className="profile-field">
              <label>Full name</label>

              <input
                type="text"
                value={doctorName}
                disabled
              />

              <small>
                Account information
              </small>
            </div>

            {/* EMAIL */}

            <div className="profile-field">
              <label>Email</label>

              <input
                type="email"
                value={doctorEmail}
                disabled
              />

              <small>
                Account information
              </small>
            </div>

            {/* SPECIALTIES */}

            <div className="profile-field profile-field-full">
              <label>
                Specialties

                <span className="specialty-limit">
                  {formData.specialties.length}/2 selected
                </span>
              </label>

              <div className="profile-specialty-options">
                {specialtiesLoading ? (
                  <p>Loading specialties...</p>
                ) : specialtyOptions.length === 0 ? (
                  <p>
                    No medical specialties are currently available.
                  </p>
                ) : (
                  specialtyOptions.map((specialty) => {
                    const isSelected =
                      formData.specialties.includes(
                        specialty
                      );

                    return (
                      <button
                        key={specialty}
                        type="button"
                        disabled={!editing}
                        onClick={() =>
                          handleSpecialtyToggle(
                            specialty
                          )
                        }
                        className={
                          isSelected
                            ? "profile-specialty-option specialty-selected"
                            : "profile-specialty-option"
                        }
                      >
                        {isSelected && (
                          <span>✓</span>
                        )}

                        {specialty}
                      </button>
                    );
                  })
                )}
              </div>

              <small>
                Select up to two verified
                medical specialties.
              </small>
            </div>

            {/* EXPERIENCE */}

            <div className="profile-field">
              <label>
                Years of experience
              </label>

              <input
                type="number"
                name="experience"
                min="0"
                value={formData.experience}
                onChange={handleChange}
                disabled={!editing}
              />
            </div>

            {/* LOCATION */}

            <div className="profile-field">
              <label>Location</label>

              <select
                name="location"
                value={formData.location}
                onChange={handleChange}
                disabled={!editing}
              >
                {locations.map(
                  (location) => (
                    <option
                      key={location}
                      value={location}
                    >
                      {location}
                    </option>
                  )
                )}
              </select>
            </div>

            {/* CLINIC NAME */}

            <div className="profile-field" ref={clinicSectionRef}>
              <label>Clinic name</label>

              <input
                type="text"
                name="clinicName"
                value={formData.clinicName}
                onChange={handleChange}
                disabled={!editing}
                placeholder="For example: Medical Center Prishtina"
              />
            </div>

            {/* CLINIC ADDRESS */}

            <div className="profile-field profile-field-full">
              <label>Clinic address</label>

              <input
                type="text"
                name="clinicAddress"
                value={formData.clinicAddress}
                onChange={handleChange}
                disabled={!editing}
                placeholder="For example: Rr. B, Prishtina"
              />

              <small>
                Enter the address where patients should arrive
                for their appointments.
              </small>
            </div>

            {/* CLINIC MAP */}

            <div className="profile-field profile-field-full">
              <label>Clinic location on map</label>

              <small>
                {editing
                  ? "Click on the map to select the exact location of your clinic."
                  : "Your clinic location."}
              </small>

              <div className="clinic-map-wrapper">
                <MapContainer
                  key={editing ? "edit-map" : "view-map"}
                  center={
                    clinicPosition
                      ? [clinicPosition.lat, clinicPosition.lng]
                      : [42.6629, 21.1655]
                  }
                  zoom={clinicPosition ? 16 : 13}
                  style={{
                    height: "350px",
                    width: "100%",
                  }}
                  dragging={editing}
                  touchZoom={editing}
                  doubleClickZoom={editing}
                  scrollWheelZoom={editing}
                  boxZoom={editing}
                  keyboard={editing}
                  zoomControl={editing}
                >
                  <TileLayer
                    attribution="&copy; OpenStreetMap contributors"
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />

                  <ClinicLocationMarker
                    position={clinicPosition}
                    setPosition={setClinicPosition}
                    editing={editing}
                  />
                </MapContainer>
              </div>

              {editing && !clinicPosition && (
                <small>
                  Select the clinic location on the map.
                </small>
              )}

              {clinicPosition && (
                <small className="clinic-location-selected">
                  ✓ Clinic location selected
                </small>
              )}
            </div>

            {/* APPOINTMENT DURATION */}

            <div className="profile-field">
              <label>
                Appointment duration
              </label>

              <input
                type="text"
                value={
                  doctor.appointmentDuration === 60
                    ? "1 hour"
                    : `${doctor.appointmentDuration} minutes`
                }
                disabled
              />

              <small>
                Change this from Manage
                Availability
              </small>
            </div>

            {/* BIO */}

            <div className="profile-field profile-field-full">
              <label>
                Professional bio
              </label>

              <textarea
                name="bio"
                value={formData.bio}
                onChange={handleChange}
                disabled={!editing}
                rows="6"
              />
            </div>
          </div>

          {/* EDIT ACTIONS */}

          {editing && (
            <div className="doctor-profile-actions">
              <button
                type="button"
                className="profile-cancel-btn"
                onClick={handleCancel}
                disabled={saving}
              >
                Cancel
              </button>

              {hasChanges && (
                <button
                  type="button"
                  className="profile-save-btn"
                  onClick={handleSave}
                  disabled={
                      saving ||
                      specialtiesLoading
                    }
                >
                  {saving
                    ? "Saving..."
                    : "Save Changes"}
                </button>
              )}
            </div>
          )}
        </section>

        {/* PRACTICE */}

        <section className="doctor-profile-card">
          <div className="doctor-profile-card-header">
            <div>
              <h2>Practice</h2>

              <p>
                Your current booking
                configuration.
              </p>
            </div>

            <button
              type="button"
              className="manage-availability-btn"
              onClick={() => {
                window.location.href =
                  "/doctor-availability";
              }}
            >
              Manage Availability
            </button>
          </div>

          <div className="profile-practice-grid">
            <div>
              <span>
                Appointment duration
              </span>

              <strong>
                {doctor.appointmentDuration === 60
                  ? "1 hour"
                  : `${doctor.appointmentDuration} min`}
              </strong>
            </div>

            <div>
            <span>Rating</span>

            <strong>
              ⭐ {Number(
                doctor.averageRating || 0
              ).toFixed(1)}
            </strong>
          </div>

          <div>
            <span>Reviews</span>

            <strong>
              {doctor.reviewCount || 0}
            </strong>
          </div>
          </div>
        </section>
      </div>
    </main>
  );
}


export default DoctorProfile;