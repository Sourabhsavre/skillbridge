"use server";

import { db } from "@/utils/db";

export type RoleCheckResult = {
  role: "STUDENT" | "COMPANY" | "ADMIN" | null;
  onboardingCompleted: boolean;
};

export async function checkUserRole(clerkId: string): Promise<RoleCheckResult> {
  if (!clerkId) {
    return { role: null, onboardingCompleted: false };
  }

  // Check in User (Student) table
  const student = await db.user.findUnique({
    where: { clerkId },
  });

  if (student) {
    return { role: student.role, onboardingCompleted: true };
  }

  // Check in Company table
  const company = await db.company.findUnique({
    where: { clerkId },
  });

  if (company) {
    return { role: "COMPANY", onboardingCompleted: true };
  }

  return { role: null, onboardingCompleted: false };
}

export async function createStudentAction(data: {
  clerkId: string;
  name: string;
  email: string;
  college?: string;
  city?: string;
  bio?: string;
}) {
  return await db.user.create({
    data: {
      clerkId: data.clerkId,
      name: data.name,
      email: data.email,
      role: "STUDENT",
      college: data.college || null,
      city: data.city || null,
      bio: data.bio || null,
    },
  });
}

export async function createCompanyAction(data: {
  clerkId: string;
  name: string;
  industry: string;
  city: string;
}) {
  return await db.company.create({
    data: {
      clerkId: data.clerkId,
      name: data.name,
      industry: data.industry,
      city: data.city,
    },
  });
}
