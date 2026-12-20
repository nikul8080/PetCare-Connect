
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";

function ReminderList() {
  const [reminders, setReminders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch reminders with their status
  const fetchReminders = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/reminders/status");

      const data = response.data.reminders || {};

      const allReminders = [
        ...(data.completed || []).map((item) => ({
          ...item,
          status: "Completed",
        })),
        ...(data.overdue || []).map((item) => ({
          ...item,
          status: "Overdue",
        })),
        ...(data.upcoming || []).map((item) => ({
          ...item,
          status: "Upcoming",
        })),
        ...(data.pending || []).map((item) => ({
          ...item,
          status: "Pending",
        })),
      ];

      setReminders(allReminders);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to load reminders."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReminders();
  }, []);

  // Format date
  const formatDate = (date) => {
    if (!date) return "Not set";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // Get status color
  const getStatusClass = (status) => {
    switch (status) {
      case "Completed":
        return "bg-green-100 text-green-700";

      case "Overdue":
        return "bg-red-100 text-red-700";

      case "Upcoming":
        return "bg-yellow-100 text-yellow-700";

      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  // Mark reminder as completed
  const handleComplete = async (id) => {
    try {
      await api.patch(`/reminders/${id}/complete`);
      await fetchReminders();
    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Failed to complete reminder."
      );
    }
  };

  // Delete reminder
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this reminder?"
    );

    if (!confirmed) return;

    try {
      await api.delete(`/reminders/${id}`);

      setReminders((previous) =>
        previous.filter((item) => item._id !== id)
      );
    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Failed to delete reminder."
      );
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
            Care Reminders
          </h1>

          <p className="text-gray-600 mt-1">
            Manage your pets' daily care activities.
          </p>
        </div>

        <Link
          to="/owner/reminders/new"
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 text-center"
        >
          + Add Reminder
        </Link>
      </div>

      {error && (
        <div className="bg-red-100 text-red-700 p-3 rounded-lg mb-4">
          {error}
        </div>
      )}

      {!error && reminders.length === 0 ? (
        <div className="bg-white p-8 rounded-lg shadow text-center">
          <p className="text-gray-600 mb-4">
            You have not created any reminders yet.
          </p>

          <Link
            to="/owner/reminders/new"
            className="text-blue-600 font-semibold hover:underline"
          >
            Create your first reminder
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {reminders.map((reminder) => (
            <div
              key={reminder._id}
              className="bg-white rounded-lg shadow p-5"
            >
              <div className="flex justify-between items-start gap-3">
                <div>
                  <h2 className="text-lg font-semibold text-gray-800">
                    {reminder.title}
                  </h2>

                  <p className="text-sm text-gray-500 mt-1">
                    Pet: {reminder.pet?.name || "Unknown"}
                  </p>

                  <p className="text-sm text-gray-500">
                    Category: {reminder.category}
                  </p>
                </div>

                <span
                  className={`text-xs font-semibold px-3 py-1 rounded-full ${getStatusClass(reminder.status)}`}
                >
                  {reminder.status}
                </span>
              </div>

              <div className="border-t my-4 pt-4">
                <p className="text-sm text-gray-600">
                  <span className="font-medium">Due Date:</span>{" "}
                  {formatDate(reminder.dueDate)}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <Link
                  to={`/owner/reminders/${reminder._id}`}
                  className="rounded bg-blue-600 px-3 py-2 text-sm text-white hover:bg-blue-700"
                >
                  View Details
                </Link>

                {!reminder.isCompleted && (
                  <button
                    onClick={() => handleComplete(reminder._id)}
                    className="rounded bg-green-700 px-3 py-2 text-sm text-white hover:bg-green-800"
                  >
                    Complete
                  </button>
                )}

                <button
                  onClick={() => handleDelete(reminder._id)}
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

export default ReminderList;
