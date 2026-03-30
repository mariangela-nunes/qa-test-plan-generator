const express = require("express");
const cors = require("cors");
const Anthropic = require("@anthropic-ai/sdk");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

app.post("/api/generate-plan", async (req, res) => {
  const { ticket, systemPrompt } = req.body;

  if (!ticket || !systemPrompt) {
    return res.status(400).json({ error: "Faltan parámetros requeridos" });
  }

  try {
    const message = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 4000,
      system: systemPrompt,
      messages: [{ role: "user", content: `Requerimiento / Ticket:\n\n${ticket}` }],
    });

    const text = message.content?.map((i) => i.text || "").join("") || "";
    const clean = text.replace(/```json|```/g, "").trim();
    const parsed = JSON.parse(clean);
    res.json({ plan: parsed });
  } catch (err) {
    console.error("Error:", err);
    res.status(500).json({ error: "Error al generar el plan" });
  }
});

app.get("/health", (req, res) => res.json({ status: "ok" }));

app.listen(PORT, () => console.log(`Servidor corriendo en puerto ${PORT}`));
