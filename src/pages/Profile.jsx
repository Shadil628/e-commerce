
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import { getUsers, updateUserProfile } from "../services/userService";
import { setUser } from "../redux/slices/authSlice";

import "./css/Profile.css";

function Profile() {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
  });

  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || "",
        email: user.email || "",
        phone: user.phone || "",
        address: user.address || "",
      });
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setMessage("");
    setError("");
  };

  // Cancel editing and restore original details
  const handleCancel = () => {
    setForm({
      name: user.name || "",
      email: user.email || "",
      phone: user.phone || "",
      address: user.address || "",
    });

    setEditing(false);
    setMessage("");
    setError("");
  };

  // Save profile
  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setMessage("");
    setError("");

    try {
      const users = await getUsers();

      const emailExists = users.some(
        (existingUser) =>
          existingUser.id !== user.id &&
          (existingUser.email || "").toLowerCase() ===
            form.email.trim().toLowerCase()
      );

      if (emailExists) {
        setError("This email is already registered.");
        return;
      }

      const updatedUser = await updateUserProfile(user.id, {
        ...form,
        name: form.name.trim(),
        email: form.email.trim(),
      });

      dispatch(setUser(updatedUser));

      setEditing(false);
      setMessage("Profile updated successfully!");
    } catch (err) {
      setError("Unable to update profile. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <p className="profile-loading">
        Please log in to view your profile.
      </p>
    );
  }

  return (
    <div className="profile-page">
      <div className="profile-card">

        <div className="profile-heading">
          <div className="profile-avatar">
            {form.name
              ? form.name.charAt(0).toUpperCase()
              : "U"}
          </div>

          <h2>My Profile</h2>
          <p>Manage your personal information</p>
        </div>

        <form onSubmit={handleSubmit} className="profile-form">

          <div className="profile-field">
            <label>Username</label>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              readOnly={!editing}
              required
            />
          </div>

          <div className="profile-field">
            <label>Email Address</label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              readOnly={!editing}
              required
            />
          </div>

          <div className="profile-field">
            <label>Phone Number</label>
            <input
              type="tel"
              name="phone"
              value={form.phone}
              onChange={handleChange}
              readOnly={!editing}
            />
          </div>

          <div className="profile-field">
            <label>Address</label>
            <textarea
              name="address"
              value={form.address}
              onChange={handleChange}
              readOnly={!editing}
              rows="4"
            />
          </div>

          {message && (
            <p className="profile-success">{message}</p>
          )}

          {error && (
            <p className="profile-error">{error}</p>
          )}

          {!editing ? (
            <button
              type="button"
              className="profile-save-btn"
              onClick={() => {
                setMessage("");
                setError("");
                setEditing(true);
              }}
            >
              Edit Profile
            </button>
          ) : (
            <div className="profile-actions">
              <button
                type="submit"
                className="profile-save-btn"
                disabled={loading}
              >
                {loading ? "Saving..." : "Save Changes"}
              </button>

              <button
                type="button"
                className="profile-cancel-btn"
                onClick={handleCancel}
                disabled={loading}
              >
                Cancel
              </button>
            </div>
          )}

        </form>
      </div>
    </div>
  );
}

export default Profile;
