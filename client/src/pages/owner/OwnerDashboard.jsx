
import { useEffect, useState } from "react";
import api from "../../services/api";

function OwnerDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/dashboard/owner");

      const data =
        response.data.data ||
        response.data.dashboard ||
        response.data;

      setDashboard(data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load dashboard."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  if (loading) {
    return null;
  }

  if (error) {
    return (
      <div className="p-8 text-center">
        <p className="text-red-600">{error}</p>

        <button
          onClick={fetchDashboard}
          className="mt-4 rounded-lg bg-blue-600 px-5 py-2 text-white"
        >
          Retry
        </button>
      </div>
    );
  }

  const stats = [
    {
      title: "Total Pets",
      value: dashboard?.pets?.total ?? 0,
      icon: "🐾",
    },
    {
      title: "Total Vaccinations",
      value: dashboard?.vaccinations?.total ?? 0,
      icon: "💉",
    },
    {
      title: "Total Reminders",
      value: dashboard?.reminders?.total ?? 0,
      icon: "📅",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-100">
      <main className="mx-auto max-w-7xl p-6">

        {/* Heading */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              Your Dashboard
            </h1>

            <p className="mt-1 text-gray-500">
              Overview of your pet care activities.
            </p>
          </div>

          <button
            onClick={fetchDashboard}
            className="rounded-lg bg-teal-600 px-4 py-2 text-white hover:bg-teal-700"
          >
            Refresh Statistics
          </button>
        </div>

        {/* Main Statistics */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

          {stats.map((stat) => (
            <div
              key={stat.title}
              className="rounded-xl bg-white p-6 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">
                    {stat.title}
                  </p>

                  <p className="mt-3 text-4xl font-bold text-gray-800">
                    {stat.value}
                  </p>
                </div>

                <span className="text-4xl">
                  {stat.icon}
                </span>
              </div>
            </div>
          ))}

        </div>

        {/* Vaccination and Reminder Overview */}
        <div className="mt-8 grid gap-6 md:grid-cols-2">

          {/* Vaccination */}
          <div className="rounded-xl bg-white p-6 shadow-sm">
            <h2 className="mb-5 text-lg font-bold text-gray-800">
              Vaccination Overview
            </h2>

            <p className="mb-3 text-gray-600">
              Overdue Vaccinations:
              <strong className="ml-2 text-red-600">
                {dashboard?.vaccinations?.overdue ?? 0}
              </strong>
            </p>

            <p className="mb-3 text-gray-600">
              Upcoming Vaccinations:
              <strong className="ml-2 text-blue-600">
                {dashboard?.vaccinations?.upcoming ?? 0}
              </strong>
            </p>

            <p className="text-gray-600">
              Scheduled Vaccinations:
              <strong className="ml-2 text-green-600">
                {dashboard?.vaccinations?.scheduled ?? 0}
              </strong>
            </p>
          </div>

          {/* Reminders */}
          <div className="rounded-xl bg-white p-6 shadow-sm">
            <h2 className="mb-5 text-lg font-bold text-gray-800">
              Reminder Overview
            </h2>

            <p className="mb-3 text-gray-600">
              Completed Reminders:
              <strong className="ml-2 text-green-600">
                {dashboard?.reminders?.completed ?? 0}
              </strong>
            </p>

            <p className="mb-3 text-gray-600">
              Overdue Reminders:
              <strong className="ml-2 text-red-600">
                {dashboard?.reminders?.overdue ?? 0}
              </strong>
            </p>

            <p className="text-gray-600">
              Pending Reminders:
              <strong className="ml-2 text-blue-600">
                {dashboard?.reminders?.pending ?? 0}
              </strong>
            </p>
          </div>

        </div>

      </main>
    </div>
  );
}

export default OwnerDashboard;
