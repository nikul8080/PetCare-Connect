
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../../services/api";

function EditPet() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    species: "Dog",
    breed: "",
    gender: "Unknown",
    dateOfBirth: "",
    weight: "",
    notes: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPet = async () => {
      try {
        const response = await api.get(`/pets/${id}`);
        const pet = response.data.pet;

        setFormData({
          name: pet.name || "",
          species: pet.species || "Dog",
          breed: pet.breed || "",
          gender: pet.gender || "Unknown",
          dateOfBirth: pet.dateOfBirth
            ? new Date(pet.dateOfBirth).toISOString().split("T")[0]
            : "",
          weight: pet.weight ?? "",
          notes: pet.notes || "",
        });
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load pet information."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchPet();
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (saving) return;

    setError("");

    const name = formData.name.trim();

    // Validate name
    if (name.length < 2 || name.length > 50) {
      setError("Pet name must contain 2 to 50 characters.");
      return;
    }

    // Validate species
    if (!["Dog", "Cat", "Bird", "Other"].includes(formData.species)) {
      setError("Please select a valid species.");
      return;
    }

    // Validate breed
    if (formData.breed.trim().length > 50) {
      setError("Breed cannot exceed 50 characters.");
      return;
    }

    // Validate gender
    if (!["Unknown", "Male", "Female"].includes(formData.gender)) {
      setError("Please select a valid gender.");
      return;
    }

    // Validate date of birth
    if (formData.dateOfBirth) {
      const today = new Date().toISOString().split("T")[0];

      if (formData.dateOfBirth > today) {
        setError("Date of birth cannot be in the future.");
        return;
      }
    }

    // Validate weight
    let weight = null;

    if (formData.weight !== "") {
      weight = Number(formData.weight);

      if (!Number.isFinite(weight) || weight <= 0 || weight > 1000) {
        setError("Weight must be greater than 0 and at most 1000 kg.");
        return;
      }
    }

    // Validate notes
    if (formData.notes.length > 500) {
      setError("Notes cannot exceed 500 characters.");
      return;
    }

    try {
      setSaving(true);

      const updatedData = {
        ...formData,
        name,
        breed: formData.breed.trim(),
        weight,
        dateOfBirth: formData.dateOfBirth || null,
        notes: formData.notes.trim(),
      };

      await api.put(`/pets/${id}`, updatedData);

      navigate(`/owner/pets/${id}`);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update pet information."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return null;
  }

  if (error && !formData.name) {
    return (
      <div className="p-8 text-center">
        <p className="mb-4 text-red-600">{error}</p>

        <Link to="/owner/pets" className="text-blue-600 underline">
          Back to My Pets
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="mx-auto max-w-2xl rounded-xl bg-white p-6 shadow-sm">

        <h1 className="mb-2 text-2xl font-bold text-gray-800">
          Edit Pet Information
        </h1>

        <p className="mb-6 text-gray-600">
          Update your pet's information below.
        </p>

        {error && (
          <div
            role="alert"
            className="mb-5 rounded-lg bg-red-100 p-3 text-red-700"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">

          <div>
            <label className="mb-2 block font-medium">Pet Name *</label>

            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              minLength={2}
              maxLength={50}
              className="w-full rounded-lg border p-3"
            />
          </div>

          <div>
            <label className="mb-2 block font-medium">Species *</label>

            <select
              name="species"
              value={formData.species}
              onChange={handleChange}
              required
              className="w-full rounded-lg border p-3"
            >
              <option value="Dog">Dog</option>
              <option value="Cat">Cat</option>
              <option value="Bird">Bird</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block font-medium">Breed</label>

            <input
              type="text"
              name="breed"
              value={formData.breed}
              onChange={handleChange}
              maxLength={50}
              className="w-full rounded-lg border p-3"
            />
          </div>

          <div>
            <label className="mb-2 block font-medium">Gender</label>

            <select
              name="gender"
              value={formData.gender}
              onChange={handleChange}
              className="w-full rounded-lg border p-3"
            >
              <option value="Unknown">Unknown</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block font-medium">Date of Birth</label>

            <input
              type="date"
              name="dateOfBirth"
              value={formData.dateOfBirth}
              onChange={handleChange}
              max={new Date().toISOString().split("T")[0]}
              className="w-full rounded-lg border p-3"
            />
          </div>

          <div>
            <label className="mb-2 block font-medium">Weight (kg)</label>

            <input
              type="number"
              name="weight"
              value={formData.weight}
              onChange={handleChange}
              min="0.1"
              max="1000"
              step="0.1"
              className="w-full rounded-lg border p-3"
            />
          </div>

          <div>
            <label className="mb-2 block font-medium">Notes</label>

            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              maxLength={500}
              rows="4"
              className="w-full rounded-lg border p-3"
            />

            <p className="mt-1 text-right text-sm text-gray-500">
              {formData.notes.length}/500 characters
            </p>
          </div>

          <div className="flex flex-wrap gap-3">

            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {saving ? "Updating..." : "Update Pet"}
            </button>

            <Link
              to={`/owner/pets/${id}`}
              className="rounded-lg bg-gray-200 px-6 py-3 font-semibold text-gray-700"
            >
              Cancel
            </Link>

          </div>
        </form>
      </div>
    </div>
  );
}

export default EditPet;
