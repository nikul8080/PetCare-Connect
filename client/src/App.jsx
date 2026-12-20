
import { Routes, Route, Navigate, Outlet } from "react-router-dom";

// Authentication Pages
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";

// Owner Pages
import OwnerDashboard from "./pages/owner/OwnerDashboard";
import PetList from "./pages/owner/PetList";
import AddPet from "./pages/owner/AddPet";
import PetDetails from "./pages/owner/PetDetails";
import EditPet from "./pages/owner/EditPet";

import VaccinationList from "./pages/owner/VaccinationList";
import AddVaccination from "./pages/owner/AddVaccination";
import VaccinationDetails from "./pages/owner/VaccinationDetails";
import EditVaccination from "./pages/owner/EditVaccination";

import ReminderList from "./pages/owner/ReminderList";
import AddReminder from "./pages/owner/AddReminder";
import ReminderDetails from "./pages/owner/ReminderDetails";
import EditReminder from "./pages/owner/EditReminder";

// Components
import ProtectedRoute from "./components/auth/ProtectedRoute";
import Navbar from "./components/Navbar";

//Profile
import Profile from "./pages/Profile";

// Shared Layout with Navbar
function AuthLayout() {
  return (
    <>
      <Navbar />
      <Outlet />
    </>
  );
}

function App() {
  return (
    <Routes>

      {/* Public Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Default Route */}
      <Route path="/" element={<Navigate to="/login" replace />} />

      {/* Signed-in pages */}
      <Route element={<ProtectedRoute />}>
        <Route element={<AuthLayout />}>
          <Route path="/profile" element={<Profile />} />

          <Route path="/owner/dashboard" element={<OwnerDashboard />} />

          {/* Pet Routes */}
          <Route path="/owner/pets" element={<PetList />} />
          <Route path="/owner/pets/new" element={<AddPet />} />
          <Route path="/owner/pets/:id" element={<PetDetails />} />
          <Route path="/owner/pets/:id/edit" element={<EditPet />} />

          {/* Vaccination Routes */}
          <Route path="/owner/vaccinations" element={<VaccinationList />} />
          <Route path="/owner/vaccinations/new" element={<AddVaccination />} />
          <Route path="/owner/vaccinations/:id/edit" element={<EditVaccination />} />
          <Route path="/owner/vaccinations/:id" element={<VaccinationDetails />} />

          {/* Reminder Routes */}
          <Route path="/owner/reminders" element={<ReminderList />} />
          <Route path="/owner/reminders/new" element={<AddReminder />} />
          <Route path="/owner/reminders/:id/edit" element={<EditReminder />} />
          <Route path="/owner/reminders/:id" element={<ReminderDetails />} />

        </Route>
      </Route>

      {/* Unknown Routes */}
      <Route path="*" element={<Navigate to="/login" replace />} />

    </Routes>
  );
}

export default App;
