// src/app/app/job-infos/new/page.tsx
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
// IMPORTANT: named import because JobInfoForm is not a default export
import { JobInfoForm } from "@/components/JobInfoForm";

export default function NewJobInfoPage() {
  return (
    // Center the form horizontally and vertically with a readable max width
    <div className="container min-h-[calc(100vh-4rem)] flex items-center justify-center py-10 sm:py-12">
      <div className="w-full max-w-3xl mx-auto">
        <div className="mb-6">
          <Button asChild variant="ghost" size="sm" className="gap-2">
            <Link href="/app">
              <ArrowLeft className="h-4 w-4" />
              Dashboard
            </Link>
          </Button>
        </div>

        <Card className="rounded-2xl shadow-lg ring-1 ring-border/60">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Create New Job Description</CardTitle>
          </CardHeader>
          <CardContent>
            <JobInfoForm />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
