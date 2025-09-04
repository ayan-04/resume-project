// src/services/ai/questions.ts
import { JobInfo, Question, QuestionDifficulty } from "@prisma/client";
import { CoreMessage, streamText } from "ai";
import { google } from "./models/google";
import prisma from "@/lib/db";

/**
 * Streams a single interview question and saves the final text after streaming finishes.
 * Uses onFinish to persist without consuming the stream server-side.
 */
export function generateAiQuestion({
  jobInfo,
  previousQuestions,
  difficulty,
  jobInfoId,
}: {
  jobInfo: Pick<JobInfo, "title" | "description" | "experienceLevel">;
  previousQuestions: Pick<Question, "text" | "difficulty">[];
  difficulty: QuestionDifficulty;
  jobInfoId: string;
}) {
  const previousMessages = previousQuestions.flatMap(
    (q) =>
      [
        { role: "user", content: q.difficulty },
        { role: "assistant", content: q.text },
      ] satisfies CoreMessage[]
  );

  return streamText({
    model: google("gemini-2.5-flash"),
    messages: [
      ...previousMessages,
      { role: "user", content: difficulty },
    ],
    system: `You are an AI assistant that creates technical interview questions tailored to a specific job role. Your task is to generate one realistic and relevant technical question that matches the skill requirements of the job and aligns with the difficulty level provided by the user.

    Job Information:
    - Job Description: \`${jobInfo.description}\`
    - Experience Level: \`${jobInfo.experienceLevel}\`
    ${jobInfo.title ? `\n- Job Title: \`${jobInfo.title}\`` : ""}

    Guidelines:
    - The question must reflect the skills and technologies mentioned in the job description.
    - Ensure the question is appropriately scoped for the specified experience level.
    - Return only the question, clearly formatted in markdown. Do not include the answer.
    - Do not repeat previous questions.`,
    async onFinish({ text }: { text: string }) {
      await prisma.question.create({
        data: { text, jobInfoId, difficulty },
      });
    },
  });
}

/**
 * Streams structured feedback for a candidate's answer. Keeps the instruction as a system
 * message and sends both the original question and the candidate answer in the user turn.
 */
export function generateAiQuestionFeedback({
  question,
  answer,
}: {
  question: string;
  answer: string;
}) {
  return streamText({
    model: google("gemini-1.5-flash"),
    messages: [
      {
        role: "system",
        content: `You are an expert technical interviewer. Your job is to evaluate the candidate's answer to a technical interview question.

Instructions:
- Review the candidate's answer.
- Assign a rating from 1 to 10.
- Provide concise, constructive feedback on what was done well and what could be improved.
- Include a full correct answer in the output.

Output Format (strictly follow this structure):
## Feedback (Rating: <Your rating from 1 to 10>/10)
<Your written feedback as markdown>
---
## Correct Answer
<The full correct answer as markdown>`,
      },
      {
        role: "user",
        content: `Original Question:
${question}

Candidate Answer:
${answer}`,
      },
    ],
  });
}
