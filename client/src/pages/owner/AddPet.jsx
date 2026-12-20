
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../../services/api";

const breedsBySpecies = {
  Dog: ["Labrador Retriever", "German Shepherd", "Golden Retriever", "Beagle", "Pug"],
  Cat: ["Persian", "Siamese", "Maine Coon", "Ragdoll", "British Shorthair"],
  Bird: ["Budgerigar", "Cockatiel", "Canary", "Lovebird", "Zebra Finch"],
  Other: [],
};

function AddPet() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    species: "Dog",
    breed: "",
    customBreed: "",
    gender: "Unknown",
    dateOfBirth: "",
    weight: "",
    notes: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const isCustomBreed = formData.breed === "Other";

  const handleSpeciesChange = (e) => {
    const species = e.target.value;
    setFormData((previous) => ({
      ...previous,
      species,
      breed: "",
      customBreed: "",
    }));
    setError("");
  };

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

    if (loading) return;

    setError("");

    // 1. Validate pet name
    const name = formData.name.trim();

    if (name.length < 2 || name.length > 50) {
      setError("Pet name must contain 2 to 50 characters.");
      return;
    }

    // 2. Validate species
    if (!["Dog", "Cat", "Bird", "Other"].includes(formData.species)) {
      setError("Please select a valid species.");
      return;
    }

    // 3. Validate breed
    const { customBreed, ...petFields } = formData;
    const breed = isCustomBreed ? customBreed.trim() : formData.breed;

    if (isCustomBreed && !breed) {
      setError("Please enter your pet's breed.");
      return;
    }

    if (breed.length > 50) {
      setError("Breed cannot exceed 50 characters.");
      return;
    }

    // 4. Validate gender
    if (!["Unknown", "Male", "Female"].includes(formData.gender)) {
      setError("Please select a valid gender.");
      return;
    }

    // 5. Validate date of birth
    if (formData.dateOfBirth) {
      const today = new Date().toISOString().split("T")[0];

      if (formData.dateOfBirth > today) {
        setError("Date of birth cannot be in the future.");
        return;
      }
    }

    // 6. Validate weight
    let weight = null;

    if (formData.weight !== "") {
      weight = Number(formData.weight);

      if (!Number.isFinite(weight) || weight <= 0 || weight > 1000) {
        setError("Weight must be greater than 0 and at most 1000 kg.");
        return;
      }
    }

    // 7. Validate notes
    if (formData.notes.length > 500) {
      setError("Notes cannot exceed 500 characters.");
      return;
    }

    try {
      setLoading(true);

      const petData = {
        ...petFields,
        name,
        breed,
        weight,
        dateOfBirth: formData.dateOfBirth || null,
        notes: formData.notes.trim(),
      };

      await api.post("/pets", petData);

      navigate("/owner/pets");

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to add pet. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">

      <div className="mx-auto max-w-2xl rounded-xl bg-white p-6 shadow-sm">

        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-800">
            Add New Pet
          </h1>

          <p className="mt-2 text-gray-600">
            Enter your pet's information below.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-5 rounded-lg bg-red-100 p-3 text-red-700"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">

          {/* Pet Name */}
          <div>
            <label className="mb-2 block font-medium">
              Pet Name *
            </label>

            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter pet name"
              required
              minLength={2}
              maxLength={50}
              className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-blue-500"
            />
          </div>

          {/* Species */}
          <div>
            <label className="mb-2 block font-medium">
              Species *
            </label>

            <select
              name="species"
              value={formData.species}
              onChange={handleSpeciesChange}
              required
              className="w-full rounded-lg border border-gray-300 p-3"
            >
              <option value="Dog">Dog</option>
              <option value="Cat">Cat</option>
              <option value="Bird">Bird</option>
              <option value="Other">Other</option>
            </select>
          </div>

          {/* Breed */}
          <div>
            <label htmlFor="breed" className="mb-2 block font-medium">
              Breed
            </label>

            <select
              id="breed"
              name="breed"
              value={formData.breed}
              onChange={handleChange}
              className="w-full rounded-lg border border-gray-300 p-3"
            >
              <option value="">Select breed (optional)</option>
              {breedsBySpecies[formData.species].map((breed) => (
                <option key={breed} value={breed}>{breed}</option>
              ))}
              <option value="Other">Other</option>
            </select>

            {isCustomBreed && (
              <div className="mt-3">
                <label htmlFor="customBreed" className="mb-2 block font-medium">
                  Custom breed
                </label>
                <input
                  id="customBreed"
                  type="text"
                  name="customBreed"
                  value={formData.customBreed}
                  onChange={handleChange}
                  placeholder="Enter breed"
                  required
                  maxLength={50}
                  className="w-full rounded-lg border border-gray-300 p-3"
                />
              </div>
            )}
          </div>

          {/* Gender */}
          <div>
            <label className="mb-2 block font-medium">
              Gender
            </label>

            <select
              name="gender"
              value={formData.gender}
              onChange={handleChange}
              className="w-full rounded-lg border border-gray-300 p-3"
            >
              <option value="Unknown">Unknown</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
            </select>
          </div>

          {/* Date of Birth */}
          <div>
            <label className="mb-2 block font-medium">
              Date of Birth
            </label>

            <input
              type="date"
              name="dateOfBirth"
              value={formData.dateOfBirth}
              onChange={handleChange}
              max={new Date().toISOString().split("T")[0]}
              className="w-full rounded-lg border border-gray-300 p-3"
            />
          </div>

          {/* Weight */}
          <div>
            <label className="mb-2 block font-medium">
              Weight (kg)
            </label>

            <input
              type="number"
              name="weight"
              value={formData.weight}
              onChange={handleChange}
              placeholder="Enter weight"
              min="0.1"
              max="1000"
              step="0.1"
              className="w-full rounded-lg border border-gray-300 p-3"
            />
          </div>

          {/* Notes */}
          <div>
            <label className="mb-2 block font-medium">
              Additional Notes
            </label>

            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              placeholder="Enter additional information"
              rows="4"
              maxLength={500}
              className="w-full rounded-lg border border-gray-300 p-3"
            />

            <p className="mt-1 text-right text-sm text-gray-500">
              {formData.notes.length}/500 characters
            </p>
          </div>

          {/* Buttons */}
          <div className="flex flex-wrap gap-3">

            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Saving..." : "Save Pet"}
            </button>

            <Link
              to="/owner/pets"
              className="rounded-lg bg-gray-200 px-6 py-3 font-semibold text-gray-700 hover:bg-gray-300"
            >
              Cancel
            </Link>

          </div>
        </form>
      </div>
    </div>
  );
}

export default AddPet;
