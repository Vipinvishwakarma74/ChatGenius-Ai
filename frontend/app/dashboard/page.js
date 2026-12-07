
"use client";

import { useEffect, useMemo, useState } from "react";
import { transliterate } from "transliteration";

export default function Dashboard() {
    const [message, setMessage] = useState("");
    const [logoutMessage, setLogoutMessage] = useState("");
    const [responseLanguage, setResponseLanguage] = useState("English");
    const [isListening, setIsListening] = useState(false);
    const [messages, setMessages] = useState([]);
    const [user, setUser] = useState({});
    const [loading, setLoading] = useState(false);
    const [chatHistory, setChatHistory] = useState([]);
    const [currentChatId, setCurrentChatId] = useState(null);
    const [historyLoading, setHistoryLoading] = useState(false);
    const [copiedIndex, setCopiedIndex] = useState(null);
    const [darkMode, setDarkMode] = useState(true);
    const [searchText, setSearchText] = useState("");

    const filteredChats = useMemo(() => {
        const term = searchText.trim().toLowerCase();
        if (!term) return chatHistory;
        return chatHistory.filter((chat) =>
            (chat.title || "New Chat").toLowerCase().includes(term)
        );
    }, [chatHistory, searchText]);

    useEffect(() => {
        const savedUser = localStorage.getItem("user");
        if (savedUser) {
            try {
                setUser(JSON.parse(savedUser));
            } catch {
                setUser({});
            }
        }
        fetchChatHistory();
    }, []);

    const fetchChatHistory = async () => {
        try {
            setHistoryLoading(true);
            const response = await fetch("http://localhost:5000/api/chat/history", {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("token")}`
                }
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.message || "History load nahi hui");
            setChatHistory(data.chats || []);
        } catch (error) {
            console.error("History Error:", error);
        } finally {
            setHistoryLoading(false);
        }
    };

    const handleOpenChat = async (chatId) => {
        try {
            const response = await fetch(`http://localhost:5000/api/chat/${chatId}`, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("token")}`
                }
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.message || "Chat open nahi hui");

            setCurrentChatId(chatId);
            setCopiedIndex(null);
            setMessages(
                (data.chat.messages || []).map((item) => ({
                    text: item.content,
                    sender: item.role === "user" ? "user" : "ai"
                }))
            );
        } catch (error) {
            alert(error.message);
        }
    };

    const handleDeleteChat = async (chatId) => {
        if (!window.confirm("Are you sure you want to delete this chat?")) return;
        try {
            const response = await fetch(`http://localhost:5000/api/chat/${chatId}`, {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("token")}`
                }
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.message || "Delete failed");

            setChatHistory((prev) => prev.filter((chat) => chat._id !== chatId));
            if (currentChatId === chatId) {
                setCurrentChatId(null);
                setMessages([]);
            }
        } catch (error) {
            alert(error.message);
        }
    };

    const handleEditChat = async (chatId, oldTitle) => {
        const newTitle = window.prompt("Enter new chat title:", oldTitle);
        if (!newTitle || !newTitle.trim()) return;

        try {
            const response = await fetch(`http://localhost:5000/api/chat/${chatId}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("token")}`
                },
                body: JSON.stringify({ title: newTitle.trim() })
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.message || "Title update failed");
            await fetchChatHistory();
        } catch (error) {
            alert(error.message);
        }
    };

    const handleCopy = async (text) => {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch (error) {
            console.error("Copy Error:", error);
            alert("Unable to copy response");
            return false;
        }
    };

    const handleExportChat = () => {
        if (messages.length === 0) {
            alert("Export karne ke liye koi chat nahi hai!");
            return;
        }

        const chatText = messages.map((msg) => {
            const sender = msg.sender === "user" ? "You" : "ChatGenius AI";
            return `${sender}:\n${msg.text}`;
        }).join("\n\n");

        const blob = new Blob([chatText], { type: "text/plain;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = "ChatGenius-Chat.txt";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    const handleNewChat = () => {
        setCurrentChatId(null);
        setMessages([]);
        setMessage("");
        setCopiedIndex(null);
    };

    const handleVoiceInput = () => {
        const SpeechRecognition =
            window.SpeechRecognition || window.webkitSpeechRecognition;

        if (!SpeechRecognition) {
            alert("Your browser does not support voice recognition");
            return;
        }

        const recognition = new SpeechRecognition();
        recognition.lang = "hi-IN";
        recognition.continuous = false;
        recognition.interimResults = false;

        recognition.onstart = () => setIsListening(true);
        recognition.onresult = (event) => {
            const hindiText = event.results[0][0].transcript;
            const englishText = transliterate(hindiText);
            setMessage((prev) => prev ? `${prev} ${englishText}` : englishText);
        };
        recognition.onerror = (event) => {
            console.log("Voice Error:", event.error);
            setIsListening(false);
        };
        recognition.onend = () => setIsListening(false);
        recognition.start();
    };

    const handleSpeak = (text) => {
        if (!("speechSynthesis" in window)) {
            alert("Your browser does not support voice output");
            return;
        }
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang =
            responseLanguage === "Hindi" ? "hi-IN" :
                responseLanguage === "Hinglish" ? "en-IN" : "en-US";
        window.speechSynthesis.speak(utterance);
    };

    const handleSend = async (e) => {
        e.preventDefault();
        if (!message.trim() || loading) return;

        const userMessage = message.trim();
        setMessages((prev) => [...prev, { text: userMessage, sender: "user" }]);
        setMessage("");
        setLoading(true);

        try {
            const response = await fetch("http://localhost:5000/api/chat", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("token")}`
                },
                body: JSON.stringify({
                    message: userMessage,
                    chatId: currentChatId,
                    responseLanguage
                })
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.message || "Something went wrong");

            setCurrentChatId(data.chatId);
            setMessages((prev) => [...prev, { text: data.reply, sender: "ai" }]);
            await fetchChatHistory();
        } catch (error) {
            setMessages((prev) => [
                ...prev,
                { text: "Error: " + error.message, sender: "ai" }
            ]);
        } finally {
            setLoading(false);
        }
    };

    const handleRegenerate = async (index) => {
        if (loading) return;
        const aiMessage = messages[index];
        if (!aiMessage || aiMessage.sender !== "ai") return;

        const userMessage = messages
            .slice(0, index)
            .reverse()
            .find((item) => item.sender === "user");

        if (!userMessage) return;
        setLoading(true);

        try {
            const response = await fetch("http://localhost:5000/api/chat", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("token")}`
                },
                body: JSON.stringify({
                    message: userMessage.text,
                    chatId: currentChatId,
                    responseLanguage,
                    regenerate: true
                })
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.message || "Regenerate failed");

            setMessages((prev) =>
                prev.map((item, i) => i === index ? { ...item, text: data.reply } : item)
            );
            await fetchChatHistory();
        } catch (error) {
            alert(error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        setLogoutMessage("Logout Successful! 👋");

        setTimeout(() => {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            window.location.href = "/";
        }, 1500);
    };

    const usePrompt = (prompt) => {
        setMessage(prompt);
        document.getElementById("chat-message-input")?.focus();
    };

    const pageStyle = {
        width: "100%",
        minHeight: "100vh",
        display: "flex",
        background: darkMode
            ? "radial-gradient(circle at 70% 45%, #18245b 0%, #0c1230 42%, #070b1c 100%)"
            : "linear-gradient(135deg, #eef2ff, #f8fafc)",
        color: darkMode ? "#f8faff" : "#172554",
        fontFamily: "Inter, Arial, sans-serif",
        margin: 0,
        padding: 0,
        border: "none",
        borderRadius: 0,
        boxSizing: "border-box"
    };

    const glassPanel = {
        background: darkMode ? "rgba(18, 27, 66, 0.72)" : "rgba(255,255,255,0.82)",
        border: darkMode ? "1px solid rgba(139, 124, 255, 0.48)" : "1px solid #dbe4ff",
        boxShadow: darkMode
            ? "0 0 22px rgba(99,102,241,0.16), inset 0 0 20px rgba(99,102,241,0.04)"
            : "0 12px 35px rgba(55,65,150,0.08)",
        backdropFilter: "blur(18px)"
    };

    const primaryButton = {
        border: "1px solid rgba(167,139,250,0.5)",
        borderRadius: "12px",
        padding: "12px 14px",
        background: "linear-gradient(110deg, #6338f5, #4f46e5)",
        color: "#fff",
        fontWeight: 700,
        cursor: "pointer",
        boxShadow: "0 0 18px rgba(109,75,255,0.4)"
    };


    return (


        <div style={pageStyle}>

            {logoutMessage && (
                <div
                    role="alert"
                    style={{
                        position: "fixed",
                        top: "20px",
                        left: "50%",
                        transform: "translateX(-50%)",
                        zIndex: 99999,
                        padding: "14px 28px",
                        borderRadius: "10px",
                        background: "#16a34a",
                        color: "white",
                        fontWeight: "bold",
                        fontSize: "16px",
                        boxShadow: "0 5px 20px rgba(0,0,0,0.3)"
                    }}
                >
                    {logoutMessage}
                </div>
            )}

            <style jsx global>{`
                * { box-sizing: border-box; }
                button, input, select { font: inherit; }
                button { transition: transform .18s ease, filter .18s ease; }
                button:hover { filter: brightness(1.12); }
                button:active { transform: scale(.98); }

                .cg-layout {
                    width: 100%;
                    max-width: 1800px;
                    min-height: calc(100vh - 24px);
                    margin: auto;
                    display: flex;
                    overflow: hidden;
                    border-radius: 22px;
                }

                .cg-sidebar {
                    width: 250px;
                    flex: 0 0 250px;
                    padding: 21px 12px;
                    display: flex;
                    flex-direction: column;
                    border-right: 1px solid rgba(139,124,255,.28);
                }

                .cg-main {
                    min-width: 0;
                    flex: 1;
                    display: flex;
                    flex-direction: column;
                    padding: 24px 15px 22px;
                    position: relative;
                }

                .cg-chat-scroll {
                    flex: 1;
                    min-height: 180px;
                    overflow-y: auto;
                    padding: 12px 4px 25px;
                }

                .cg-feature-grid {
                    display: grid;
                    grid-template-columns: repeat(2, minmax(140px, 1fr));
                    gap: 14px;
                }

                .cg-feature {
                    min-height: 112px;
                    text-align: center;
                    padding: 18px 12px;
                    border-radius: 18px;
                    cursor: pointer;
                    color: inherit;
                }

                .cg-history-item {
                    display: flex;
                    gap: 5px;
                    align-items: center;
                    margin-top: 8px;
                }

                .cg-history-open {
                    flex: 1;
                    min-width: 0;
                    text-align: left;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }

                .cg-composer {
                    display: flex;
                    align-items: center;
                    gap: 11px;
                    padding: 15px 15px;
                    border-radius: 18px;

                    width: calc(100% - 40px);
                    max-width: none;
                    box-sizing: border-box;

                    margin: 0 20px 7vh;
                    align-self: flex-start;
                }

                .cg-composer input {
                flex: 1;
                min-width: 0;
                outline: none;
                border: 0;
                background: transparent;
                color: inherit;
                padding: 10px 6px;
                font-size: 27px;
            }

                .cg-message {
                    max-width: min(82%, 780px);
                    padding: 14px 18px;
                    border-radius: 17px;
                    white-space: pre-wrap;
                    overflow-wrap: anywhere;
                    line-height: 1.6;
                    display: inline-block;
                }

                .cg-user-row {
                    display: flex;
                    justify-content: flex-end;
                    width: 100%;
                    margin: 16px 0;
                    box-sizing: border-box;
                }

                .cg-ai-row {
                    display: flex;
                    justify-content: flex-start;
                    width: 100%;
                    margin: 16px 0;
                    box-sizing: border-box;
                }

                .cg-user-row > div,
                .cg-ai-row > div {
                    width: fit-content;
                    max-width: 82%;
                    min-width: 0;
                }

                .cg-message {
                    display: inline-block;
                    width: fit-content;
                    max-width: 100%;
                    padding: 14px 18px;
                    border-radius: 17px;
                    white-space: pre-wrap;
                    overflow-wrap: break-word;
                    word-break: normal;
                    line-height: 1.6;
                    box-sizing: border-box;
                }

                .cg-icon-button {
                    border: 1px solid rgba(148,163,255,.22);
                    border-radius: 11px;
                    padding: 9px 11px;
                    background: rgba(99,102,241,.14);
                    color: inherit;
                    cursor: pointer;
                }

                @media (max-width: 760px) {
                    .cg-layout {
                        min-height: calc(100vh - 12px);
                        border-radius: 15px;
                    }

                    .cg-sidebar {
                        width: 76px;
                        flex-basis: 76px;
                        padding: 15px 9px;
                        align-items: center;
                    }

                    .cg-brand-text,
                    .cg-side-label,
                    .cg-side-button-text,
                    .cg-history,
                    .cg-sidebar-footer {
                        display: none !important;
                    }

                    .cg-side-action {
                        width: 48px !important;
                        justify-content: center !important;
                        padding: 12px 5px !important;
                    }

                    .cg-main { padding: 18px 12px 14px; }
                    .cg-feature-grid { grid-template-columns: repeat(2, minmax(0,1fr)); }
                    .cg-message { max-width: 94%; }
                }

                @media (max-width: 430px) {
                    .cg-feature { min-height: 95px; padding: 12px 7px; }
                    .cg-composer { gap: 5px; padding: 7px; }
                }
            `}</style>

            <div className="cg-layout" style={glassPanel}>

                {/* LEFT SIDEBAR */}
                <aside className="cg-sidebar" style={{
                    background: darkMode
                        ? "rgba(7, 13, 39, 0.76)"
                        : "rgba(245,247,255,0.92)"
                }}>

                    <div style={{
                        textAlign: "center",
                        marginBottom: "25px"
                    }}>
                        <div style={{
                            width: 76,
                            height: 76,
                            margin: "0 auto 8px",
                            borderRadius: "50%",
                            display: "grid",
                            placeItems: "center",
                            fontSize: 48,
                            background: "radial-gradient(circle, rgba(99,102,241,.38), rgba(99,102,241,.04) 70%)",
                            filter: "drop-shadow(0 0 14px rgba(99,102,241,.8))"
                        }}>
                            🤖
                        </div>

                        <h2 className="cg-brand-text" style={{
                            fontSize: 20,
                            margin: 0,
                            letterSpacing: "-.5px"
                        }}>
                            ChatGenius <span style={{ color: "#a78bfa" }}>AI</span>
                        </h2>
                    </div>

                    <button
                        className="cg-side-action"
                        onClick={handleNewChat}
                        style={{
                            ...primaryButton,
                            width: "100%",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: 9,
                            marginBottom: 12
                        }}
                    >
                        <span style={{ fontSize: 20 }}>＋</span>
                        <span className="cg-side-button-text">New Chat</span>
                    </button>

                    <input
                        className="cg-history"
                        value={searchText}
                        onChange={(e) => setSearchText(e.target.value)}
                        placeholder="⌕  Search chats..."
                        style={{
                            width: "100%",
                            padding: "11px 12px",
                            borderRadius: 11,
                            border: "1px solid rgba(148,163,255,.18)",
                            background: darkMode
                                ? "rgba(44,56,105,.55)"
                                : "#eef2ff",
                            color: "inherit",
                            outline: "none",
                            marginBottom: 17
                        }}
                    />

                    <div className="cg-side-label" style={{
                        fontSize: 11,
                        color: darkMode ? "#929fc9" : "#64748b",
                        fontWeight: 800,
                        letterSpacing: 1.2,
                        padding: "0 8px",
                        marginBottom: 7
                    }}>
                        WORKSPACE
                    </div>

                    <button
                        className="cg-side-action"
                        onClick={handleNewChat}
                        style={sideNavStyle(darkMode)}
                    >
                        <span>▣</span>
                        <span className="cg-side-button-text">All Chats</span>
                    </button>

                    <button
                        className="cg-side-action"
                        onClick={handleExportChat}
                        style={sideNavStyle(darkMode)}
                    >
                        <span>⇩</span>
                        <span className="cg-side-button-text">Export Current Chat</span>
                    </button>

                    {/* CHAT HISTORY */}
                    <div
                        className="cg-history"
                        style={{
                            marginTop: 22,
                            minHeight: 0,
                            flex: 1,
                            overflowY: "auto"
                        }}
                    >
                        <div className="cg-side-label" style={{
                            fontSize: 11,
                            color: darkMode ? "#929fc9" : "#64748b",
                            fontWeight: 800,
                            letterSpacing: 1.2,
                            padding: "0 8px",
                            marginBottom: 8
                        }}>
                            RECENT CHATS
                        </div>

                        {historyLoading && (
                            <p style={{ color: "#94a3b8", fontSize: 12 }}>
                                Loading history...
                            </p>
                        )}

                        {!historyLoading && filteredChats.length === 0 && (
                            <p style={{
                                color: "#94a3b8",
                                fontSize: 12,
                                padding: "0 8px"
                            }}>
                                {searchText ? "No matching chats" : "No chat history yet"}
                            </p>
                        )}

                        {filteredChats.map((chat) => (
                            <div className="cg-history-item" key={chat._id}>
                                <button
                                    className="cg-history-open"
                                    onClick={() => handleOpenChat(chat._id)}
                                    title={chat.title || "New Chat"}
                                    style={{
                                        padding: "10px 9px",
                                        border: "1px solid transparent",
                                        borderRadius: 10,
                                        color: "inherit",
                                        cursor: "pointer",
                                        background: currentChatId === chat._id
                                            ? "rgba(99,102,241,.25)"
                                            : "transparent"
                                    }}
                                >
                                    <span style={{ marginRight: 7 }}>▢</span>
                                    {chat.title || "New Chat"}
                                </button>

                                <button
                                    className="cg-icon-button"
                                    title="Edit title"
                                    onClick={() => handleEditChat(chat._id, chat.title)}
                                >
                                    ✎
                                </button>

                                <button
                                    className="cg-icon-button"
                                    title="Delete chat"
                                    onClick={() => handleDeleteChat(chat._id)}
                                >
                                    ×
                                </button>
                            </div>
                        ))}
                    </div>

                    {/* SIDEBAR FOOTER */}
                    <div style={{
                        borderTop: "1px solid rgba(139,124,255,.2)",
                        paddingTop: 14,
                        marginTop: 14
                    }}>
                        <button
                            className="cg-side-action"
                            onClick={() => window.location.href = "/profile"}
                            style={sideNavStyle(darkMode)}
                        >
                            <span>👤</span>
                            <span className="cg-side-button-text">My Profile</span>
                        </button>

                        <button
                            className="cg-side-action"
                            onClick={() => setDarkMode((prev) => !prev)}
                            style={sideNavStyle(darkMode)}
                        >
                            <span>{darkMode ? "☀️" : "🌙"}</span>
                            <span className="cg-side-button-text">
                                {darkMode ? "Light Mode" : "Dark Mode"}
                            </span>
                        </button>

                        <button
                            className="cg-side-action"
                            onClick={handleLogout}
                            style={{
                                ...sideNavStyle(darkMode),
                                marginTop: 8,
                                color: "#fff",
                                background: "linear-gradient(100deg, #9d174d, #be185d)",
                                justifyContent: "center"
                            }}
                        >
                            <span>↪</span>
                            <span className="cg-side-button-text">Logout</span>
                        </button>
                    </div>
                </aside>

                {/* MAIN AREA START */}
                <main className="cg-main">
                    <header style={{
                        display: "flex",
                        justifyContent: "flex-end",
                        alignItems: "center",
                        gap: 12,
                        minHeight: 38,
                        marginBottom: 5,
                        flexWrap: "wrap"
                    }}>
                        <span style={{
                            fontSize: 13,
                            color: darkMode ? "#aab5dc" : "#64748b"
                        }}>
                            Welcome, {user.name || "User"}
                        </span>

                        {/* LANGUAGE DROPDOWN */}
                        <select
                            value={responseLanguage}
                            onChange={(e) => setResponseLanguage(e.target.value)}
                            style={{
                                padding: "9px 12px",
                                borderRadius: 11,
                                border: "1px solid rgba(148,163,255,.22)",
                                background: darkMode ? "#18245b" : "#eef2ff",
                                color: darkMode ? "#ffffff" : "#172554",
                                outline: "none",
                                cursor: "pointer",
                                fontSize: 13,
                                colorScheme: darkMode ? "dark" : "light"
                            }}
                        >
                            <option value="English">English</option>
                            <option value="Hindi">Hindi</option>
                            <option value="Hinglish">Hinglish</option>
                        </select>

                        {/* DARK / LIGHT MODE */}
                        <button
                            className="cg-icon-button"
                            onClick={() => setDarkMode((prev) => !prev)}
                            title="Toggle theme"
                        >
                            {darkMode ? "☀️" : "🌙"}
                        </button>

                        {/* PROFILE */}
                        <button
                            onClick={() => window.location.href = "/profile"}
                            title="My Profile"
                            style={{
                                width: 36,
                                height: 36,
                                borderRadius: "50%",
                                border: "1px solid #a78bfa",
                                background: "linear-gradient(135deg,#8b5cf6,#4f46e5)",
                                color: "white",
                                fontWeight: 800,
                                cursor: "pointer"
                            }}
                        >
                            {(user.name || "U").charAt(0).toUpperCase()}
                        </button>
                    </header>


                    <section className="cg-chat-scroll">
                        {messages.length === 0 ? (
                            <div style={{
                                minHeight: "100%",
                                display: "flex",
                                flexDirection: "column",
                                alignItems: "center",
                                justifyContent: "center",
                                padding: "10px 0 24px"
                            }}>
                                <h1 style={{
                                    fontSize: "clamp(25px, 4vw, 39px)",
                                    textAlign: "center",
                                    margin: "8px 0 6px",
                                    letterSpacing: "-1.2px"
                                }}>
                                    Welcome to{" "}
                                    <span style={{
                                        background: "linear-gradient(90deg,#a78bfa,#6366f1)",
                                        WebkitBackgroundClip: "text",
                                        color: "transparent"
                                    }}>
                                        ChatGenius AI
                                    </span>{" "}
                                    🤖
                                </h1>

                                <p style={{
                                    color: darkMode ? "#c0c9e8" : "#64748b",
                                    textAlign: "center",
                                    margin: "0 0 25px"
                                }}>
                                    Your personal AI assistant. What can I help you with today?
                                </p>

                                <div style={{
                                    width: "100%",
                                    maxWidth: 720,
                                    display: "grid",
                                    gridTemplateColumns: "minmax(150px, .9fr) minmax(260px, 1.1fr)",
                                    gap: 18,
                                    alignItems: "center"
                                }}>
                                    {/* AI ROBOT */}
                                    <div style={{
                                        minHeight: 250,
                                        display: "grid",
                                        placeItems: "center",
                                        position: "relative"
                                    }}>
                                        <div style={{
                                            position: "absolute",
                                            width: 210,
                                            height: 210,
                                            borderRadius: "50%",
                                            background: "radial-gradient(circle,rgba(99,102,241,.38),rgba(99,102,241,0) 70%)",
                                            filter: "blur(8px)"
                                        }} />

                                        <div style={{
                                            fontSize: "clamp(110px, 17vw, 170px)",
                                            zIndex: 1,
                                            filter: "drop-shadow(0 0 18px rgba(99,102,241,.7))",
                                            animation: "cgFloat 4s ease-in-out infinite"
                                        }}>
                                            🤖
                                        </div>

                                        <div style={{
                                            position: "absolute",
                                            top: "23%",
                                            right: "3%",
                                            zIndex: 2,
                                            padding: "9px 14px",
                                            borderRadius: 15,
                                            background: "linear-gradient(135deg,#7c3aed,#4f46e5)",
                                            boxShadow: "0 0 22px rgba(124,58,237,.65)",
                                            fontSize: 20
                                        }}>
                                            •••
                                        </div>
                                    </div>

                                    {/* FEATURE CARDS */}
                                    <div className="cg-feature-grid">
                                        {[
                                            {
                                                icon: "▦",
                                                title: "Write Code",
                                                desc: "Get help with programming",
                                                prompt: "Help me write code for "
                                            },
                                            {
                                                icon: "💡",
                                                title: "Get Ideas",
                                                desc: "Explore new ideas",
                                                prompt: "Give me some creative ideas for "
                                            },
                                            {
                                                icon: "🎓",
                                                title: "Learn Faster",
                                                desc: "Ask anything",
                                                prompt: "Teach me "
                                            },
                                            {
                                                icon: "⭐",
                                                title: "Be Productive",
                                                desc: "Save time",
                                                prompt: "Help me plan and organize "
                                            }
                                        ].map((feature) => (
                                            <button
                                                key={feature.title}
                                                className="cg-feature"
                                                onClick={() => usePrompt(feature.prompt)}
                                                style={{
                                                    ...glassPanel,
                                                    background: darkMode
                                                        ? "rgba(35,48,91,.72)"
                                                        : "rgba(255,255,255,.9)",
                                                    boxShadow: darkMode
                                                        ? "inset 0 0 18px rgba(129,140,248,.07), 0 8px 20px rgba(0,0,0,.12)"
                                                        : "0 8px 20px rgba(55,65,150,.08)"
                                                }}
                                            >
                                                <div style={{
                                                    fontSize: 27,
                                                    marginBottom: 8,
                                                    color: "#a5b4fc",
                                                    textShadow: "0 0 15px rgba(129,140,248,.8)"
                                                }}>
                                                    {feature.icon}
                                                </div>

                                                <div style={{
                                                    fontWeight: 800,
                                                    marginBottom: 5
                                                }}>
                                                    {feature.title}
                                                </div>

                                                <div style={{
                                                    fontSize: 12,
                                                    color: darkMode ? "#c4cce8" : "#64748b"
                                                }}>
                                                    {feature.desc}
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div style={{
                                maxWidth: "none",
                                margin: "0 20px",
                                width: "calc(100% - 40px)"
                            }}>
                                {messages.map((item, index) => (
                                    <div
                                        key={index}
                                        className={item.sender === "user" ? "cg-user-row" : "cg-ai-row"}
                                    >
                                        <div style={{ maxWidth: "100%" }}>
                                            <div style={{
                                                display: "flex",
                                                alignItems: "center",
                                                gap: 8,
                                                justifyContent: item.sender === "user"
                                                    ? "flex-end"
                                                    : "flex-start",
                                                marginBottom: 6,
                                                fontSize: 12,
                                                color: darkMode ? "#aab5dc" : "#64748b"
                                            }}>
                                                {item.sender === "ai" ? "🤖 ChatGenius AI" : "You"}
                                            </div>

                                            <div className="cg-message" style={{
                                                background: item.sender === "user"
                                                    ? "linear-gradient(120deg,#6543e8,#4f46e5)"
                                                    : darkMode
                                                        ? "rgba(36,48,91,.82)"
                                                        : "#fff",
                                                color: item.sender === "user" || darkMode
                                                    ? "#fff"
                                                    : "#172554",
                                                border: item.sender === "ai"
                                                    ? "1px solid rgba(139,124,255,.28)"
                                                    : "1px solid rgba(167,139,250,.4)",
                                                boxShadow: item.sender === "ai" && darkMode
                                                    ? "0 4px 20px rgba(79,70,229,.10)"
                                                    : "none"
                                            }}>
                                                {item.text}
                                            </div>

                                            {item.sender === "ai" && (
                                                <div style={{
                                                    display: "flex",
                                                    flexWrap: "wrap",
                                                    gap: 7,
                                                    marginTop: 8
                                                }}>
                                                    <button
                                                        className="cg-icon-button"
                                                        onClick={async () => {
                                                            const success = await handleCopy(item.text);

                                                            if (success) {
                                                                setCopiedIndex(index);
                                                                setTimeout(() => {
                                                                    setCopiedIndex(null);
                                                                }, 2000);
                                                            }
                                                        }}
                                                    >
                                                        {copiedIndex === index ? "✓ Copied" : "▢ Copy"}
                                                    </button>

                                                    <button
                                                        className="cg-icon-button"
                                                        onClick={() => handleSpeak(item.text)}
                                                    >
                                                        🔊 Read aloud
                                                    </button>

                                                    <button
                                                        className="cg-icon-button"
                                                        onClick={() => handleRegenerate(index)}
                                                        disabled={loading}
                                                    >
                                                        🔄 Regenerate
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}

                                {loading && (
                                    <div style={{
                                        color: "#a5b4fc",
                                        padding: "12px 4px"
                                    }}>
                                        <span style={{ marginRight: 8 }}>🤖</span>
                                        ChatGenius AI is thinking...
                                    </div>
                                )}
                            </div>
                        )}
                    </section>

                    {/* MESSAGE INPUT */}
                    <footer style={{
                        width: "100%",
                        maxWidth: 1000,
                        margin: "0 auto"
                    }}>
                        <div style={{
                            display: "flex",
                            justifyContent: "flex-end",
                            marginBottom: 8
                        }}>

                        </div>

                        <form
                            onSubmit={handleSend}
                            className="cg-composer"
                            style={{
                                ...glassPanel,
                                borderRadius: 20,
                                boxShadow: darkMode
                                    ? "0 0 22px rgba(99,102,241,.24), inset 0 0 12px rgba(99,102,241,.08)"
                                    : "0 8px 28px rgba(79,70,229,.12)"
                            }}
                        >
                            <span style={{
                                color: "#a5b4fc",
                                fontSize: 20,
                                padding: "0 3px"
                            }}>
                                ⌁
                            </span>

                            <input
                                id="chat-message-input"
                                type="text"
                                autoComplete="off"
                                spellCheck={false}
                                placeholder="Type your message..."
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                                disabled={loading}
                            />

                            <button
                                type="button"
                                className="cg-icon-button"
                                onClick={handleVoiceInput}
                                title="Voice input"
                                style={{
                                    background: isListening
                                        ? "rgba(220,38,38,.25)"
                                        : "rgba(99,102,241,.13)",
                                    border: "none",
                                    fontSize: 17
                                }}
                            >
                                {isListening ? "🔴" : "🎙️"}
                            </button>

                            <button
                                type="submit"
                                disabled={loading || !message.trim()}
                                title="Send message"
                                style={{
                                    width: 46,
                                    height: 46,
                                    borderRadius: "50%",
                                    border: "none",
                                    background: "linear-gradient(135deg,#8b5cf6,#4f46e5)",
                                    color: "#fff",
                                    fontSize: 20,
                                    cursor: "pointer",
                                    boxShadow: "0 0 18px rgba(99,102,241,.55)",
                                    opacity: loading || !message.trim() ? .6 : 1
                                }}
                            >
                                ➤
                            </button>
                        </form>

                        <p style={{
                            textAlign: "center",
                            fontSize: 11,
                            margin: "9px 0 0",
                            color: darkMode ? "#8794bd" : "#94a3b8"
                        }}>
                            ChatGenius AI can make mistakes. Check important information.
                        </p>
                    </footer>
                </main>
            </div>

            <style jsx>{`
                @keyframes cgFloat {
                    0%, 100% { transform: translateY(0px); }
                    50% { transform: translateY(-10px); }
                }
            `}</style>
        </div>
    );
}

function sideNavStyle(darkMode) {
    return {
        width: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "flex-start",
        gap: 12,
        padding: "11px 10px",
        marginBottom: 5,
        border: "1px solid transparent",
        borderRadius: 10,
        background: "transparent",
        color: darkMode ? "#e4e9ff" : "#334155",
        cursor: "pointer",
        textAlign: "left"
    };
}
