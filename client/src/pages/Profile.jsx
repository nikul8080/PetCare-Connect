
import { useEffect, useState } from "react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

function Profile() {
  const [profile, setProfile] = useState(null);

  const { refreshUser } = useAuth();

  const [name, setName] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  const [profileMessage, setProfileMessage] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [profileError, setProfileError] = useState("");
  const [passwordError, setPasswordError] = useState("");

  // Load profile
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await api.get("/auth/me");

        const user = response.data.user;

        setProfile(user);
        setName(user.name);
      } catch (error) {
        setProfileError(
          error.response?.data?.message || "Unable to load profile."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  // Update profile
  const handleProfileUpdate = async (e) => {
    e.preventDefault();

    setProfileMessage("");
    setProfileError("");

    if (name.trim().length < 2 || name.trim().length > 50) {
      setProfileError("Name must be between 2 and 50 characters.");
      return;
    }

    try {
      setSavingProfile(true);

      const response = await api.put("/auth/profile", {
        name: name.trim(),
      });

      setProfile(response.data.user);
      setName(response.data.user.name);
      
      // Update global authentication state
      await refreshUser();
      
      setProfileMessage("Profile updated successfully!");
    } catch (error) {
      setProfileError(
        error.response?.data?.message || "Unable to update profile."
      );
    } finally {
      setSavingProfile(false);
    }
  };

  // Change password
  const handlePasswordChange = async (e) => {
    e.preventDefault();

    setPasswordMessage("");
    setPasswordError("");

    if (newPassword.length < 8) {
      setPasswordError("New password must contain at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("New password and confirm password do not match.");
      return;
    }

    try {
      setChangingPassword(true);

      const response = await api.patch("/auth/change-password", {
        currentPassword,
        newPassword,
      });

      setPasswordMessage(
        response.data.message || "Password changed successfully!"
      );

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error) {
      setPasswordError(
        error.response?.data?.message || "Unable to change password."
      );
    } finally {
      setChangingPassword(false);
    }
  };

  if (loading) {
    return null;
  }

  if (!profile) {
    return (
      <div className="p-8 text-center text-red-600">
        {profileError || "Profile could not be loaded."}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-8">
      <div className="mx-auto max-w-3xl">

        <h1 className="mb-2 text-3xl font-bold text-gray-800">
          My Profile
        </h1>

        <p className="mb-8 text-gray-600">
          Manage your account information and password.
        </p>

        {/* Profile Information */}
        <div className="mb-8 rounded-xl bg-white p-6 shadow">

          <h2 className="mb-6 text-xl font-semibold text-gray-800">
            Profile Information
          </h2>

          <div className="mb-6 space-y-2 text-gray-700">
            <p>
              <strong>Email:</strong> {profile.email}
            </p>
          </div>

          <form onSubmit={handleProfileUpdate}>

            <label className="mb-2 block font-medium text-gray-700">
              Full Name
            </label>

            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              minLength={2}
              maxLength={50}
              required
              className="mb-4 w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
            />

            {profileError && (
              <p className="mb-3 text-sm text-red-600">
                {profileError}
              </p>
            )}

            {profileMessage && (
              <p className="mb-3 text-sm text-green-600">
                {profileMessage}
              </p>
            )}

            <button
              type="submit"
              disabled={savingProfile}
              className="rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {savingProfile ? "Saving..." : "Update Profile"}
            </button>

          </form>
        </div>

        {/* Change Password */}
        <div className="rounded-xl bg-white p-6 shadow">

          <h2 className="mb-6 text-xl font-semibold text-gray-800">
            Change Password
          </h2>

          <form onSubmit={handlePasswordChange}>

            <div className="mb-4">
              <label className="mb-2 block font-medium text-gray-700">
                Current Password
              </label>

              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
                autoComplete="current-password"
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>

            <div className="mb-4">
              <label className="mb-2 block font-medium text-gray-700">
                New Password
              </label>

              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                minLength={8}
                required
                autoComplete="new-password"
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>

            <div className="mb-4">
              <label className="mb-2 block font-medium text-gray-700">
                Confirm New Password
              </label>

              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                minLength={8}
                required
                autoComplete="new-password"
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>

            {passwordError && (
              <p className="mb-3 text-sm text-red-600">
                {passwordError}
              </p>
            )}

            {passwordMessage && (
              <p className="mb-3 text-sm text-green-600">
                {passwordMessage}
              </p>
            )}

            <button
              type="submit"
              disabled={changingPassword}
              className="rounded-lg bg-green-600 px-6 py-3 font-medium text-white hover:bg-green-700 disabled:opacity-50"
            >
              {changingPassword ? "Changing..." : "Change Password"}
            </button>

          </form>
        </div>

      </div>
    </div>
  );
}

export default Profile;
