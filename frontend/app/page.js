
"use client";

import { useState } from "react";

export default function Home() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();

        if (loading) return;

        setLoading(true);
        setMessage("");
        setSuccess(false);

        try {
            const response = await fetch(
                "http://localhost:5000/api/users/login",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({ email, password })
                }
            );

            const data = await response.json();

            if (response.ok) {
                localStorage.setItem("token", data.token);
                localStorage.setItem("user", JSON.stringify(data.user));

                setSuccess(true);
                setMessage("Login Successful! 🎉");

                setTimeout(() => {
                    window.location.href = "/dashboard";
                }, 1000);

            } else {
                setMessage(data.message || "Login failed!");
            }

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
                    ChatGenius AI
                </h1>

                <p style={{ textAlign: "center", color: "#94a3b8" }}>
                    Welcome Back! Login to continue
                </p>

                <form onSubmit={handleLogin}>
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
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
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
                        {loading ? "Logging in..." : "Login"}
                    </button>
                </form>

                <p style={{ textAlign: "center" }}>
                    Don't have an account? <a href="/register">Sign Up</a>
                </p>

                <p style={{ textAlign: "center" }}>
                    <a href="/forgot-password">Forgot Password?</a>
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
                            whiteSpace: "nowrap"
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
