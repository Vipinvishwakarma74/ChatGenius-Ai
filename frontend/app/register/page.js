
"use client";

import { useState } from "react";

export default function Register() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");
    const [success, setSuccess] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleRegister = async (e) => {
        e.preventDefault();

        if (loading) return;

        setLoading(true);
        setMessage("");
        setSuccess(false);

        try {
            // STEP 1: Register User
            const response = await fetch(
                "http://localhost:5000/api/users/register",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({ name, email, password })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                setMessage(data.message || "Registration failed!");
                return;
            }

            // STEP 2: Automatically Login
            const loginResponse = await fetch(
                "http://localhost:5000/api/users/login",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({ email, password })
                }
            );

            const loginData = await loginResponse.json();

            if (!loginResponse.ok) {
                setMessage("Registration successful, but automatic login failed. Please login manually.");
                return;
            }

            // STEP 3: Save Token and User
            localStorage.setItem("token", loginData.token);
            localStorage.setItem("user", JSON.stringify(loginData.user));

            // STEP 4: Show Success Alert
            setSuccess(true);
            setMessage("Registration Successful! 🎉");

            // STEP 5: Open Dashboard
            setTimeout(() => {
                window.location.href = "/dashboard";
            }, 1500);

        } catch (error) {
            setMessage("Server connection failed!");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{
            minHeight: "100vh",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            background: "#101827",
            color: "white",
            fontFamily: "Arial"
        }}>
            <div style={{
                width: "350px",
                padding: "35px",
                background: "#1e293b",
                borderRadius: "15px"
            }}>
                <h1 style={{ textAlign: "center" }}>
                    Create Account
                </h1>

                <p style={{ textAlign: "center", color: "#94a3b8" }}>
                    Join ChatGenius AI
                </p>

                <form onSubmit={handleRegister}>
                    <label>Full Name</label>

                    <input
                        type="text"
                        placeholder="Enter your name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                        style={inputStyle}
                    />

                    <label>Email Address</label>

                    <input
                        type="email"
                        placeholder="Enter your email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        style={inputStyle}
                    />

                    <label>Password</label>

                    <input
                        type="password"
                        placeholder="Enter password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        minLength={6}
                        style={inputStyle}
                    />

                    <button
                        type="submit"
                        disabled={loading}
                        style={{
                            ...buttonStyle,
                            opacity: loading ? 0.7 : 1
                        }}
                    >
                        {loading ? "Creating Account..." : "Sign Up"}
                    </button>
                </form>

                <p style={{ textAlign: "center" }}>
                    Already have an account?{" "}
                    <a href="/" style={{ color: "#818cf8" }}>Login</a>
                </p>

                {message && (
                    <div
                        role="alert"
                        style={{
                            position: "fixed",
                            top: "20px",
                            left: "50%",
                            transform: "translateX(-50%)",
                            zIndex: 9999,
                            padding: "14px 28px",
                            borderRadius: "10px",
                            background: success ? "#16a34a" : "#dc2626",
                            color: "white",
                            fontWeight: "bold",
                            fontSize: "16px",
                            boxShadow: "0 5px 20px rgba(0,0,0,0.3)",
                            maxWidth: "90%",
                            textAlign: "center"
                        }}
                    >
                        {message}
                    </div>
                )}
            </div>
        </div>
    );
}

const inputStyle = {
    width: "100%",
    padding: "12px",
    marginTop: "8px",
    marginBottom: "20px",
    boxSizing: "border-box",
    borderRadius: "7px",
    border: "1px solid #475569",
    background: "#334155",
    color: "white"
};

const buttonStyle = {
    width: "100%",
    padding: "13px",
    background: "#6366f1",
    color: "white",
    border: "none",
    borderRadius: "7px",
    cursor: "pointer",
    fontSize: "16px"
};
