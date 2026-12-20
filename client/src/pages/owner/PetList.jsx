
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";

function PetList() {
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  // Fetch all pets
  const fetchPets = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/pets");

      setPets(response.data.pets || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load pets."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPets();
  }, []);

  // Delete a pet
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this pet? Its vaccination and reminder records will also be deleted."
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);

      await api.delete(`/pets/${id}`);

      setPets((previousPets) =>
        previousPets.filter((pet) => pet._id !== id)
      );
    } catch (err) {
      alert(
        err.response?.data?.message || "Unable to delete pet."
      );
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) {
    return null;
  }

  if (error) {
    return (
      <div className="p-8 text-center">
        <p className="mb-4 text-red-600">{error}</p>

        <button
          onClick={fetchPets}
          className="rounded bg-blue-600 px-4 py-2 text-white"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">

      {/* Page Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">
            My Pets
          </h1>

          <p className="mt-2 text-gray-600">
            Manage your pets and their information.
          </p>
        </div>

        <Link
          to="/owner/pets/new"
          className="rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
        >
          + Add New Pet
        </Link>
      </div>

      {/* Pet Count */}
      <div className="mb-6 rounded-lg bg-white p-4 shadow-sm">
        <p className="text-gray-600">
          Total Pets:{" "}
          <span className="font-bold text-gray-900">
            {pets.length}
          </span>
        </p>
      </div>

      {/* Empty State */}
      {pets.length === 0 ? (
        <div className="rounded-xl bg-white p-10 text-center shadow-sm">
          <div className="mb-4 text-5xl">🐾</div>

          <h2 className="mb-2 text-xl font-bold text-gray-800">
            No Pets Added Yet
          </h2>

          <p className="mb-6 text-gray-600">
            Add your first pet to start managing its care.
          </p>

          <Link
            to="/owner/pets/new"
            className="rounded-lg bg-blue-600 px-5 py-3 text-white hover:bg-blue-700"
          >
            Add Your First Pet
          </Link>
        </div>
      ) : (

        /* Pet Cards */
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {pets.map((pet) => (
            <div
              key={pet._id}
              className="rounded-xl bg-white p-6 shadow-sm"
            >
              <div className="mb-4 flex items-center gap-3">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-100 text-3xl">
                  🐾
                </div>

                <div>
                  <h2 className="text-xl font-bold text-gray-800">
                    {pet.name}
                  </h2>

                  <p className="text-sm text-gray-500">
                    {pet.species}
                  </p>
                </div>
              </div>

              <div className="space-y-2 text-sm text-gray-600">
                <p>
                  <strong>Breed:</strong>{" "}
                  {pet.breed || "Not specified"}
                </p>

                <p>
                  <strong>Gender:</strong>{" "}
                  {pet.gender || "Unknown"}
                </p>

                <p>
                  <strong>Weight:</strong>{" "}
                  {pet.weight != null
                    ? `${pet.weight} kg`
                    : "Not specified"}
                </p>

                <p>
                  <strong>Date of Birth:</strong>{" "}
                  {pet.dateOfBirth
                    ? new Date(pet.dateOfBirth).toLocaleDateString()
                    : "Not specified"}
                </p>
              </div>

              <div className="mt-6 flex flex-wrap gap-2">
                <Link
                  to={`/owner/pets/${pet._id}`}
                  className="rounded bg-blue-600 px-3 py-2 text-sm text-white hover:bg-blue-700"
                >
                  View Details
                </Link>

                <button
                  onClick={() => handleDelete(pet._id)}
                  disabled={deletingId === pet._id}
                  className="rounded bg-red-600 px-3 py-2 text-sm text-white hover:bg-red-700 disabled:opacity-50"
                >
                  {deletingId === pet._id
                    ? "Deleting..."
                    : "Delete"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default PetList;
