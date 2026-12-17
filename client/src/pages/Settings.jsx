
import { useState } from "react";
import {
  User,
  Lock,
  Save,
  Shield,
  CheckCircle,
} from "lucide-react";
import API from "../services/api";

function Settings({ user, onUserUpdate }) {
  const [profile, setProfile] = useState({
    name: user?.name || "",
  });

  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [profileMessage, setProfileMessage] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const updateProfile = async (e) => {
    e.preventDefault();
    setError("");
    setProfileMessage("");

    try {
      setLoading(true);

      const response = await API.put("/users/profile", profile);
      const updatedUser = response.data.user || response.data;

      localStorage.setItem(
        "cyberwatch_user",
        JSON.stringify(updatedUser)
      );

      onUserUpdate?.(updatedUser);
      setProfileMessage("Profile updated successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update profile."
      );
    } finally {
      setLoading(false);
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    setError("");
    setPasswordMessage("");

    if (passwords.newPassword !== passwords.confirmPassword) {
      setError("New passwords do not match.");
      return;
    }

    if (passwords.newPassword.length < 8) {
      setError("New password must contain at least 8 characters.");
      return;
    }

    try {
      setLoading(true);

      await API.put("/users/change-password", {
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });

      setPasswords({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      setPasswordMessage("Password changed successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to change password."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard-page">
      <div className="page-heading">
        <div>
          <div className="eyebrow">SYSTEM / CONFIGURATION</div>
          <h1>Settings</h1>
          <p>Manage your account and security preferences.</p>
        </div>
      </div>

      {error && <div className="error-banner">{error}</div>}

      <section className="panel settings-panel">
        <div className="panel-heading">
          <div>
            <h2><User size={19} /> Profile Information</h2>
            <p>Update your personal account information.</p>
          </div>
        </div>

        {profileMessage && (
          <div className="success-message">
            <CheckCircle size={16} />
            {profileMessage}
          </div>
        )}

        <form onSubmit={updateProfile} className="settings-form">
          <label>Full Name</label>
          <input
            type="text"
            value={profile.name}
            onChange={(e) =>
              setProfile({ ...profile, name: e.target.value })
            }
            placeholder="Enter your full name"
            required
          />

          <label>Email Address</label>
          <input
            type="email"
            value={user?.email || ""}
            disabled
          />

          <label>Account Role</label>
          <input
            type="text"
            value={user?.role || "Analyst"}
            disabled
          />

          <button
            className="primary-button"
            type="submit"
            disabled={loading}
          >
            <Save size={16} />
            Save Profile
          </button>
        </form>
      </section>

      <section className="panel settings-panel">
        <div className="panel-heading">
          <div>
            <h2><Lock size={19} /> Change Password</h2>
            <p>Keep your CyberWatch account secure.</p>
          </div>
        </div>

        {passwordMessage && (
          <div className="success-message">
            <CheckCircle size={16} />
            {passwordMessage}
          </div>
        )}

        <form onSubmit={changePassword} className="settings-form">
          <label>Current Password</label>
          <input
            type="password"
            value={passwords.currentPassword}
            onChange={(e) =>
              setPasswords({
                ...passwords,
                currentPassword: e.target.value,
              })
            }
            autoComplete="current-password"
            required
          />

          <label>New Password</label>
          <input
            type="password"
            value={passwords.newPassword}
            onChange={(e) =>
              setPasswords({
                ...passwords,
                newPassword: e.target.value,
              })
            }
            autoComplete="new-password"
            minLength={8}
            required
          />

          <label>Confirm New Password</label>
          <input
            type="password"
            value={passwords.confirmPassword}
            onChange={(e) =>
              setPasswords({
                ...passwords,
                confirmPassword: e.target.value,
              })
            }
            autoComplete="new-password"
            minLength={8}
            required
          />

          <button
            className="primary-button"
            type="submit"
            disabled={loading}
          >
            <Shield size={16} />
            Change Password
          </button>
        </form>
      </section>
    </div>
  );
}

export default Settings;
