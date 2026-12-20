
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const linkClass = ({ isActive }) =>
    `block rounded px-3 py-2 text-sm font-medium ${
      isActive
        ? "bg-blue-700 text-white"
        : "text-gray-200 hover:bg-gray-700"
    }`;

  if (!user) return null;

  return (
    <nav className="bg-gray-900 text-white shadow-lg">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-4">

        <Link
          to="/owner/dashboard"
          className="brand-wordmark text-2xl sm:text-3xl"
        >
          PetCare Connect
        </Link>

        <div className="flex flex-wrap items-center gap-2">

          <NavLink to="/owner/dashboard" className={linkClass}>
            Dashboard
          </NavLink>

          <NavLink to="/owner/pets" className={linkClass}>
            My Pets
          </NavLink>

          <NavLink to="/owner/vaccinations" className={linkClass}>
            Vaccinations
          </NavLink>

          <NavLink to="/owner/reminders" className={linkClass}>
            Reminders
          </NavLink>

          <NavLink to="/profile">
            Profile
          </NavLink>

          <span className="px-3 text-sm text-gray-300">
            {user.name}
          </span>

          <button
            onClick={handleLogout}
            className="rounded bg-red-600 px-3 py-2 text-sm hover:bg-red-700"
          >
            Logout
          </button>

        </div>
      </div>
    </nav>
  );
}

export default Navbar;
