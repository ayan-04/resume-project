import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import prisma from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import Link from "next/link";
import { ArrowLeft, ArrowRightIcon } from "lucide-react";
import { notFound } from "next/navigation";
import { formatExperienceLevel } from "@/lib/formatters";
import { Button } from "@/components/ui/button";
import { deleteJobInfo } from "@/features/jobInfos/actions";

const options = [
  {
    label: "Answer Technical Questions",
    description:
      "Challenge yourself with practice questions tailored to your job description.",
    href: "questions",
  },
  {
    label: "Refine Your Resume",
    description:
      "Get expert feedback on your resume and improve your chances of landing an interview.",
    href: "resume",
  },
];

type JobInfoPageProps = {
  params: Promise<{ jobInfoId: string }>;
};

export default async function JobInfoPage({ params }: JobInfoPageProps) {
  const { jobInfoId } = await params;

  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  const jobInfo = await getJobInfo(jobInfoId, userId);

  if (!jobInfo) return notFound();

  return (
    <div className="container my-8">
      {/* Top row: back + delete */}
      <div className="mb-6 flex items-center justify-between">
        <Link
          href="/app"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
          aria-label="Back to Dashboard"
        >
          <ArrowLeft className="h-4 w-4" />
          Dashboard
        </Link>

        {/* Delete via server action; redirects to /app on success */}
        <form action={async () => { "use server"; await deleteJobInfo(jobInfoId); }}>
          <Button type="submit" variant="destructive" size="sm">
            Delete
          </Button>
        </form>
      </div>

      {/* Header */}
      <header className="mx-auto max-w-5xl space-y-4">
        <div className="space-y-2">
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-foreground">
            {jobInfo.name}
          </h1>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">
              {formatExperienceLevel(jobInfo.experienceLevel)}
            </Badge>
            {jobInfo.title && <Badge variant="secondary">{jobInfo.title}</Badge>}
          </div>
        </div>
        <p className="text-muted-foreground line-clamp-4">{jobInfo.description}</p>
      </header>

      {/* Actions */}
      <section className="mx-auto mt-8 max-w-6xl">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {options.map((option) => (
            <Link
              key={option.href}
              href={`/app/job-infos/${jobInfoId}/${option.href}`}
              aria-label={option.label}
              className="group block h-full focus:outline-none"
            >
              <Card className="relative h-full min-h-[220px] overflow-hidden rounded-2xl border border-border/60 bg-card/60 backdrop-blur shadow-sm transition-all duration-200 hover:shadow-lg focus-visible:ring-2 focus-visible:ring-primary">
                <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-primary/40 via-primary to-primary/40" />
                <div className="p-5 sm:p-6 pr-16">
                  <CardHeader className="p-0 space-y-2">
                    <CardTitle className="text-xl leading-tight">
                      {option.label}
                    </CardTitle>
                    <CardDescription className="line-clamp-3">
                      {option.description}
                    </CardDescription>
                  </CardHeader>
                </div>
                <div className="absolute right-4 top-1/2 -translate-y-1/2">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border/60 bg-background/70 transition-transform duration-200 group-hover:translate-x-1">
                    <ArrowRightIcon className="size-5 text-foreground/80" />
                  </span>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

async function getJobInfo(id: string, userId?: string) {
  if (!userId) return null;
  return prisma.jobInfo.findUnique({
    where: { id, userId },
  });
}
