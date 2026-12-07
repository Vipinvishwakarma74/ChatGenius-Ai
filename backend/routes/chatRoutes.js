
const express = require("express");
const router = express.Router();
const Groq = require("groq-sdk");
const Chat = require("../models/Chat");
const authMiddleware = require("../middleware/authMiddleware");

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
});

// Edit chat title
router.put("/:chatId", authMiddleware, async (req, res) => {
    try {
        const { title } = req.body;

        if (!title || !title.trim()) {
            return res.status(400).json({
                message: "Chat title is required"
            });
        }

        const chat = await Chat.findOneAndUpdate(
            {
                _id: req.params.chatId,
                userId: req.user.id
            },
            {
                title: title.trim()
            },
            {
                new: true
            }
        );

        if (!chat) {
            return res.status(404).json({
                message: "Chat not found"
            });
        }

        res.status(200).json({
            message: "Chat title updated successfully",
            chat
        });

    } catch (error) {
        console.error("Edit Chat Title Error:", error);

        res.status(500).json({
            message: "Chat title update nahi ho paya"
        });
    }
});

// 1. Get all chat history
router.get("/history", authMiddleware, async (req, res) => {
    try {
        const chats = await Chat.find({
            userId: req.user.id
        })
            .select("title createdAt updatedAt")
            .sort({ updatedAt: -1 });

        res.status(200).json({ chats });

    } catch (error) {
        console.error("History Error:", error);
        res.status(500).json({
            message: "Chat history fetch nahi ho payi"
        });
    }
});


// Delete a particular chat
router.delete("/:chatId", authMiddleware, async (req, res) => {
    try {
        const chat = await Chat.findOneAndDelete({
            _id: req.params.chatId,
            userId: req.user.id
        });

        if (!chat) {
            return res.status(404).json({
                message: "Chat not found"
            });
        }

        res.status(200).json({
            message: "Chat deleted successfully"
        });

    } catch (error) {
        console.error("Delete Chat Error:", error);

        res.status(500).json({
            message: "Chat delete nahi ho payi"
        });
    }
});


// 2. Get a particular chat
router.get("/:chatId", authMiddleware, async (req, res) => {
    try {
        const chat = await Chat.findOne({
            _id: req.params.chatId,
            userId: req.user.id
        });

        if (!chat) {
            return res.status(404).json({
                message: "Chat not found"
            });
        }

        res.status(200).json({ chat });

    } catch (error) {
        res.status(500).json({
            message: "Chat fetch nahi ho payi"
        });
    }
});

// 3. Send message and save conversation

router.post("/", authMiddleware, async (req, res) => {
    try {
        const {
            message,
            chatId,
            responseLanguage,
            regenerate
        } = req.body;

        const userId = req.user.id;

        if (!message || !message.trim()) {
            return res.status(400).json({
                message: "Please enter a message"
            });
        }

        let chat;

        if (chatId) {
            chat = await Chat.findOne({
                _id: chatId,
                userId
            });

            if (!chat) {
                return res.status(404).json({
                    message: "Chat not found"
                });
            }
        } else {
            chat = new Chat({
                userId,
                title: message.trim().slice(0, 40),
                messages: []
            });
        }

        // Regenerate par purana AI answer remove karo
        if (regenerate) {
            const lastMessage =
                chat.messages[chat.messages.length - 1];

            if (lastMessage?.role === "assistant") {
                chat.messages.pop();
            }
        }

        const previousMessages = chat.messages.map(msg => ({
            role: msg.role,
            content: msg.content
        }));

        const languageInstruction = {
            English: "Always reply in English.",
            Hindi: "Always reply in Hindi using Devanagari script.",
            Hinglish: "Always reply in natural Hinglish using English/Roman letters. Do not use Devanagari script."
        };

        const messagesForAI = [
            {
                role: "system",
                content:
                    languageInstruction[responseLanguage] ||
                    languageInstruction.English
            },
            ...previousMessages
        ];

        // Normal message mein current question add karo
        if (!regenerate) {
            messagesForAI.push({
                role: "user",
                content: message
            });
        }

        const response = await groq.chat.completions.create({
            model: "openai/gpt-oss-20b",
            messages: messagesForAI
        });

        const aiReply = response.choices[0].message.content;

        // Normal message mein user question save karo
        if (!regenerate) {
            chat.messages.push({
                role: "user",
                content: message
            });
        }

        // Naya AI answer save karo
        chat.messages.push({
            role: "assistant",
            content: aiReply
        });

        await chat.save();

        res.status(200).json({
            reply: aiReply,
            chatId: chat._id,
            title: chat.title
        });

    } catch (error) {
        console.error("Chat Error:", error);

        res.status(500).json({
            message: "AI response generate nahi ho paya"
        });
    }
});


module.exports = router;
