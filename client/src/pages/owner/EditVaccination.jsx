
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../../services/api";

function EditVaccination() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    vaccineName: "",
    vaccinationDate: "",
    nextDueDate: "",
    veterinarian: "",
    notes: "",
  });

  // Format date for input
  const formatInputDate = (date) => {
    if (!date) return "";

    return new Date(date).toISOString().split("T")[0];
  };

  // Fetch vaccination
  useEffect(() => {
    const fetchVaccination = async () => {
      try {
        const response = await api.get(`/vaccinations/${id}`);
        const vaccination = response.data.vaccination;

        setFormData({
          vaccineName: vaccination.vaccineName || "",
          vaccinationDate: formatInputDate(
            vaccination.vaccinationDate
          ),
          nextDueDate: formatInputDate(
            vaccination.nextDueDate
          ),
          veterinarian: vaccination.veterinarian || "",
          notes: vaccination.notes || "",
        });
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Failed to load vaccination."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchVaccination();
  }, [id]);

  // Handle changes
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  };

  // Update vaccination
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submitting) return;

    setError("");

    // Validate vaccine name
    const vaccineName = formData.vaccineName.trim();

    if (vaccineName.length < 2 || vaccineName.length > 100) {
      setError("Vaccine name must contain 2 to 100 characters.");
      return;
    }

    // Validate vaccination date
    if (!formData.vaccinationDate) {
      setError("Please select the vaccination date.");
      return;
    }

    // Validate next due date
    if (
      formData.nextDueDate &&
      formData.nextDueDate < formData.vaccinationDate
    ) {
      setError("Next due date cannot be before vaccination date.");
      return;
    }

    // Validate veterinarian
    if (formData.veterinarian.trim().length > 100) {
      setError("Veterinarian name cannot exceed 100 characters.");
      return;
    }

    // Validate notes
    if (formData.notes.length > 500) {
      setError("Notes cannot exceed 500 characters.");
      return;
    }

    try {
      setSubmitting(true);

      await api.put(`/vaccinations/${id}`, {
        ...formData,
        vaccineName,
        nextDueDate: formData.nextDueDate || null,
        veterinarian: formData.veterinarian.trim(),
        notes: formData.notes.trim(),
      });

      navigate(`/owner/vaccinations/${id}`);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to update vaccination."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return null;
  }

  return (
    <div className="mx-auto max-w-2xl p-6">

      <div className="mb-6">
        <Link
          to={`/owner/vaccinations/${id}`}
          className="text-blue-600 hover:underline"
        >
          ← Back to Details
        </Link>

        <h1 className="mt-4 text-2xl font-bold text-gray-800">
          Edit Vaccination
        </h1>

        <p className="mt-1 text-gray-600">
          Update the vaccination information.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-4 rounded-lg bg-red-100 p-3 text-red-700"
        >
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-lg bg-white p-6 shadow"
      >

        {/* Vaccine Name */}
        <div>
          <label className="mb-2 block font-medium">
            Vaccine Name *
          </label>

          <input
            type="text"
            name="vaccineName"
            value={formData.vaccineName}
            onChange={handleChange}
            minLength={2}
            maxLength={100}
            required
            className="w-full rounded-lg border p-3"
          />
        </div>

        {/* Vaccination Date */}
        <div>
          <label className="mb-2 block font-medium">
            Vaccination Date *
          </label>

          <input
            type="date"
            name="vaccinationDate"
            value={formData.vaccinationDate}
            onChange={handleChange}
            required
            className="w-full rounded-lg border p-3"
          />
        </div>

        {/* Next Due Date */}
        <div>
          <label className="mb-2 block font-medium">
            Next Due Date
          </label>

          <input
            type="date"
            name="nextDueDate"
            value={formData.nextDueDate}
            onChange={handleChange}
            min={formData.vaccinationDate || undefined}
            className="w-full rounded-lg border p-3"
          />
        </div>

        {/* Veterinarian */}
        <div>
          <label className="mb-2 block font-medium">
            Veterinarian
          </label>

          <input
            type="text"
            name="veterinarian"
            value={formData.veterinarian}
            onChange={handleChange}
            maxLength={100}
            className="w-full rounded-lg border p-3"
          />
        </div>

        {/* Notes */}
        <div>
          <label className="mb-2 block font-medium">
            Notes
          </label>

          <textarea
            name="notes"
            value={formData.notes}
            onChange={handleChange}
            rows={4}
            maxLength={500}
            className="w-full rounded-lg border p-3"
          />

          <p className="mt-1 text-right text-sm text-gray-500">
            {formData.notes.length}/500 characters
          </p>
        </div>

        {/* Buttons */}
        <div className="flex gap-3">
          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {submitting ? "Updating..." : "Update Vaccination"}
          </button>

          <Link
            to={`/owner/vaccinations/${id}`}
            className="rounded-lg bg-gray-200 px-5 py-2 text-gray-800 hover:bg-gray-300"
          >
            Cancel
          </Link>
        </div>

      </form>
    </div>
  );
}

export default EditVaccination;
