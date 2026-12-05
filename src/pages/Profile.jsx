import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import {
    getUsers,
    updateUserProfile,
    saveUserAddress,
    updateUserAddress,
    deleteUserAddress,
    setDefaultUserAddress,
} from "../services/userService";

import { setUser } from "../redux/slices/authSlice";
import "./css/Profile.css";

const emptyAddress = {
    type: "Home",
    fullName: "",
    phone: "",
    email: "",
    house: "",
    street: "",
    landmark: "",
    city: "",
    state: "",
    pincode: "",
};

function Profile() {
    const dispatch = useDispatch();
    const user = useSelector((state) => state.auth.user);

    const [form, setForm] = useState({
        name: "",
        email: "",
        phone: "",
    });

    const [editing, setEditing] = useState(false);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    // Address states
    const [addressForm, setAddressForm] = useState(emptyAddress);
    const [showAddressForm, setShowAddressForm] = useState(false);
    const [editingAddressId, setEditingAddressId] = useState(null);
    const [addressLoading, setAddressLoading] = useState(false);
    const [addressMessage, setAddressMessage] = useState("");
    const [addressError, setAddressError] = useState("");

    // Support both new addresses array and old address object
    const addresses = Array.isArray(user?.addresses)
        ? user.addresses
        : user?.address && typeof user.address === "object"
            ? [{
                ...user.address,
                id: "legacy-address",
                type: "Home",
                isDefault: true,
            }]
            : [];

    useEffect(() => {
        if (user) {
            setForm({
                name: user.name || "",
                email: user.email || "",
                phone: user.phone || "",
            });
        }
    }, [user]);

    // Profile form
    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));

        setMessage("");
        setError("");
    };

    const handleCancel = () => {
        setForm({
            name: user.name || "",
            email: user.email || "",
            phone: user.phone || "",
        });

        setEditing(false);
        setMessage("");
        setError("");
    };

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
                name: form.name.trim(),
                email: form.email.trim(),
                phone: form.phone.trim(),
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

    // Open form for adding an address
    const handleAddAddress = () => {
        setAddressForm({
            ...emptyAddress,
            fullName: user?.name || "",
            phone: user?.phone || "",
            email: user?.email || "",
        });

        setEditingAddressId(null);
        setShowAddressForm(true);
        setAddressError("");
        setAddressMessage("");
    };

    // Open form for editing an address
    const handleEditAddress = (address) => {
        setAddressForm({
            ...emptyAddress,
            ...address,
        });

        setEditingAddressId(address.id);
        setShowAddressForm(true);
        setAddressError("");
        setAddressMessage("");
    };

    const handleAddressChange = (e) => {
        const { name, value } = e.target;

        setAddressForm((prev) => ({
            ...prev,
            [name]: value,
        }));

        setAddressError("");
    };

    // Save new or updated address
    const handleSaveAddress = async (e) => {
        e.preventDefault();

        setAddressLoading(true);
        setAddressError("");
        setAddressMessage("");

        try {
            let updatedUser;

            if (editingAddressId) {
                updatedUser = await updateUserAddress(
                    user.id,
                    editingAddressId,
                    addressForm
                );
            } else {
                updatedUser = await saveUserAddress(
                    user.id,
                    addressForm
                );
            }

            dispatch(setUser(updatedUser));

            setShowAddressForm(false);
            setEditingAddressId(null);
            setAddressForm(emptyAddress);
            setAddressMessage(
                editingAddressId
                    ? "Address updated successfully!"
                    : "New address added successfully!"
            );
        } catch (err) {
            setAddressError("Unable to save address. Please try again.");
        } finally {
            setAddressLoading(false);
        }
    };

    // Delete address
    const handleDeleteAddress = async (addressId) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this address?"
        );

        if (!confirmed) return;

        setAddressLoading(true);
        setAddressError("");
        setAddressMessage("");

        try {
            const updatedUser = await deleteUserAddress(
                user.id,
                addressId
            );

            dispatch(setUser(updatedUser));
            setAddressMessage("Address deleted successfully!");
        } catch (err) {
            setAddressError("Unable to delete address. Please try again.");
        } finally {
            setAddressLoading(false);
        }
    };

    // Set default address
    const handleSetDefault = async (addressId) => {
        setAddressLoading(true);
        setAddressError("");
        setAddressMessage("");

        try {
            const updatedUser = await setDefaultUserAddress(
                user.id,
                addressId
            );

            dispatch(setUser(updatedUser));
            setAddressMessage("Default address updated!");
        } catch (err) {
            setAddressError("Unable to update default address.");
        } finally {
            setAddressLoading(false);
        }
    };

    const handleCancelAddress = () => {
        setShowAddressForm(false);
        setEditingAddressId(null);
        setAddressForm(emptyAddress);
        setAddressError("");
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
            <div className="profile-dashboard">

                {/* Welcome Banner */}
                <div className="profile-welcome">
                    <h2>Welcome, {form.name || "User"}!</h2>
                    <p>Manage your personal account information</p>
                </div>

                {/* Profile Header */}
                <div className="profile-user-header">
                    <div className="profile-user-info">
                        <div className="profile-avatar">
                            {form.name
                                ? form.name.charAt(0).toUpperCase()
                                : "U"}
                        </div>

                        <div className="profile-user-details">
                            <h3>{form.name || "Your Name"}</h3>
                            <p>{form.email}</p>
                        </div>
                    </div>

                    {!editing && (
                        <button
                            type="button"
                            className="profile-edit-btn"
                            onClick={() => {
                                setMessage("");
                                setError("");
                                setEditing(true);
                            }}
                        >
                            Edit Profile
                        </button>
                    )}
                </div>

                {/* Profile Form */}
                <form onSubmit={handleSubmit} className="profile-form">
                    <h3 className="profile-section-title">
                        Personal Information
                    </h3>

                    <div className="profile-main-grid">
                        <div className="profile-field">
                            <label>Full Name</label>
                            <input
                                type="text"
                                name="name"
                                value={form.name}
                                onChange={handleChange}
                                readOnly={!editing}
                                placeholder="Enter your full name"
                                required
                            />
                        </div>
                    </div>

                    <div className="profile-contact-grid">
                        <div className="profile-contact-card">
                            <div className="contact-card-heading">
                                <span className="contact-icon">✉</span>
                                <div>
                                    <h4>My Email Address</h4>
                                    <p>Registered email address</p>
                                </div>
                            </div>

                            <input
                                type="email"
                                name="email"
                                value={form.email}
                                onChange={handleChange}
                                readOnly={!editing}
                                placeholder="Enter email address"
                                required
                            />
                        </div>

                        <div className="profile-contact-card">
                            <div className="contact-card-heading">
                                <span className="contact-icon">☎</span>
                                <div>
                                    <h4>My Phone Number</h4>
                                    <p>Registered mobile number</p>
                                </div>
                            </div>

                            <input
                                type="tel"
                                name="phone"
                                value={form.phone}
                                onChange={handleChange}
                                readOnly={!editing}
                                placeholder="Enter phone number"
                            />
                        </div>
                    </div>

                    {message && (
                        <p className="profile-success">{message}</p>
                    )}

                    {error && (
                        <p className="profile-error">{error}</p>
                    )}

                    {editing && (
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

                {/* Saved Addresses */}
                <div className="saved-addresses-section">
                    <div className="saved-addresses-heading">
                        <div>
                            <h3>My Saved Addresses</h3>
                            <p>
                                Manage your delivery addresses
                            </p>
                        </div>

                        {!showAddressForm && (
                            <button
                                type="button"
                                className="add-address-btn"
                                onClick={handleAddAddress}
                            >
                                + Add New Address
                            </button>
                        )}
                    </div>

                    {addressMessage && (
                        <p className="profile-success">
                            {addressMessage}
                        </p>
                    )}

                    {addressError && (
                        <p className="profile-error">
                            {addressError}
                        </p>
                    )}

                    {/* Address Form */}
                    {showAddressForm && (
                        <form
                            className="address-form"
                            onSubmit={handleSaveAddress}
                        >
                            <h4>
                                {editingAddressId
                                    ? "Edit Address"
                                    : "Add New Address"}
                            </h4>

                            <div className="address-form-grid">
                                <div className="profile-field">
                                    <label>Address Type</label>
                                    <select
                                        name="type"
                                        value={addressForm.type}
                                        onChange={handleAddressChange}
                                    >
                                        <option value="Home">Home</option>
                                        <option value="Office">Office</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>

                                <div className="profile-field">
                                    <label>Full Name</label>
                                    <input
                                        name="fullName"
                                        value={addressForm.fullName}
                                        onChange={handleAddressChange}
                                        placeholder="Enter full name"
                                        required
                                    />
                                </div>

                                <div className="profile-field">
                                    <label>Phone Number</label>
                                    <input
                                        type="tel"
                                        name="phone"
                                        value={addressForm.phone}
                                        onChange={handleAddressChange}
                                        placeholder="10-digit phone number"
                                        pattern="[6-9][0-9]{9}"
                                        title="Enter a valid 10-digit Indian mobile number"
                                        required
                                    />
                                </div>

                                <div className="profile-field">
                                    <label>Email Address</label>
                                    <input
                                        type="email"
                                        name="email"
                                        value={addressForm.email}
                                        onChange={handleAddressChange}
                                        placeholder="Enter email address"
                                        required
                                    />
                                </div>

                                <div className="profile-field">
                                    <label>House / Building</label>
                                    <input
                                        name="house"
                                        value={addressForm.house}
                                        onChange={handleAddressChange}
                                        placeholder="House or building name"
                                        required
                                    />
                                </div>

                                <div className="profile-field">
                                    <label>Street / Area</label>
                                    <input
                                        name="street"
                                        value={addressForm.street}
                                        onChange={handleAddressChange}
                                        placeholder="Street or area"
                                        required
                                    />
                                </div>

                                <div className="profile-field">
                                    <label>Landmark (Optional)</label>
                                    <input
                                        name="landmark"
                                        value={addressForm.landmark}
                                        onChange={handleAddressChange}
                                        placeholder="Nearby landmark"
                                    />
                                </div>

                                <div className="profile-field">
                                    <label>City</label>
                                    <input
                                        name="city"
                                        value={addressForm.city}
                                        onChange={handleAddressChange}
                                        placeholder="Enter city"
                                        required
                                    />
                                </div>

                                <div className="profile-field">
                                    <label>State</label>
                                    <input
                                        name="state"
                                        value={addressForm.state}
                                        onChange={handleAddressChange}
                                        placeholder="Enter state"
                                        required
                                    />
                                </div>

                                <div className="profile-field">
                                    <label>PIN Code</label>
                                    <input
                                        name="pincode"
                                        value={addressForm.pincode}
                                        onChange={handleAddressChange}
                                        placeholder="6-digit PIN code"
                                        pattern="[0-9]{6}"
                                        title="Enter a valid 6-digit PIN code"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="address-form-actions">
                                <button
                                    type="submit"
                                    className="profile-save-btn"
                                    disabled={addressLoading}
                                >
                                    {addressLoading
                                        ? "Saving..."
                                        : editingAddressId
                                            ? "Update Address"
                                            : "Save Address"}
                                </button>

                                <button
                                    type="button"
                                    className="profile-cancel-btn"
                                    onClick={handleCancelAddress}
                                    disabled={addressLoading}
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    )}

                    {/* Address Cards */}
                    {addresses.length === 0 && !showAddressForm && (
                        <div className="no-addresses">
                            <span>⌖</span>
                            <h4>No saved addresses yet</h4>
                            <p>
                                Add an address to make your checkout easier.
                            </p>
                        </div>
                    )}

                    <div className="saved-addresses-grid">
                        {addresses.map((address, index) => (
                            <div
                                className="saved-address-card"
                                key={address.id || index}
                            >
                                <div className="saved-address-card-top">
                                    <span className="address-type">
                                        {address.type || "Home"}
                                    </span>

                                    {address.isDefault && (
                                        <span className="default-address-badge">
                                            Default
                                        </span>
                                    )}
                                </div>

                                <h4>{address.fullName}</h4>
                                <p className="address-phone">
                                    {address.phone}
                                </p>

                                <div className="address-details">
                                    <p>{address.house}</p>
                                    <p>{address.street}</p>

                                    {address.landmark && (
                                        <p>{address.landmark}</p>
                                    )}

                                    <p>
                                        {address.city}, {address.state} -{" "}
                                        {address.pincode}
                                    </p>
                                </div>

                                <p className="address-email">
                                    {address.email}
                                </p>

                                <div className="address-card-actions">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleEditAddress(address)
                                        }
                                        disabled={addressLoading}
                                    >
                                        Edit
                                    </button>

                                    <button
                                        type="button"
                                        className="delete-address-btn"
                                        onClick={() =>
                                            handleDeleteAddress(address.id)
                                        }
                                        disabled={addressLoading}
                                    >
                                        Delete
                                    </button>

                                    {!address.isDefault && (
                                        <button
                                            type="button"
                                            className="make-default-btn"
                                            onClick={() =>
                                                handleSetDefault(address.id)
                                            }
                                            disabled={addressLoading}
                                        >
                                            Set as Default
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

            </div>
        </div>
    );
}

export default Profile;