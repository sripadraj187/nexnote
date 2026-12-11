// ============================================================
// NoteAI — /api/generate route
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { getAIProvider } from "@/lib/ai/provider";
import { ProviderError } from "@/lib/ai/model";
import { generateNotebook } from "@/lib/ai/engine";
import { GenerateRequest } from "@/types/ai";
import { z } from "zod";
import { MAX_IMAGE_UPLOAD_BYTES } from "@/lib/validation/images";

const MAX_IMAGE_BASE64_LENGTH = Math.ceil(MAX_IMAGE_UPLOAD_BYTES / 3) * 4;

const RequestSchema = z.object({
  question: z.string().trim().min(1).max(10000),
  subject: z.enum([
    "mathematics", "physics", "chemistry", "biology",
    "computer_science", "economics", "history", "general", "auto",
  ]),
  answerMode: z.enum([
    "detailed", "short", "5_mark", "1_mark", "concept", "step_by_step", "exam",
  ]),
  imageBase64: z
    .string()
    .min(1)
    .max(MAX_IMAGE_BASE64_LENGTH)
    .regex(/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/)
    .refine((value) => {
      const padding = value.endsWith("==") ? 2 : value.endsWith("=") ? 1 : 0;
      return value.length * 0.75 - padding <= MAX_IMAGE_UPLOAD_BYTES;
    })
    .optional(),
  imageMediaType: z.enum(["image/jpeg", "image/png", "image/gif", "image/webp"]).optional(),
  context: z.string().max(12000).optional(),
}).superRefine((data, context) => {
  if (Boolean(data.imageBase64) !== Boolean(data.imageMediaType)) {
    context.addIssue({
      code: "custom",
      message: "Image data and image type must be provided together.",
      path: ["imageMediaType"],
    });
  }
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = RequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid request", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const request: GenerateRequest = {
      question: parsed.data.question,
      subject: parsed.data.subject,
      answerMode: parsed.data.answerMode,
      imageBase64: parsed.data.imageBase64,
      imageMediaType: parsed.data.imageMediaType,
      context: parsed.data.context,
    };

    const customProvider = req.headers.get("x-ai-provider") || undefined;
    const customKey = req.headers.get("x-api-key") || undefined;

    const provider = getAIProvider(customProvider, customKey);
    const response = await generateNotebook(provider, request, req.signal);

    return NextResponse.json(response);
  } catch (error) {
    if (error instanceof ProviderError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("Generate API error:", error);
    return NextResponse.json(
      { error: "Failed to generate notebook content. Please try again." },
      { status: 500 }
    );
  }
}

export const maxDuration = 60;
