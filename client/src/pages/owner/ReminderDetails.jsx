
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../../services/api";

function ReminderDetails() {
  const { id } = useParams();

  const [reminder, setReminder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchReminder = async () => {
      try {
        const response = await api.get(`/reminders/${id}`);
        setReminder(response.data.reminder);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load reminder."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchReminder();
  }, [id]);

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  if (loading) {
    return null;
  }

  if (error || !reminder) {
    return (
      <div className="p-6">
        <p className="mb-4 text-red-600">
          {error || "Reminder not found."}
        </p>

        <Link
          to="/owner/reminders"
          className="text-blue-600 hover:underline"
        >
          Back to Reminders
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="mb-6 flex justify-between items-center">
        <h1 className="text-2xl font-bold">Reminder Details</h1>

        <Link
          to="/owner/reminders"
          className="text-blue-600 hover:underline"
        >
          Back
        </Link>
      </div>

      <div className="space-y-4 rounded-lg border bg-white p-6 shadow-sm">
        <div>
          <p className="text-sm text-gray-500">Reminder Title</p>
          <h2 className="text-xl font-semibold">{reminder.title}</h2>
        </div>

        <div>
          <p className="text-sm text-gray-500">Pet</p>
          <p>{reminder.pet?.name || "Unknown pet"}</p>
        </div>

        <div>
          <p className="text-sm text-gray-500">Category</p>
          <p>{reminder.category}</p>
        </div>

        <div>
          <p className="text-sm text-gray-500">Due Date</p>
          <p>{formatDate(reminder.dueDate)}</p>
        </div>

        <div>
          <p className="text-sm text-gray-500">Description</p>
          <p>{reminder.description || "No description provided."}</p>
        </div>

        <div>
          <p className="text-sm text-gray-500">Status</p>

          <span
            className={`inline-block rounded px-3 py-1 text-sm ${
              reminder.isCompleted
                ? "bg-green-100 text-green-700"
                : "bg-yellow-100 text-yellow-700"
            }`}
          >
            {reminder.isCompleted ? "Completed" : "Pending"}
          </span>
        </div>

        {reminder.completedAt && (
          <div>
            <p className="text-sm text-gray-500">Completed At</p>
            <p>{formatDate(reminder.completedAt)}</p>
          </div>
        )}

        <div className="flex gap-3 pt-4">
          {!reminder.isCompleted && (
            <Link
              to={`/owner/reminders/${id}/edit`}
              className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
            >
              Edit Reminder
            </Link>
          )}

          <Link
            to="/owner/reminders"
            className="rounded border px-4 py-2"
          >
            Back to List
          </Link>
        </div>
      </div>
    </div>
  );
}

export default ReminderDetails;
