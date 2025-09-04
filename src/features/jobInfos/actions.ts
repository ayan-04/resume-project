"use server";

import prisma from "@/lib/db";
import { authOptions } from "@/lib/auth";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ExperienceLevel } from "@prisma/client";

// Zod schema for validating the form data on the server
const jobInfoSchema = z.object({
  name: z.string().min(1, "Required"),
  title: z.string().nullable(),
  experienceLevel: z.nativeEnum(ExperienceLevel),
  description: z.string().min(1, "Required"),
});

export async function createJobInfo(formData: z.infer<typeof jobInfoSchema>) {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;

  if (!userId) {
    return { error: true, message: "You must be logged in to create a job." };
  }

  const result = jobInfoSchema.safeParse(formData);
  if (!result.success) {
    return { error: true, message: "Invalid form data." };
  }

  const { name, title, experienceLevel, description } = result.data;

  try {
    const newJobInfo = await prisma.jobInfo.create({
      data: { name, title, experienceLevel, description, userId },
    });

    revalidatePath("/app");
    redirect(`/app/job-infos/${newJobInfo.id}`);
  } catch (e: any) {
    if (e.digest?.startsWith("NEXT_REDIRECT")) throw e;
    console.error(e);
    return { error: true, message: "Failed to create job information." };
  }
}

/**
 * Delete a job description owned by the current user, then revalidate and redirect.
 */
export async function deleteJobInfo(jobInfoId: string) {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;

  if (!userId) {
    return { error: true, message: "Not authenticated." };
  }

  // Ensure record exists and belongs to the user
  const exists = await prisma.jobInfo.findUnique({
    where: { id: jobInfoId, userId },
    select: { id: true },
  });
  if (!exists) {
    return { error: true, message: "Record not found." };
  }

  try {
    await prisma.jobInfo.delete({ where: { id: jobInfoId } });
    revalidatePath("/app");
    redirect("/app");
  } catch (e: any) {
    if (e.digest?.startsWith("NEXT_REDIRECT")) throw e;
    console.error(e);
    return { error: true, message: "Failed to delete." };
  }
}
