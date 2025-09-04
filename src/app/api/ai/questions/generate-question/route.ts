// src/app/api/ai/questions/generate-question/route.ts
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/db";
import { z } from "zod";
import { generateAiQuestion } from "@/services/ai/questions";
import { QuestionDifficulty } from "@prisma/client";

export const runtime = "nodejs";            // keep Prisma on Node runtime
export const maxDuration = 30;              // optional: avoid early timeouts

const schema = z.object({
  prompt: z.nativeEnum(QuestionDifficulty),
  jobInfoId: z.string().min(1),
});

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    const userId = session?.user?.id;
    if (!userId) return new Response("You are not logged in", { status: 401 });

    const body = await req.json();
    const result = schema.safeParse(body);
    if (!result.success) return new Response("Invalid request", { status: 400 });

    const { prompt: difficulty, jobInfoId } = result.data;

    const jobInfo = await prisma.jobInfo.findUnique({
      where: { id: jobInfoId, userId },
    });
    if (!jobInfo) return new Response("You do not have permission to do this", { status: 403 });

    const previousQuestions = await prisma.question.findMany({
      where: { jobInfoId },
      orderBy: { createdAt: "asc" },
    });

    // generateAiQuestion uses onFinish to persist; do not consume the stream here
    const streamResult = await generateAiQuestion({
      previousQuestions,
      jobInfo,
      difficulty,
      jobInfoId,
    });

    return streamResult.toTextStreamResponse();
  } catch (error) {
    console.error(error);
    return new Response("An unexpected error occurred", { status: 500 });
  }
}
