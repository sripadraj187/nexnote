// ============================================================
// NoteAI — Google Gemini AI Provider (REST API, no extra deps)
// ============================================================

import { AIProvider, GenerateRequest, AIResponse } from "@/types/ai";
import { NotebookBlock } from "@/types/notebook";
import { AIResponseSchema } from "@/lib/validation/schemas";
import { buildSystemPrompt, buildUserPrompt } from "./prompts";
import { generateAutonomousAnswer } from "./autonomousEngine";

const DEFAULT_GEMINI_MODEL = "gemini-2.0-flash";

export class GeminiProvider implements AIProvider {
  private customKey?: string;

  constructor(customKey?: string) {
    this.customKey = customKey;
  }

  private getApiKey(): string | undefined {
    return this.customKey || process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
  }

  isConfigured(): boolean {
    const key = this.getApiKey();
    return Boolean(key && key.trim().length > 0);
  }

  async generate(request: GenerateRequest): Promise<AIResponse> {
    const apiKey = this.getApiKey();
    if (!apiKey) {
      return generateAutonomousAnswer(request);
    }

    const model = process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL;
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

    const parts: Array<{ text?: string; inlineData?: { mimeType: string; data: string } }> = [];

    if (request.imageBase64) {
      parts.push({
        inlineData: {
          mimeType: request.imageMediaType ?? "image/jpeg",
          data: request.imageBase64,
        },
      });
    }

    parts.push({
      text: `${buildSystemPrompt()}\n\n---\n\n${buildUserPrompt(
        request.question,
        request.subject,
        request.answerMode
      )}`,
    });

    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts }],
          generationConfig: {
            temperature: 0.2,
            responseMimeType: "application/json",
            maxOutputTokens: 8192,
          },
        }),
      });

      if (!res.ok) {
        const errorText = await res.text();
        console.error("Gemini API error:", res.status, errorText);
        return generateAutonomousAnswer(request);
      }

      const data = await res.json();
      const candidateText = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!candidateText) {
        return generateAutonomousAnswer(request);
      }

      const jsonStr = extractJSON(candidateText.trim());
      const parsed = JSON.parse(jsonStr);
      const validated = AIResponseSchema.safeParse(parsed);

      if (!validated.success) {
        console.warn("Gemini validation warning:", validated.error);
        return generateAutonomousAnswer(request);
      }

      return {
        subject: validated.data.subject,
        title: validated.data.title,
        answerMode: validated.data.answerMode,
        blocks: validated.data.blocks as NotebookBlock[],
        isDemo: false,
      };
    } catch (err) {
      console.error("Gemini request failed:", err);
      return generateAutonomousAnswer(request);
    }
  }
}

function extractJSON(text: string): string {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1) {
    throw new SyntaxError("No JSON found");
  }
  return text.slice(start, end + 1);
}
