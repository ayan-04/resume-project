import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import prisma from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { JobInfo } from "@prisma/client";
import Link from "next/link";
import { ArrowRightIcon, PlusIcon } from "lucide-react";
import { JobInfoForm } from "@/components/JobInfoForm";
import { formatExperienceLevel } from "@/lib/formatters";
import { redirect } from "next/navigation"; // top of file

export default async function AppPage() {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;

  if (!userId) {
    return <div>Please sign in to view this page.</div>;
  }

  const jobInfos = await getJobInfos(userId);
if (jobInfos.length === 0) {
  redirect("/app/job-infos/new");
}

  return (
    <div className="container my-6">
      {/* Top bar: centered heading with button right */}
      <div className="mb-8 grid grid-cols-1 sm:grid-cols-3 items-center gap-3">
        <h1 className="sm:col-start-2 text-center text-4xl font-bold tracking-tight text-foreground">
          Select a job description
        </h1>
        <div className="sm:col-start-3 justify-self-center sm:justify-self-end">
          <Button asChild className="gap-2">
            <Link href="/app/job-infos/new">
              <PlusIcon className="size-4" />
              Create Job Description
            </Link>
          </Button>
        </div>
      </div>

      {/* Cards area centered with max width */}
      <div className="mx-auto max-w-5xl grid grid-cols-1 lg:grid-cols-2 gap-6 has-hover:*:not-hover:opacity-70">
        {jobInfos.map((jobInfo) => (
          <Link
            className="hover:scale-[1.02] transition-[transform_opacity]"
            href={`/app/job-infos/${jobInfo.id}`}
            key={jobInfo.id}
          >
            <Card className="h-full">
              <div className="flex items-center justify-between h-full">
                <div className="space-y-4 h-full">
                  <CardHeader>
                    <CardTitle className="text-lg">{jobInfo.name}</CardTitle>
                  </CardHeader>
                  <CardContent className="text-muted-foreground line-clamp-3">
                    {jobInfo.description}
                  </CardContent>
                  <CardFooter className="flex gap-2">
                    <Badge variant="outline">
                      {formatExperienceLevel(jobInfo.experienceLevel)}
                    </Badge>
                    {jobInfo.title && (
                      <Badge variant="outline">{jobInfo.title}</Badge>
                    )}
                  </CardFooter>
                </div>
                <CardContent>
                  <ArrowRightIcon className="size-6" />
                </CardContent>
              </div>
            </Card>
          </Link>
        ))}

        <Link className="transition-opacity" href="/app/job-infos/new">
          <Card className="h-full flex items-center justify-center border-dashed border-3 bg-transparent hover:border-primary/50 transition-colors shadow-none">
            <div className="text-lg flex items-center gap-2">
              <PlusIcon className="size-6" />
              New Job Description
            </div>
          </Card>
        </Link>
      </div>
    </div>
  );
}

function NoJobInfos() {
  return (
    <div className="container my-4 max-w-5xl">
      <h1 className="text-3xl md:text-4xl lg:text-5xl mb-4">
        Welcome to PrepAI
      </h1>
      <p className="text-muted-foreground mb-8">
        To get started, enter information about the type of job you are wanting to apply for.
      </p>
      <Card>
        <CardContent>
          <JobInfoForm />
        </CardContent>
      </Card>
    </div>
  );
}

async function getJobInfos(userId: string): Promise<JobInfo[]> {
  return prisma.jobInfo.findMany({
    where: { userId },
    orderBy: { updatedAt: "desc" },
  });
}
