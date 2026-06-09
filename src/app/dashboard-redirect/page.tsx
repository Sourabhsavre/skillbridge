import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { checkUserRole } from "../actions";

export default async function DashboardRedirectPage() {
  const { userId } = await auth();

  if (!userId) {
    redirect("/sign-in");
  }

  const { role, onboardingCompleted } = await checkUserRole(userId);

  if (onboardingCompleted) {
    if (role === "STUDENT" || role === "ADMIN") {
      redirect("/student/dashboard");
    } else if (role === "COMPANY") {
      redirect("/company/dashboard");
    }
  }

  // If role is null or onboarding is not completed, go to onboarding page
  redirect("/onboarding");
}
