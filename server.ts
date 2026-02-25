import express from "express";
import { createServer as createViteServer } from "vite";
import multer from "multer";
import { GoogleGenAI, Type } from "@google/genai";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const upload = multer({ storage: multer.memoryStorage() });

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  app.get("/api/env-keys", (req, res) => {
    res.json({
      GEMINI_API_KEY: process.env.GEMINI_API_KEY,
      NEXT_PUBLIC_GEMINI_API_KEY: process.env.NEXT_PUBLIC_GEMINI_API_KEY
    });
  });

  // Initialize Gemini API
  // We initialize it inside the route or globally if key is available
  const getAi = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    return new GoogleGenAI({ apiKey });
  };

  // API Route: Extract words from image
  app.post("/api/extract-words", upload.single("image"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No image provided" });
      }

      const ai = getAi();
      const base64Data = req.file.buffer.toString("base64");
      
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: req.file.mimetype,
                data: base64Data,
              },
            },
            {
              text: "Extract all the vocabulary words (English or Chinese) from this image that look like they are meant for studying. Return ONLY a comma-separated list of these words. Do not include definitions or extra text.",
            },
          ],
        },
      });

      const text = response.text || "";
      const words = text.split(",").map((w) => w.trim()).filter((w) => w.length > 0);
      
      res.json({ words });
    } catch (error: any) {
      console.error("Error extracting words:", error);
      res.status(500).json({ error: error.message || "Failed to extract words" });
    }
  });

  // API Route: Generate questions
  app.post("/api/generate-questions", async (req, res) => {
    try {
      const { words, difficulty } = req.body;
      
      if (!words || !Array.isArray(words) || words.length === 0) {
        return res.status(400).json({ error: "Words array is required" });
      }

      const ai = getAi();
      
      const prompt = `
        You are an expert language teacher in Hong Kong.
        Create a fill-in-the-blank question for EACH of the following words: ${words.join(", ")}.
        The target student level is: ${difficulty} (Hong Kong education system).
        
        Rules:
        1. Create exactly one question per word. Total questions must equal ${words.length}.
        2. The questions should be in the same language as the target word (e.g., Chinese sentence for Chinese word, English sentence for English word).
        3. For English words, depending on the difficulty and context, the correct answer MIGHT need to be a morphological variation of the provided word (e.g., past tense, plural, third-person singular, gerund). The sentence must clearly indicate the required tense/form.
        4. The sentence should be engaging and suitable for the specified age group.
        5. Provide a helpful hint for each question. The hint should not directly give the answer but guide the student.
        6. The blank in the sentence should be represented by "___".
        
        Return the result as a JSON array of objects.
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                originalWord: {
                  type: Type.STRING,
                  description: "The original word from the provided list",
                },
                sentence: {
                  type: Type.STRING,
                  description: "The sentence with a blank '___' for the student to fill in",
                },
                answer: {
                  type: Type.STRING,
                  description: "The correct word to fill in the blank (might be a variation of the original word)",
                },
                hint: {
                  type: Type.STRING,
                  description: "A helpful hint for the student",
                },
              },
              required: ["originalWord", "sentence", "answer", "hint"],
            },
          },
        },
      });

      let jsonStr = response.text || "[]";
      // Remove markdown code blocks if present
      jsonStr = jsonStr.replace(/^```json\n/, '').replace(/\n```$/, '').trim();
      if (jsonStr.startsWith('```')) {
        jsonStr = jsonStr.replace(/^```[a-z]*\n/, '').replace(/\n```$/, '').trim();
      }
      
      const questions = JSON.parse(jsonStr);
      
      // Shuffle questions
      const shuffled = questions.sort(() => 0.5 - Math.random());
      
      res.json({ questions: shuffled });
    } catch (error: any) {
      console.error("Error generating questions:", error);
      res.status(500).json({ error: error.message || "Failed to generate questions" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static("dist"));
    app.get("*", (req, res) => {
      res.sendFile("dist/index.html", { root: "." });
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log("Server running on http://localhost:" + PORT);
  });
}

startServer();