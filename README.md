# 🤖 ChatGenius AI

**Your Personal AI Assistant**

ChatGenius AI is an AI-powered chatbot application designed to provide intelligent conversations and help users with coding, learning, brainstorming, and productivity.

Built using Next.js, React.js, Node.js, Express.js, MongoDB, and Groq AI.

## 📸 Application Preview

![ChatGenius AI Dashboard](./output%20page.jpg)

## ✨ Features

- 🔐 User Registration and Login
- 🛡️ Secure JWT Authentication
- 🤖 AI-powered Chatbot
- 💬 Real-time AI Conversations
- 📝 Chat History Management
- ✏️ Rename and Delete Chats
- 🌐 Multiple Response Languages:
  - English
  - Hindi
  - Hinglish
- 🎤 Voice Input Support
- 👤 User Profile Management
- 🔑 Forgot and Reset Password
- 🌙 Dark Mode and Light Mode
- 📋 Copy AI Responses
- 📤 Export Current Chat

## 🛠️ Tech Stack

### Frontend
- Next.js
- React.js
- JavaScript
- Tailwind CSS

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- Bcrypt.js

### AI Integration
- Groq API
- OpenAI GPT-OSS-20B Model

## 📁 Project Structure

```text
ChatGenius-AI/
│
├── frontend/
│   ├── app/
│   ├── public/
│   ├── package.json
│   └── ...
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── package.json
│   └── index.js
│
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Vipinvishwakarma74/ChatGenius-Ai.git
```

### 2. Backend Setup

```bash
cd ChatGenius-Ai/backend
npm install
```

Create a `.env` file inside the backend folder and configure the required environment variables:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
GROQ_API_KEY=your_groq_api_key
```

Also configure email credentials required by the password reset functionality.

Start the backend:

```bash
npm run dev
```

### 3. Frontend Setup

Open another terminal:

```bash
cd ChatGenius-Ai/frontend
npm install
npm run dev
```

Open your browser:

```text
http://localhost:3000
```

## 🔒 Security

- Environment variables are excluded from GitHub.
- Never share API keys or database credentials.
- Use your own MongoDB and Groq API credentials.

## 👨‍💻 Developer

**Vipin Vishwakarma**

GitHub: [Vipinvishwakarma74](https://github.com/Vipinvishwakarma74)

## 🔗 Project Repository

[ChatGenius AI – GitHub](https://github.com/Vipinvishwakarma74/ChatGenius-Ai)

## 📄 License

This project is developed for educational and learning purposes.