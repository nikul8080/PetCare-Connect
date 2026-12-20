
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";

function VaccinationList() {
  const [vaccinations, setVaccinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load vaccination records with their due status
  const fetchVaccinations = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/vaccinations/status");

      setVaccinations(response.data.vaccinations || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to load vaccination records."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVaccinations();
  }, []);

  // Format dates for display
  const formatDate = (date) => {
    if (!date) return "Not set";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // Delete a vaccination record
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this vaccination record?"
    );

    if (!confirmed) return;

    try {
      await api.delete(`/vaccinations/${id}`);

      setVaccinations((previous) =>
        previous.filter((item) => item._id !== id)
      );
    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Failed to delete vaccination record."
      );
    }
  };

  // Status badge color
  const getStatusClass = (status) => {
    switch (status) {
      case "Overdue":
        return "bg-red-100 text-red-700";

      case "Upcoming":
        return "bg-yellow-100 text-yellow-700";

      case "Scheduled":
        return "bg-green-100 text-green-700";

      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  if (loading) {
    return null;
  }

  return (
    <div className="p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Vaccination Records
          </h1>

          <p className="text-gray-600 mt-1">
            Manage your pets' vaccination records.
          </p>
        </div>

        <Link
          to="/owner/vaccinations/new"
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 text-center"
        >
          + Add Vaccination
        </Link>
      </div>

      {error && (
        <div className="bg-red-100 text-red-700 p-3 rounded-lg mb-4">
          {error}
        </div>
      )}

      {!error && vaccinations.length === 0 ? (
        <div className="bg-white p-8 rounded-lg shadow text-center">
          <p className="text-gray-600 mb-4">
            You have not added any vaccination records yet.
          </p>

          <Link
            to="/owner/vaccinations/new"
            className="text-blue-600 font-semibold hover:underline"
          >
            Add your first vaccination
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {vaccinations.map((item) => (
            <div
              key={item._id}
              className="bg-white rounded-lg shadow p-5"
            >
              <div className="flex justify-between items-start gap-3">
                <div>
                  <h2 className="text-lg font-semibold text-gray-800">
                    {item.vaccineName}
                  </h2>

                  <p className="text-sm text-gray-500 mt-1">
                    Pet: {item.pet?.name || "Unknown"}
                  </p>

                  <p className="text-sm text-gray-500">
                    Species: {item.pet?.species || "Not available"}
                  </p>
                </div>

                <span
                  className={`text-xs font-semibold px-3 py-1 rounded-full ${getStatusClass(item.status)}`}
                >
                  {item.status}
                </span>
              </div>

              <div className="border-t my-4 pt-4 space-y-2 text-sm">
                <p>
                  <span className="font-medium">Vaccination date:</span>{" "}
                  {formatDate(item.vaccinationDate)}
                </p>

                <p>
                  <span className="font-medium">Next due date:</span>{" "}
                  {formatDate(item.nextDueDate)}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <Link
                  to={`/owner/vaccinations/${item._id}`}
                  className="rounded bg-blue-600 px-3 py-2 text-sm text-white hover:bg-blue-700"
                >
                  View Details
                </Link>

                <button
                  onClick={() => handleDelete(item._id)}
                  className="rounded bg-red-600 px-3 py-2 text-sm text-white hover:bg-red-700"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default VaccinationList;
