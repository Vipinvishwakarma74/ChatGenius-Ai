
"use client";

import { useState } from "react";

export default function ForgotPassword() {
    const [email, setEmail] = useState("");
    const [message, setMessage] = useState("");

    const handleForgotPassword = async (e) => {
        e.preventDefault();

        try {
            const response = await fetch(
                "http://localhost:5000/api/users/forgot-password",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({ email })
                }
            );

            const data = await response.json();
            setMessage(data.message);

        } catch (error) {
            setMessage("Server connection failed!");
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
                    Forgot Password?
                </h1>

                <p style={{
                    textAlign: "center",
                    color: "#94a3b8"
                }}>
                    Enter your registered email to reset password.
                </p>

                <form onSubmit={handleForgotPassword}>
                    <label>Email Address</label>

                    <input
                        type="email"
                        placeholder="Enter your email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        style={{
                            width: "100%",
                            padding: "12px",
                            marginTop: "10px",
                            marginBottom: "20px",
                            boxSizing: "border-box",
                            borderRadius: "7px",
                            border: "1px solid #475569",
                            background: "#334155",
                            color: "white"
                        }}
                    />

                    <button type="submit" style={{
                        width: "100%",
                        padding: "13px",
                        background: "#6366f1",
                        color: "white",
                        border: "none",
                        borderRadius: "7px",
                        cursor: "pointer",
                        fontSize: "16px"
                    }}>
                        Send Reset Link
                    </button>
                </form>

                {message && (
                    <p style={{
                        textAlign: "center",
                        color: "#38bdf8"
                    }}>
                        {message}
                    </p>
                )}

                <p style={{ textAlign: "center" }}>
                    <a href="/" style={{ color: "#818cf8" }}>
                        Back to Login
                    </a>
                </p>
            </div>
        </div>
    );
}
