
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../services/api";

const vaccinesBySpecies = {
  Dog: ["Rabies", "DHPP", "Leptospirosis", "Bordetella", "Canine Influenza"],
  Cat: ["Rabies", "FVRCP", "Feline Leukemia (FeLV)"],
};

function AddVaccination() {
  const navigate = useNavigate();

  const [pets, setPets] = useState([]);
  const [loadingPets, setLoadingPets] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    pet: "",
    vaccineName: "",
    customVaccineName: "",
    vaccinationDate: "",
    nextDueDate: "",
    veterinarian: "",
    notes: "",
  });

  const selectedPet = pets.find((pet) => pet._id === formData.pet);
  const vaccineOptions = vaccinesBySpecies[selectedPet?.species] ?? [];
  const isCustomVaccine = formData.vaccineName === "Other";

  // Fetch owner's pets
  useEffect(() => {
    const fetchPets = async () => {
      try {
        const response = await api.get("/pets");
        const petList = response.data.pets || [];

        setPets(petList);

        if (petList.length > 0) {
          setFormData((previous) => ({
            ...previous,
            pet: petList[0]._id,
          }));
        }
      } catch (err) {
        setError(
          err.response?.data?.message || "Failed to load pets."
        );
      } finally {
        setLoadingPets(false);
      }
    };

    fetchPets();
  }, []);

  const handlePetChange = (event) => {
    const pet = event.target.value;
    setFormData((previous) => ({
      ...previous,
      pet,
      vaccineName: "",
      customVaccineName: "",
    }));
    setError("");
  };

  // Handle changes
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  };

  // Submit vaccination
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submitting) return;

    setError("");

    // Validate pet
    if (!selectedPet) {
      setError("Please select a valid pet.");
      return;
    }

    // Validate vaccine name
    const { customVaccineName, ...vaccinationFields } = formData;
    const vaccineName = isCustomVaccine
      ? customVaccineName.trim()
      : formData.vaccineName;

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

      await api.post("/vaccinations", {
        ...vaccinationFields,
        vaccineName,
        veterinarian: formData.veterinarian.trim(),
        notes: formData.notes.trim(),
        nextDueDate: formData.nextDueDate || null,
      });

      navigate("/owner/vaccinations");

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to add vaccination."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingPets) {
    return null;
  }

  return (
    <div className="mx-auto max-w-2xl p-6">

      <div className="mb-6">
        <Link
          to="/owner/vaccinations"
          className="text-blue-600 hover:underline"
        >
          ← Back to Vaccinations
        </Link>

        <h1 className="mt-4 text-2xl font-bold text-gray-800">
          Add Vaccination
        </h1>

        <p className="mt-1 text-gray-600">
          Enter your pet's vaccination information.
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

      {pets.length === 0 ? (
        <div className="rounded-lg bg-white p-6 shadow">
          <p className="mb-4 text-gray-700">
            You need to add a pet before creating a vaccination record.
          </p>

          <Link
            to="/owner/pets/new"
            className="font-semibold text-blue-600 hover:underline"
          >
            Add a Pet
          </Link>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-lg bg-white p-6 shadow"
        >

          {/* Pet */}
          <div>
            <label className="mb-2 block font-medium">
              Select Pet *
            </label>

            <select
              name="pet"
              value={formData.pet}
              onChange={handlePetChange}
              required
              className="w-full rounded-lg border p-3"
            >
              <option value="">Select a pet</option>

              {pets.map((pet) => (
                <option key={pet._id} value={pet._id}>
                  {pet.name} ({pet.species})
                </option>
              ))}
            </select>
          </div>

          {/* Vaccine Name */}
          <div>
            <label htmlFor="vaccineName" className="mb-2 block font-medium">
              Vaccine Name *
            </label>

            <select
              id="vaccineName"
              name="vaccineName"
              value={formData.vaccineName}
              onChange={handleChange}
              required
              className="w-full rounded-lg border p-3"
            >
              <option value="">Select a vaccine</option>
              {vaccineOptions.map((name) => (
                <option key={name} value={name}>{name}</option>
              ))}
              <option value="Other">Other</option>
            </select>

            {isCustomVaccine && (
              <div className="mt-3">
                <label htmlFor="customVaccineName" className="mb-2 block font-medium">
                  Custom vaccine name
                </label>
                <input
                  id="customVaccineName"
                  type="text"
                  name="customVaccineName"
                  value={formData.customVaccineName}
                  onChange={handleChange}
                  placeholder="Enter vaccine name"
                  minLength={2}
                  maxLength={100}
                  required
                  className="w-full rounded-lg border p-3"
                />
              </div>
            )}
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

            <p className="mt-1 text-sm text-gray-500">
              Leave blank if there is no next due date.
            </p>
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
              placeholder="Enter veterinarian name"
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
              placeholder="Additional vaccination information..."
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
              {submitting ? "Saving..." : "Save Vaccination"}
            </button>

            <Link
              to="/owner/vaccinations"
              className="rounded-lg bg-gray-200 px-5 py-2 text-gray-800 hover:bg-gray-300"
            >
              Cancel
            </Link>
          </div>

        </form>
      )}
    </div>
  );
}

export default AddVaccination;
