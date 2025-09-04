import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/db";
import { analyzeResumeForJob } from "@/services/ai/resumes/ai";

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;

  if (!userId) {
    return new Response("You are not logged in", { status: 401 });
  }

  const formData = await req.formData();
  const resumeFile = formData.get("resumeFile") as File;
  const jobInfoId = formData.get("jobInfoId") as string;

  if (!resumeFile || !jobInfoId) {
    return new Response("Invalid request", { status: 400 });
  }

  // Security check: Ensure the user owns the job info they are analyzing against
  const jobInfo = await prisma.jobInfo.findUnique({
    where: { id: jobInfoId, userId: userId },
  });

  if (!jobInfo) {
    return new Response("You do not have permission to do this", {
      status: 403,
    });
  }

  // Call the AI function
  const res = await analyzeResumeForJob({
    resumeFile,
    jobInfo,
  });

  return res.toTextStreamResponse();
}