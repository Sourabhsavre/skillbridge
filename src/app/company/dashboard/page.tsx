import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { checkUserRole } from "../../actions";
import { getCompanyDashboardData } from "../../actions/projects";
import { CompanyDashboardView } from "./CompanyDashboardView";

export default async function CompanyDashboardPage() {
  const user = await currentUser();

  if (!user) {
    redirect("/sign-in");
  }

  const { role, onboardingCompleted } = await checkUserRole(user.id);
  if (!onboardingCompleted || role !== "COMPANY") {
    redirect("/dashboard-redirect");
  }

  const dashboardData = await getCompanyDashboardData();

  return (
    <CompanyDashboardView 
      initialData={dashboardData} 
      userFirstName={user.firstName || "Recruiter"} 
    />
  );
}
