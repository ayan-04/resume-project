// src/app/app/job-infos/[jobInfoId]/questions/page.tsx
import prisma from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Loader2Icon } from "lucide-react";
import NewQuestionClient from "./_NewQuestionClient";

type QuestionsPageProps = {
  // Next 15: params is async and must be awaited
  params: Promise<{ jobInfoId: string }>;
};

export default async function QuestionsPage({ params }: QuestionsPageProps) {
  const { jobInfoId } = await params; // await required in App Router
  return (
    <Suspense
      fallback={
        <div className="h-screen-header flex items-center justify-center">
          <Loader2Icon className="animate-spin size-24" />
        </div>
      }
    >
      <SuspendedComponent jobInfoId={jobInfoId} />
    </Suspense>
  );
}

async function SuspendedComponent({ jobInfoId }: { jobInfoId: string }) {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;

  const jobInfo = await prisma.jobInfo.findUnique({
    where: { id: jobInfoId, userId },
    select: { id: true },
  });

  if (!jobInfo) return notFound();

  return (
    <div className="p-4">
      <NewQuestionClient jobInfoId={jobInfoId} />
    </div>
  );
}
