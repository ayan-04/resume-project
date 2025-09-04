import { Suspense } from "react";
import { Loader2Icon } from "lucide-react";
import { ResumePageClient } from "./_client";

type ResumePageProps = {
  // The params prop is a Promise
  params: Promise<{ jobInfoId: string }>;
};

export default async function ResumePage({ params }: ResumePageProps) {
  // Add `await` here to resolve the promise
  const { jobInfoId } = await params;

  return (
    <div className="container py-4 space-y-4 h-full flex flex-col items-start">
      <Suspense
        fallback={<Loader2Icon className="animate-spin size-24 m-auto" />}
      >
        {/* Now you can safely pass jobInfoId as a string */}
        <ResumePageClient jobInfoId={jobInfoId} />
      </Suspense>
    </div>
  );
}