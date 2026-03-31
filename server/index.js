const express = require("express");
const cors = require("cors");
const multer = require("multer");
const fs = require("fs");
const Anthropic = require("@anthropic-ai/sdk");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3001;
const upload = multer({ dest: "uploads/", limits: { fileSize: 10 * 1024 * 1024 } });

app.use(cors());
app.use(express.json());

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// Try to extract valid JSON even if truncated
function safeParseJSON(text) {
  const clean = text.replace(/```json|```/g, "").trim();
  try {
    return JSON.parse(clean);
  } catch (e) {
    // Try to find the last complete top-level key and close the JSON
    const lastComma = clean.lastIndexOf(',"regression"');
    if (lastComma > 0) {
      try {
        const partial = clean.substring(0, lastComma) + "}";
        return JSON.parse(partial);
      } catch (e2) {}
    }
    // Try closing open braces
    let fixed = clean;
    const openBraces = (fixed.match(/{/g) || []).length;
    const closeBraces = (fixed.match(/}/g) || []).length;
    const diff = openBraces - closeBraces;
    for (let i = 0; i < diff; i++) fixed += "}";
    try {
      return JSON.parse(fixed);
    } catch (e3) {
      throw new Error("No se pudo parsear el JSON: " + e.message);
    }
  }
}

// ── Generate plan from text ──
app.post("/api/generate-plan", async (req, res) => {
  const { ticket, systemPrompt } = req.body;

  if (!ticket || !systemPrompt) {
    return res.status(400).json({ error: "Faltan parametros requeridos" });
  }

  try {
    const message = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 16000,
      system: systemPrompt,
      messages: [{ role: "user", content: `Requerimiento / Ticket:\n\n${ticket}` }],
    });

    const text = message.content?.map((i) => i.text || "").join("") || "";
    const parsed = safeParseJSON(text);
    res.json({ plan: parsed });
  } catch (err) {
    console.error("Error:", err);
    res.status(500).json({ error: "Error al generar el plan" });
  }
});

// ── Generate plan from PDF ──
app.post("/api/generate-plan-pdf", upload.single("pdf"), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "No se recibio ningun archivo PDF" });
  }

  const { systemPrompt } = req.body;

  if (!systemPrompt) {
    return res.status(400).json({ error: "Falta el systemPrompt" });
  }

  let filePath = req.file.path;

  try {
    const pdfData = fs.readFileSync(filePath);
    const base64PDF = pdfData.toString("base64");

    const message = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 16000,
      system: systemPrompt,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "document",
              source: {
                type: "base64",
                media_type: "application/pdf",
                data: base64PDF,
              },
            },
            {
              type: "text",
              text: "Este es el documento con el requerimiento. Genera el plan de pruebas completo basandote UNICAMENTE en su contenido.",
            },
          ],
        },
      ],
    });

    const text = message.content?.map((i) => i.text || "").join("") || "";
    const parsed = safeParseJSON(text);
    res.json({ plan: parsed });
  } catch (err) {
    console.error("Error PDF:", err);
    res.status(500).json({ error: "Error al procesar el PDF: " + err.message });
  } finally {
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  }
});

app.get("/health", (req, res) => res.json({ status: "ok" }));

app.listen(PORT, () => console.log(`Servidor corriendo en puerto ${PORT}`));
