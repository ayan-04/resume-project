// src/components/JobInfoForm.tsx
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatExperienceLevel } from "@/lib/formatters";
import { ExperienceLevel } from "@prisma/client";
import { toast } from "sonner";
import { createJobInfo } from "@/features/jobInfos/actions";

// Zod schema
const jobInfoSchema = z.object({
  name: z.string().min(2, "Please enter a name (2+ characters)."),
  title: z.string().nullable(),
  // Provide a single message for invalid/missing selection in this Zod version
  experienceLevel: z.nativeEnum(ExperienceLevel, {
    message: "Select an experience level.",
  }),
  description: z.string().min(20, "Add more detail (20+ characters)."),
});

type JobInfoFormData = z.infer<typeof jobInfoSchema>;

export function JobInfoForm() {
  const form = useForm<JobInfoFormData>({
    resolver: zodResolver(jobInfoSchema),
    defaultValues: {
      name: "",
      title: null,
      description: "",
      experienceLevel: "junior",
    },
  });

  const description = form.watch("description") ?? "";
  const wordCount = description.trim() ? description.trim().split(/\s+/).length : 0;

  async function onSubmit(values: JobInfoFormData) {
    const result = await createJobInfo(values);
    if (result?.error) {
      toast.error(result.message);
    } else {
      toast.success("Job information saved successfully!");
    }
  }

  return (
    <Form {...form}>
      {/* pb-24 reserves space so the sticky footer never overlaps the content */}
      <form onSubmit={form.handleSubmit(onSubmit)} className="relative space-y-6 pb-24">
        {/* Name */}
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                Name <span className="text-destructive">*</span>
              </FormLabel>
              <FormControl>
                <Input {...field} placeholder="E.g., SWE interview prep – Backend focus" />
              </FormControl>
              <FormDescription>
                This name is for personal reference to identify this setup.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Title + Experience */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Job Title</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    value={field.value ?? ""}
                    onChange={(e) => field.onChange(e.target.value || null)}
                    placeholder="E.g., Software Engineer, Backend"
                  />
                </FormControl>
                <FormDescription>
                  Optional. Helps tailor keywords and guidance.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="experienceLevel"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Experience Level <span className="text-destructive">*</span>
                </FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select level" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {Object.values(ExperienceLevel).map((level) => (
                      <SelectItem key={level} value={level}>
                        {formatExperienceLevel(level)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormDescription>
                  Used to set difficulty, tone, and resume feedback depth.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Description */}
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                Description <span className="text-destructive">*</span>
              </FormLabel>
              <FormControl>
                {/* Fixed height, scrolls internally, no user-resize */}
                <Textarea
                  {...field}
                  className="h-72 sm:h-80 overflow-y-auto resize-none"
                  placeholder="Paste the full job description here..."
                />
              </FormControl>

              <div className="mt-1 flex items-center justify-between">
                <FormDescription>
                  The more detail provided, the better the AI features will perform.
                </FormDescription>
                <span className="text-xs text-muted-foreground">Word count: {wordCount}</span>
              </div>

              <FormMessage />
            </FormItem>
          )}
        />

        {/* Sticky submit footer */}
        <div className="sticky bottom-0 -mx-4 mt-2 border-t bg-background/80 px-4 py-3 backdrop-blur md:mx-0 md:rounded-b-lg">
          <div className="flex justify-center">
            <Button
              disabled={form.formState.isSubmitting}
              type="submit"
              className="min-w-[220px]"
            >
              {form.formState.isSubmitting ? "Saving…" : "Save Job Information"}
            </Button>
          </div>
        </div>
      </form>
    </Form>
  );
}
