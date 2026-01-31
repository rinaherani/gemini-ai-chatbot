import "dotenv/config";
import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const app = express();
app.use(cors());
app.use(express.json());

// serve folder public
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use(express.static(path.join(__dirname, "public")));

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.error("ERROR: GEMINI_API_KEY belum ada. Cek file .env");
  process.exit(1);
}

const ai = new GoogleGenAI({ apiKey });
const MODEL = "gemini-2.5-flash";

app.post("/api/chat", async (req, res) => {
  try {
    const conversation = req.body?.conversation;
    if (!Array.isArray(conversation)) {
      return res.status(400).json({ error: 'Body harus punya "conversation" (array).' });
    }

    const contents = conversation.map((m) => ({
      role: m.role, // "user" atau "model"
      parts: [{ text: m.content }],
    }));

    const response = await ai.models.generateContent({
      model: MODEL,
      contents,
    });

    return res.json({ result: response.text });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Terjadi error di server." });
  }
});

app.listen(3000, () => console.log("Chatbot running on http://localhost:3000"));
