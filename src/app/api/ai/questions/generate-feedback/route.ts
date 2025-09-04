// src/app/api/ai/questions/generate-feedback/route.ts

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/db";
import { z } from "zod";
import { generateAiQuestionFeedback } from "@/services/ai/questions";

export const runtime = "nodejs";          // ensures Prisma runs on Node runtime [5]
export const maxDuration = 30;            // optional: avoid early timeouts on long streams [5]

// CHANGED: schema now accepts either raw `question` text OR a `questionId` (or both), and `answer`
// For backward compatibility, `prompt` is still accepted as an alias of `answer`. [5]
const schema = z.object({
  question: z.string().optional(),
  questionId: z.string().optional(),
  answer: z.string().optional(),
  prompt: z.string().optional(),          // legacy alias for answer [5]
}).refine(
  (d) => (d.answer ?? d.prompt)?.trim(),
  { message: "Missing answer (answer/prompt)" }
);

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    const userId = session?.user?.id;
    if (!userId) {
      return new Response("You are not logged in", { status: 401 }); // session required [5]
    }

    const body = await req.json();
    const result = schema.safeParse(body);
    if (!result.success) {
      return new Response("Invalid request", { status: 400 }); // schema validation [5]
    }

    const { question, questionId } = result.data;
    const answer = (result.data.answer ?? result.data.prompt)!.trim(); // normalized answer [5]

    // Resolve the question text:
    // - If questionId is provided, load and authorize against the current user. [5]
    // - Else, use the raw `question` text from the request. [5]
    let questionText: string | null = null;

    if (questionId) {
      const q = await prisma.question.findUnique({
        where: { id: questionId },
        include: { jobInfo: true },
      });
      if (!q || q.jobInfo.userId !== userId) {
        return new Response("You do not have permission to do this", { status: 403 }); // authz [5]
      }
      questionText = q.text; // fetched and authorized [5]
    } else if (question && question.trim()) {
      questionText = question.trim(); // raw question text path [5]
    }

    if (!questionText) {
      return new Response("Missing question (question or questionId)", { status: 400 }); // guard [5]
    }

    // Stream feedback as plain text; client should read ReadableStream chunks. [5]
    const res = generateAiQuestionFeedback({
      question: questionText,
      answer,
    }); // service returns a StreamTextResult [5]

    // CHANGED: return text stream response for Option A (plain text protocol). [5][1]
    return res.toTextStreamResponse();
  } catch (error) {
    console.error(error);
    return new Response("An unexpected error occurred", { status: 500 }); // error guard [5]
  }
}
