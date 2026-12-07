
"use client";

import { useEffect, useState } from "react";

export default function Profile() {
    const [user, setUser] = useState({
        name: "",
        email: ""
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const token = localStorage.getItem("token");

                const response = await fetch(
                    "http://localhost:5000/api/users/profile",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message);
                }

                setUser({
                    name: data.user.name || "",
                    email: data.user.email || ""
                });

            } catch (error) {
                alert(error.message);
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, []);

    const handleUpdateProfile = async (e) => {
        e.preventDefault();

        if (!user.name.trim() || !user.email.trim()) {
            alert("Name and Email are required");
            return;
        }

        try {
            setSaving(true);

            const response = await fetch(
                "http://localhost:5000/api/users/profile",
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${localStorage.getItem("token")}`
                    },
                    body: JSON.stringify({
                        name: user.name,
                        email: user.email
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            const updatedUser = data.user;

            setUser({
                name: updatedUser.name,
                email: updatedUser.email
            });

            localStorage.setItem("user", JSON.stringify({
                id: updatedUser._id,
                name: updatedUser.name,
                email: updatedUser.email
            }));

            alert("Profile updated successfully!");

        } catch (error) {
            alert(error.message);
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <h2 style={{ padding: "30px" }}>Loading Profile...</h2>;
    }

    return (
        <div style={{
            minHeight: "100vh",
            background: "#101827",
            color: "white",
            padding: "40px",
            fontFamily: "Arial"
        }}>

            <h1>👤 My Profile</h1>

            <form
                onSubmit={handleUpdateProfile}
                style={{
                    background: "#1e293b",
                    padding: "30px",
                    borderRadius: "12px",
                    maxWidth: "450px",
                    marginTop: "30px"
                }}
            >

                <h2>Edit Profile</h2>

                <label>Name</label>

                <input
                    type="text"
                    value={user.name}
                    onChange={(e) =>
                        setUser({ ...user, name: e.target.value })
                    }
                    style={inputStyle}
                />

                <label>Email</label>

                <input
                    type="email"
                    value={user.email}
                    onChange={(e) =>
                        setUser({ ...user, email: e.target.value })
                    }
                    style={inputStyle}
                />

                <button
                    type="submit"
                    disabled={saving}
                    style={{
                        ...buttonStyle,
                        opacity: saving ? 0.6 : 1
                    }}
                >
                    {saving ? "Saving..." : "💾 Update Profile"}
                </button>

                <button
                    type="button"
                    onClick={() => window.location.href = "/change-password"}
                    style={{
                        ...buttonStyle,
                        background: "#16a34a"
                    }}
                >
                    🔐 Change Password
                </button>

                <button
                    type="button"
                    onClick={() => window.location.href = "/dashboard"}
                    style={{
                        ...buttonStyle,
                        background: "#475569"
                    }}
                >
                    Back to Dashboard
                </button>

            </form>
        </div>
    );
}

const inputStyle = {
    width: "100%",
    padding: "12px",
    marginTop: "8px",
    marginBottom: "20px",
    borderRadius: "8px",
    border: "1px solid #475569",
    background: "#334155",
    color: "white",
    boxSizing: "border-box"
};

const buttonStyle = {
    width: "100%",
    padding: "12px",
    marginTop: "15px",
    background: "#6366f1",
    color: "white",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer"
};
