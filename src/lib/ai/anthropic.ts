// ============================================================
// NoteAI — Anthropic AI Provider
// ============================================================

import Anthropic from "@anthropic-ai/sdk";
import { AIProvider, GenerateRequest, AIResponse } from "@/types/ai";
import { NotebookBlock } from "@/types/notebook";
import { AIResponseSchema } from "@/lib/validation/schemas";
import { buildSystemPrompt, buildUserPrompt } from "./prompts";
import { getDemoResponse } from "./demo";

const DEFAULT_MODEL = "claude-3-7-sonnet-20250219";

export class AnthropicProvider implements AIProvider {
  private client: Anthropic | null = null;

  private getClient(): Anthropic {
    if (!this.client) {
      this.client = new Anthropic({
        apiKey: process.env.ANTHROPIC_API_KEY || "dummy-key-for-init",
      });
    }
    return this.client;
  }

  isConfigured(): boolean {
    return Boolean(process.env.ANTHROPIC_API_KEY && process.env.ANTHROPIC_API_KEY.trim().length > 0);
  }

  async generate(request: GenerateRequest): Promise<AIResponse> {
    if (!this.isConfigured()) {
      const demo = getDemoResponse(request);
      return { ...demo, isDemo: true };
    }

    try {
      const client = this.getClient();
      const messages: Anthropic.MessageParam[] = [];

      if (request.imageBase64) {
        messages.push({
          role: "user",
          content: [
            {
              type: "image",
              source: {
                type: "base64",
                media_type: request.imageMediaType ?? "image/jpeg",
                data: request.imageBase64,
              },
            },
            {
              type: "text",
              text: buildUserPrompt(request.question, request.subject, request.answerMode),
            },
          ],
        });
      } else {
        messages.push({
          role: "user",
          content: buildUserPrompt(request.question, request.subject, request.answerMode),
        });
      }

      const model = process.env.ANTHROPIC_MODEL || DEFAULT_MODEL;

      const response = await client.messages.create({
        model,
        max_tokens: 8192,
        system: buildSystemPrompt(),
        messages,
      });

      const content = response.content[0];
      if (!content || content.type !== "text") {
        throw new Error("Unexpected response type from AI");
      }

      const rawText = content.text.trim();
      const jsonStr = extractJSON(rawText);

      // Parse and validate
      const parsed = JSON.parse(jsonStr);
      const validated = AIResponseSchema.safeParse(parsed);

      if (!validated.success) {
        console.error("AI response validation failed:", validated.error);
        return this.retryWithSimplifiedPrompt(request);
      }

      return {
        subject: validated.data.subject,
        title: validated.data.title,
        answerMode: validated.data.answerMode,
        blocks: validated.data.blocks as NotebookBlock[],
        isDemo: false,
      };
    } catch (error) {
      console.error("AI generation error:", error);

      // Retry once on JSON parse error
      if (error instanceof SyntaxError) {
        return this.retryWithSimplifiedPrompt(request);
      }

      // Gracefully fall back to demo response rather than crashing user session
      const fallback = getDemoResponse(request);
      return { ...fallback, isDemo: true };
    }
  }

  private async retryWithSimplifiedPrompt(request: GenerateRequest): Promise<AIResponse> {
    try {
      const client = this.getClient();
      const retryPrompt = `${buildUserPrompt(request.question, request.subject, request.answerMode)}

IMPORTANT: Your previous response was not valid JSON. Please return ONLY the JSON object with no additional text.`;

      const model = process.env.ANTHROPIC_MODEL || DEFAULT_MODEL;

      const response = await client.messages.create({
        model,
        max_tokens: 4096,
        system: buildSystemPrompt(),
        messages: [{ role: "user", content: retryPrompt }],
      });

      const content = response.content[0];
      if (content.type !== "text") throw new Error("Unexpected response");

      const parsed = JSON.parse(extractJSON(content.text.trim()));
      const validated = AIResponseSchema.parse(parsed);

      return {
        subject: validated.subject,
        title: validated.title,
        answerMode: validated.answerMode,
        blocks: validated.blocks as NotebookBlock[],
        isDemo: false,
      };
    } catch {
      return { ...getDemoResponse(request), isDemo: true };
    }
  }
}

function extractJSON(text: string): string {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1) {
    throw new SyntaxError("No JSON object found in response");
  }
  return text.slice(start, end + 1);
}
