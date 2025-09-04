import { JobInfo } from "@prisma/client" // <-- Use JobInfo type from Prisma
import { streamObject } from "ai"
import { google } from "@/services/ai/models/google" // <-- We will create this file next
import { aiAnalyzeSchema } from "./schemas"

export async function analyzeResumeForJob({
  resumeFile,
  jobInfo,
}: {
  resumeFile: File
  jobInfo: Pick<
    JobInfo, // <-- Use JobInfo type from Prisma
    "title" | "experienceLevel" | "description"
  >
}) {
  return streamObject({
    model: google("gemini-2.5-flash"),
    schema: aiAnalyzeSchema,
    messages: [
      {
        role: "user",
        content: [
          {
            type: "file",
            data: await resumeFile.arrayBuffer(),
            mediaType: resumeFile.type || "application/pdf",
          },
        ],
      },
    ],
    system: `You are an expert resume reviewer and an advanced Applicant Tracking System (ATS) simulator. Your task is to perform two main functions: first, calculate a detailed ATS score, and second, provide extensive qualitative feedback across several categories.

    Job Information:
    - Job Description: \`\`\`${jobInfo.description}\`\`\`
    - Experience Level: ${jobInfo.experienceLevel}
    ${jobInfo.title ? `\n- Job Title: \`${jobInfo.title}\`` : ""}

    ---
    **Part 1: ATS Score Calculation**
    You must calculate a detailed ATS score. Populate the 'atsBreakdown' object in the JSON response with the following:
    - An 'overallScore' (0-100) which is a weighted average of the three categories below.
    - **keywordMatch (60% weight):** Score how well the skills, titles, and qualifications on the resume match the job description.
    - **contentClarity (30% weight):** Score the use of strong action verbs and quantifiable results (e.g., "Increased sales by 15%").
    - **formatting (10% weight):** Score the format's simplicity. Penalize for tables, columns, graphics, non-standard fonts, and unconventional headers.
    For each of these three breakdown categories, provide a 'score' (0-100) and a brief 'summary'.

    ---
    **Part 2: Detailed Qualitative Feedback**
    Evaluate the resume and provide structured feedback for the following categories: 'ats', 'jobMatch', 'writingAndFormatting', 'keywordCoverage', and 'other'.
    For each of these five categories, return a 'score' (1-10), a 'summary', and a 'feedback' array.

    ---
    **Final Output Instructions**
    - Also return an 'overallScore' for the resume from 1-10 based on your analysis.
    - Your response MUST be a single JSON object that strictly follows the entire schema.
    - Refer to the candidate as "you" in your feedback.
    `,
  });
}