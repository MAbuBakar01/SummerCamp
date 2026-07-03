import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialized Gemini client
let aiInstance: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiInstance) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY environment variable is missing. Please set your key in the Secrets panel in the AI Studio UI.");
    }
    aiInstance = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiInstance;
}

// API Route: Generate a Whimsical Kid's Story
app.post("/api/story/generate", async (req, res) => {
  try {
    const { characterName, species, theme, lesson, customTopic } = req.body;

    if (!characterName || !species) {
      return res.status(400).json({ error: "Missing character details" });
    }

    const ai = getGeminiClient();

    const prompt = `Write a magical, high-quality, and positive children's fairytale starring ${characterName} the ${species}.
Theme: ${theme || "a wonderful adventure"}
Lesson: ${lesson || "kindness and friendship"}
${customTopic ? `Special elements requested by the child: "${customTopic}"` : ""}

The story should have exactly 5 sequential pages. Keep the sentences very sweet, colorful, and highly imaginative, perfectly suited for reading out loud to kids aged 3 to 10. Avoid scary, dark, or negative plotlines.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are an award-winning children's book author and storyteller. Write whimsical, joyful, highly imaginative fairytales. For each story, output a custom magical Title and exactly 5 short pages. Each page contains 2-3 delightful sentences, an illustration description in painterly storybook style, and an interactive prompt to ask the child to participate in the story.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: "A beautifully whimsical, cute title for the children's book." },
            pages: {
              type: Type.ARRAY,
              description: "Exactly 5 story pages that flow together sequentially.",
              items: {
                type: Type.OBJECT,
                properties: {
                  text: { type: Type.STRING, description: "2 to 3 sentences of sweet, magical, age-appropriate fairytale story." },
                  illustrationPrompt: { type: Type.STRING, description: "Vivid, cozy description of the illustration for this page (e.g., 'A cute smiling elephant blowing sparkling stars from his trunk in a sky-blue field')." },
                  interactivePrompt: { type: Type.STRING, description: "A friendly, playful question or prompt for the child, e.g., 'Can you blow like Pip?', 'Find the sleepy star!', 'Make a wish with Celeste!'" }
                },
                required: ["text", "illustrationPrompt", "interactivePrompt"]
              }
            }
          },
          required: ["title", "pages"]
        }
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("No story text generated from Gemini.");
    }

    const storyData = JSON.parse(text.trim());
    res.json(storyData);

  } catch (error: any) {
    console.error("Error generating story:", error);
    res.status(500).json({ 
      error: error.message || "Failed to generate story due to a server error." 
    });
  }
});

// API Route: Health Check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// Mount Vite middleware or serve static files based on environment
async function setupServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Loading Vite Dev Middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Serving static build files...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express Server running on http://localhost:${PORT}`);
  });
}

setupServer();
