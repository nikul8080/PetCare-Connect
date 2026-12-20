
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../../services/api";

function PetDetails() {
  const { id } = useParams();

  const [pet, setPet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPet = async () => {
      try {
        const response = await api.get(`/pets/${id}`);
        setPet(response.data.pet);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load pet details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchPet();
  }, [id]);

  if (loading) {
    return null;
  }

  if (error) {
    return (
      <div className="p-8 text-center">
        <p className="mb-4 text-red-600">{error}</p>

        <Link
          to="/owner/pets"
          className="text-blue-600 underline"
        >
          Back to My Pets
        </Link>
      </div>
    );
  }

  if (!pet) return null;

  const details = [
    { label: "Pet Name", value: pet.name },
    { label: "Species", value: pet.species },
    { label: "Breed", value: pet.breed || "Not specified" },
    { label: "Gender", value: pet.gender || "Unknown" },
    {
      label: "Date of Birth",
      value: pet.dateOfBirth
        ? new Date(pet.dateOfBirth).toLocaleDateString()
        : "Not specified",
    },
    {
      label: "Weight",
      value: pet.weight != null
        ? `${pet.weight} kg`
        : "Not specified",
    },
    {
      label: "Added On",
      value: pet.createdAt
        ? new Date(pet.createdAt).toLocaleDateString()
        : "Not available",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-6">

      <div className="mx-auto max-w-3xl">

        <Link
          to="/owner/pets"
          className="mb-6 inline-block text-blue-600 hover:underline"
        >
          ← Back to My Pets
        </Link>

        <div className="rounded-xl bg-white p-6 shadow-sm">

          {/* Pet Header */}
          <div className="mb-8 flex items-center gap-4 border-b pb-6">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-blue-100 text-5xl">
              🐾
            </div>

            <div>
              <h1 className="text-3xl font-bold text-gray-800">
                {pet.name}
              </h1>

              <p className="mt-1 text-gray-500">
                {pet.species}
              </p>
            </div>
          </div>

          {/* Pet Information */}
          <h2 className="mb-5 text-xl font-bold text-gray-800">
            Pet Information
          </h2>

          <div className="grid gap-5 sm:grid-cols-2">
            {details.map((item) => (
              <div
                key={item.label}
                className="rounded-lg bg-gray-50 p-4"
              >
                <p className="text-sm text-gray-500">
                  {item.label}
                </p>

                <p className="mt-1 font-semibold text-gray-800">
                  {item.value}
                </p>
              </div>
            ))}
          </div>

          {/* Notes */}
          <div className="mt-6 rounded-lg bg-gray-50 p-4">
            <h3 className="mb-2 font-semibold text-gray-800">
              Additional Notes
            </h3>

            <p className="whitespace-pre-wrap text-gray-600">
              {pet.notes || "No additional notes."}
            </p>
          </div>

          {/* Edit Button */}
          <div className="mt-8">
            <Link
              to={`/owner/pets/${pet._id}/edit`}
              className="inline-block rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
            >
              Edit Pet
            </Link>
          </div>

        </div>
      </div>
    </div>
  );
}

export default PetDetails;
