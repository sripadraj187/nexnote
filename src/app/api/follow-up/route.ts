// ============================================================
// NoteAI — /api/follow-up route
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAIProvider } from "@/lib/ai/provider";
import { ProviderError } from "@/lib/ai/model";
import { generateNotebook } from "@/lib/ai/engine";
import { buildFollowUpRequest } from "@/lib/ai/followUp";
import { NotebookBlockSchema } from "@/lib/validation/schemas";
import { FollowUpAction } from "@/types/ai";

const RequestSchema = z.object({
  action: z.string().min(1),
  question: z.string().trim().min(1).max(10000),
  subject: z.enum([
    "mathematics", "physics", "chemistry", "biology",
    "computer_science", "economics", "history", "general",
  ]),
  answerMode: z.enum([
    "detailed", "short", "5_mark", "1_mark", "concept", "step_by_step", "exam",
  ]),
  blocks: z.array(NotebookBlockSchema),
  studentAnswer: z.string().optional(),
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

    const { action, question, subject, answerMode, blocks, studentAnswer } = parsed.data;

    const request = buildFollowUpRequest(
      action as FollowUpAction,
      question,
      subject,
      answerMode,
      blocks as never,
      studentAnswer
    );

    const customProvider = req.headers.get("x-ai-provider") || undefined;
    const customKey = req.headers.get("x-api-key") || undefined;

    const provider = getAIProvider(customProvider, customKey);
    const response = await generateNotebook(provider, request, req.signal);

    return NextResponse.json(response);
  } catch (error) {
    if (error instanceof ProviderError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("Follow-up API error:", error);
    return NextResponse.json(
      { error: "Failed to apply follow-up. Please try again." },
      { status: 500 }
    );
  }
}

export const maxDuration = 60;
