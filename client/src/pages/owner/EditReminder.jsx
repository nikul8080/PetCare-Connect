
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../../services/api";

function EditReminder() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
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

  // Format date for date input
  const formatInputDate = (date) => {
    if (!date) return "";

    return new Date(date).toISOString().split("T")[0];
  };

  // Fetch reminder
  useEffect(() => {
    const fetchReminder = async () => {
      try {
        const response = await api.get(`/reminders/${id}`);
        const reminder = response.data.reminder;

        if (reminder.isCompleted) {
          setError("Completed reminders cannot be edited.");
          return;
        }

        setFormData({
          title: reminder.title || "",
          description: reminder.description || "",
          category: reminder.category || "Other",
          dueDate: formatInputDate(reminder.dueDate),
        });
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Failed to load reminder."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchReminder();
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

  // Update reminder
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submitting) return;

    setError("");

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

      await api.put(`/reminders/${id}`, {
        ...formData,
        title,
        description: formData.description.trim(),
      });

      navigate(`/owner/reminders/${id}`);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to update reminder."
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
          to={`/owner/reminders/${id}`}
          className="text-blue-600 hover:underline"
        >
          ← Back to Details
        </Link>

        <h1 className="mt-4 text-2xl font-bold text-gray-800">
          Edit Reminder
        </h1>

        <p className="mt-1 text-gray-600">
          Update your pet's care reminder.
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

      {error === "Completed reminders cannot be edited." ? (
        <Link
          to={`/owner/reminders/${id}`}
          className="text-blue-600 hover:underline"
        >
          Return to reminder details
        </Link>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-lg bg-white p-6 shadow"
        >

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
              {submitting ? "Updating..." : "Update Reminder"}
            </button>

            <Link
              to={`/owner/reminders/${id}`}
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

export default EditReminder;
