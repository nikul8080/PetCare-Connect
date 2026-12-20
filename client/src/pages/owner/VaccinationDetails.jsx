
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../../services/api";

function VaccinationDetails() {
  const { id } = useParams();

  const [vaccination, setVaccination] = useState(null);
  const [status, setStatus] = useState("Checking...");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchVaccination = async () => {
      try {
        setLoading(true);

        const response = await api.get(`/vaccinations/${id}`);

        setVaccination(response.data.vaccination);

        // Get status from vaccination status endpoint
        const statusResponse = await api.get("/vaccinations/status");

        const record = statusResponse.data.vaccinations.find(
          (item) => item._id === id
        );

        setStatus(record?.status || "Unknown");
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Failed to load vaccination details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchVaccination();
  }, [id]);

  const formatDate = (date) => {
    if (!date) return "Not set";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  if (loading) {
    return null;
  }

  if (error) {
    return (
      <div className="p-6">
        <p className="text-red-600 mb-4">{error}</p>

        <Link
          to="/owner/vaccinations"
          className="text-blue-600 hover:underline"
        >
          Back to Vaccinations
        </Link>
      </div>
    );
  }

  if (!vaccination) {
    return <div className="p-6">Vaccination record not found.</div>;
  }

  return (
    <div className="max-w-3xl mx-auto p-6">
      <Link
        to="/owner/vaccinations"
        className="text-blue-600 hover:underline"
      >
        ← Back to Vaccinations
      </Link>

      <div className="bg-white rounded-lg shadow p-6 mt-5">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              Vaccination Details
            </h1>

            <p className="text-gray-500 mt-1">
              Complete vaccination information
            </p>
          </div>

          <span className="bg-blue-100 text-blue-700 px-4 py-2 rounded-full text-sm font-semibold w-fit">
            {status}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <p className="text-sm text-gray-500">Vaccine Name</p>
            <p className="font-semibold text-gray-800 mt-1">
              {vaccination.vaccineName}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Pet Name</p>
            <p className="font-semibold text-gray-800 mt-1">
              {vaccination.pet?.name || "Unknown"}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Species</p>
            <p className="font-semibold text-gray-800 mt-1">
              {vaccination.pet?.species || "Not available"}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Breed</p>
            <p className="font-semibold text-gray-800 mt-1">
              {vaccination.pet?.breed || "Not available"}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Vaccination Date</p>
            <p className="font-semibold text-gray-800 mt-1">
              {formatDate(vaccination.vaccinationDate)}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Next Due Date</p>
            <p className="font-semibold text-gray-800 mt-1">
              {formatDate(vaccination.nextDueDate)}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Veterinarian</p>
            <p className="font-semibold text-gray-800 mt-1">
              {vaccination.veterinarian || "Not provided"}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Record Created</p>
            <p className="font-semibold text-gray-800 mt-1">
              {formatDate(vaccination.createdAt)}
            </p>
          </div>
        </div>

        <div className="border-t mt-6 pt-5">
          <p className="text-sm text-gray-500 mb-2">Notes</p>

          <p className="text-gray-800 whitespace-pre-wrap">
            {vaccination.notes || "No additional notes."}
          </p>
        </div>

        <div className="border-t mt-6 pt-5">
          <Link
            to={`/owner/vaccinations/${vaccination._id}/edit`}
            className="inline-block bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700"
          >
            Edit Vaccination
          </Link>
        </div>
      </div>
    </div>
  );
}

export default VaccinationDetails;
