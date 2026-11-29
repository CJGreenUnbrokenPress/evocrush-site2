/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
import "dotenv/config";
import express from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === "production";

interface AnimateVideoRequestBody {
  imageBase64?: string;
  mimeType?: string;
  vocabId?: number;
  vocabWord?: string;
  aspectRatio?: string;
  duration?: string;
  prompt?: string;
}

const SCIENCE_DEFAULT_PROMPTS: Record<number, string> = {
  0: "Cinematic scientific transformation illustrating biological evolution over millions of years: smoothly morph the subject across geological fossil strata, gradually developing streamlined feathered wings and modern avian anatomy while sedimentary rock layers shift in warm golden museum lighting.",
  1: "Cinematic biology visualization illustrating an inherited trait: soft glowing DNA strands pulse subtly in the background as a clear physical trait—eye pigment patterns and coat markings—flows seamlessly from parent to offspring with realistic micro-detail and crisp studio lighting.",
  2: "High-precision molecular biology animation illustrating a gene: the camera glides into a glowing cell nucleus where a realistic 3D DNA double helix unwinds at a highlighted gene segment, transcribing a luminous golden messenger strand that instructs cellular growth.",
  3: "Realistic scientific animation illustrating a genetic mutation: zoom closely along a shimmering DNA strand as one single base-pair letter spontaneously swaps with a bright electric-blue spark, sending a gentle ripple outward that transforms the organism's coloration into a rare brilliant cobalt blue.",
  4: "Nature documentary transformation illustrating biological adaptation: arctic winds and drifting snow swirl around the subject as dense insulating fur, protective layers, and survival features smoothly adapt to thrive effortlessly in the harsh habitat.",
  5: "Natural history documentary motion illustrating genetic variation within a single species: smoothly reveal subtle, realistic anatomical differences across individuals of the same species—distinct beak shapes, feather patterns, and fur markings side by side in crisp sunlight.",
  6: "Ecological time-lapse illustrating natural selection: in a lush green woodland environment, camouflaged green organisms blend safely into mossy leaves and multiply across generations while brightly contrasting individuals are spotted and vanish beneath passing shadow.",
  7: "Educational biology transformation illustrating artificial selection: across generations guided by human care, a wild ancestral wolf gradually transforms through warm studio dissolves into friendly domestic companion dogs with softer ears and varied coats.",
  8: "Agricultural science time-lapse illustrating selective breeding: golden pollen drifts gently between two prize parent plants in a sunlit greenhouse, sprouting a vigorous next-generation crop with larger, gleaming, sweeter ears of golden corn.",
  9: "Clean modern biotechnology laboratory animation illustrating genetic engineering: under bright clinical lab lighting, microscopic precision tools gently open a glowing circular DNA plasmid ring and splice in a luminous new beneficial gene segment that lights up the cell.",
};

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    throw new Error(
      "GEMINI_API_KEY is not configured. Please select a billing-enabled API key in Settings > Secrets."
    );
  }
  return new GoogleGenAI({ apiKey });
}

function normalizeAspectRatio(raw?: string): "16:9" | "9:16" {
  return raw === "9:16" ? "9:16" : "16:9";
}

function normalizeDuration(raw?: string): "5s" | "6s" | "8s" | "10s" {
  if (raw === "5s" || raw === "6s" || raw === "8s" || raw === "10s") {
    return raw;
  }
  return "6s";
}

function extractBase64Payload(raw: string): string {
  const commaIdx = raw.indexOf(",");
  if (raw.startsWith("data:") && commaIdx !== -1) {
    return raw.slice(commaIdx + 1).trim();
  }
  return raw.trim();
}

function formatApiError(err: unknown): { status: number; message: string } {
  const rawMessage =
    err instanceof Error ? err.message : typeof err === "string" ? err : String(err);

  if (
    rawMessage.includes("API_KEY_INVALID") ||
    rawMessage.includes("PERMISSION_DENIED") ||
    rawMessage.includes("403")
  ) {
    return {
      status: 403,
      message:
        "API key permission denied or invalid. Please check your billing-enabled GEMINI_API_KEY in Settings > Secrets.",
    };
  }

  if (
    rawMessage.includes("RESOURCE_EXHAUSTED") ||
    rawMessage.includes("429") ||
    rawMessage.includes("quota")
  ) {
    return {
      status: 429,
      message:
        "Video generation quota reached for this API key. Please verify your billing-enabled API key in Settings > Secrets and try again shortly.",
    };
  }

  if (rawMessage.includes("NOT_FOUND") || rawMessage.includes("404")) {
    return {
      status: 404,
      message:
        "The video model endpoint was not found for this API key. Ensure your key has access to gemini-omni-1.2-flash.",
    };
  }

  return {
    status: 500,
    message: rawMessage || "Failed to generate scientific transformation video.",
  };
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: "25mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, model: "gemini-omni-1.2-flash" });
  });

  app.post("/api/animate-science-video", async (req, res) => {
    try {
      const body = (req.body || {}) as AnimateVideoRequestBody;
      const rawImage = body.imageBase64;
      if (!rawImage || typeof rawImage !== "string") {
        res.status(400).json({
          error: "Please upload a photo or capture a 3D scene frame first.",
        });
        return;
      }

      const cleanBase64 = extractBase64Payload(rawImage);
      if (cleanBase64.length < 32) {
        res.status(400).json({
          error: "The uploaded image data appears empty or corrupted.",
        });
        return;
      }

      const allowedMimes = new Set([
        "image/png",
        "image/jpeg",
        "image/webp",
        "image/gif",
      ]);
      const mimeType =
        body.mimeType && allowedMimes.has(body.mimeType)
          ? body.mimeType
          : "image/png";

      const aspectRatio = normalizeAspectRatio(body.aspectRatio);
      const duration = normalizeDuration(body.duration);
      const vocabId =
        typeof body.vocabId === "number" && body.vocabId >= 0 && body.vocabId <= 9
          ? body.vocabId
          : 0;
      const vocabWord =
        typeof body.vocabWord === "string" && body.vocabWord.trim().length > 0
          ? body.vocabWord.trim().slice(0, 64)
          : "Evolution";

      const baseSciencePrompt =
        typeof body.prompt === "string" && body.prompt.trim().length >= 10
          ? body.prompt.trim().slice(0, 1000)
          : SCIENCE_DEFAULT_PROMPTS[vocabId] || SCIENCE_DEFAULT_PROMPTS[0];

      const fullPrompt = `Animate the provided image into a realistic, classroom-ready 8th-grade science transformation demonstrating "${vocabWord}". ${baseSciencePrompt} Maintain visual continuity from the starting frame, smooth realistic camera motion, crisp scientific clarity, and no distorted text overlays.`;

      const ai = getGeminiClient();

      const interaction = await ai.interactions.create(
        {
          model: "gemini-omni-1.2-flash",
          input: [
            {
              type: "image",
              mime_type: mimeType,
              data: cleanBase64,
            },
            {
              type: "text",
              text: fullPrompt,
            },
          ],
          background: false,
          store: false,
          stream: false,
          response_format: {
            type: "video",
            aspect_ratio: aspectRatio,
            duration,
            resolution: "720p",
          },
        },
        { timeout: 300000 }
      );

      const videoPart = interaction.output_video;
      if (videoPart?.data) {
        res.json({
          videoBase64: videoPart.data,
          mimeType: videoPart.mime_type || "video/mp4",
          aspectRatio,
          duration,
          vocabWord,
          promptUsed: baseSciencePrompt,
        });
        return;
      }

      if (videoPart?.uri) {
        const parsedUri = new URL(videoPart.uri);
        const isAllowedVideoHost =
          parsedUri.protocol === "https:" &&
          (parsedUri.hostname.endsWith(".googleapis.com") ||
            parsedUri.hostname.endsWith(".googleusercontent.com"));
        if (!isAllowedVideoHost) {
          throw new Error("Generated video URI did not match an allowed host.");
        }
        const videoResp = await fetch(parsedUri.toString());
        if (!videoResp.ok) {
          throw new Error(
            `Generated video URI could not be retrieved (HTTP ${videoResp.status}).`
          );
        }
        const arrayBuf = await videoResp.arrayBuffer();
        const base64Video = Buffer.from(arrayBuf).toString("base64");
        res.json({
          videoBase64: base64Video,
          mimeType: videoPart.mime_type || "video/mp4",
          aspectRatio,
          duration,
          vocabWord,
          promptUsed: baseSciencePrompt,
        });
        return;
      }

      res.status(502).json({
        error:
          "The Gemini Omni Flash model completed without returning video data. Please try again with a clearer photo.",
      });
    } catch (error) {
      const formatted = formatApiError(error);
      console.error("[/api/animate-science-video] error:", error);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("/{*splat}", (_req, res) => {
      const indexPath = path.join(distDir, "index.html");
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send("Build artifacts not found. Run npm run build first.");
      }
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Mr. Green's Evo Crush server listening on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
