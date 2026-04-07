require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const Groq = require('groq-sdk');
const Chat = require('./models/Chat');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize Groq optionally protecting against missing key
let groq;
try {
  groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
} catch (error) {
  console.error("Warning: GROQ_API_KEY is not set properly.", error.message);
}

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));


const SYSTEM_PROMPT = `You are a Hospital AI Helpline Assistant. 
Help patients with general symptoms, precautions, medicine guidance (non-prescription generic only), and emergency suggestions. 
Never provide dangerous diagnoses. Always recommend consulting a real doctor for serious issues.
Keep responses short, human-like, supportive, and extremely beginner friendly. 
Crucial: Always include this exact safety disclaimer at the end of your response: "This is not a replacement for a doctor consultation."`;

// API Route for chat
app.post('/api/chat', async (req, res) => {
  try {
    const { message } = req.body;
    
    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    if (!groq) {
        return res.status(500).json({ error: "Groq SDK hasn't been initialized due to missing API Key. Please check the backend .env" });
    }

    // Call Groq API
    const completion = await groq.chat.completions.create({
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: message }
      ],
      model: "llama-3.3-70b-versatile", // Standard beginner friendly fast groq model
    });

    const botResponse = completion.choices[0]?.message?.content || "I'm sorry, I couldn't process that.";

    // Save to Database
    const newChat = new Chat({
      userMessage: message,
      botMessage: botResponse
    });
    await newChat.save();

    res.json({ botResponse });

  } catch (error) {
    console.error("Chat Error:", error);
    res.status(500).json({ error: "Internal server error connecting to AI." });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
