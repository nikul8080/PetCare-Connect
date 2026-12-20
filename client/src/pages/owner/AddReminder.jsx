
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../services/api";

function AddReminder() {
  const navigate = useNavigate();

  const [pets, setPets] = useState([]);
  const [loadingPets, setLoadingPets] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    pet: "",
    title: "",
    description: "",
    category: "Other",
    dueDate: "",
  });

  const categories = [
    "Feeding",
    "Medication",
    "Grooming",
    "Checkup",
    "Other",
  ];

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

  // Handle form changes
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  };

  // Submit reminder
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submitting) return;

    setError("");

    // Validate pet
    if (!pets.some((pet) => pet._id === formData.pet)) {
      setError("Please select a valid pet.");
      return;
    }

    // Validate title
    const title = formData.title.trim();

    if (title.length < 2 || title.length > 100) {
      setError("Reminder title must contain 2 to 100 characters.");
      return;
    }

    // Validate category
    if (!categories.includes(formData.category)) {
      setError("Please select a valid category.");
      return;
    }

    // Validate due date
    if (!formData.dueDate) {
      setError("Please select a due date.");
      return;
    }

    // Validate description
    if (formData.description.length > 500) {
      setError("Description cannot exceed 500 characters.");
      return;
    }

    try {
      setSubmitting(true);

      await api.post("/reminders", {
        ...formData,
        title,
        description: formData.description.trim(),
      });

      navigate("/owner/reminders");

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to create reminder."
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
          to="/owner/reminders"
          className="text-blue-600 hover:underline"
        >
          ← Back to Reminders
        </Link>

        <h1 className="mt-4 text-2xl font-bold text-gray-800">
          Add Reminder
        </h1>

        <p className="mt-1 text-gray-600">
          Create a care reminder for your pet.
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
            Add a pet before creating a reminder.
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
              onChange={handleChange}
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

          {/* Title */}
          <div>
            <label className="mb-2 block font-medium">
              Reminder Title *
            </label>

            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              minLength={2}
              maxLength={100}
              required
              placeholder="Example: Give medicine"
              className="w-full rounded-lg border p-3"
            />
          </div>

          {/* Category */}
          <div>
            <label className="mb-2 block font-medium">
              Category *
            </label>

            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              required
              className="w-full rounded-lg border p-3"
            >
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          {/* Due Date */}
          <div>
            <label className="mb-2 block font-medium">
              Due Date *
            </label>

            <input
              type="date"
              name="dueDate"
              value={formData.dueDate}
              onChange={handleChange}
              required
              className="w-full rounded-lg border p-3"
            />
          </div>

          {/* Description */}
          <div>
            <label className="mb-2 block font-medium">
              Description
            </label>

            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={4}
              maxLength={500}
              placeholder="Enter reminder details..."
              className="w-full rounded-lg border p-3"
            />

            <p className="mt-1 text-right text-sm text-gray-500">
              {formData.description.length}/500 characters
            </p>
          </div>

          {/* Buttons */}
          <div className="flex gap-3">
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {submitting ? "Saving..." : "Save Reminder"}
            </button>

            <Link
              to="/owner/reminders"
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

export default AddReminder;
