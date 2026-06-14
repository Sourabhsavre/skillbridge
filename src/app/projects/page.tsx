import React from "react";
import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { checkUserRole } from "@/app/actions";
import { getMarketplaceData } from "@/app/actions/projects";
import { ProjectsMarketplace } from "./ProjectsMarketplace";
import { SidebarLayout } from "@/components/SidebarLayout";
import { Sparkles } from "lucide-react";

export default async function ProjectsPage() {
  const user = await currentUser();

  if (!user) {
    redirect("/sign-in");
  }

  const { role, onboardingCompleted } = await checkUserRole(user.id);
  if (!onboardingCompleted) {
    redirect("/dashboard-redirect");
  }

  // Fetch projects data, user skills, and skill pools from DB/seeds
  const { projects, studentSkills, allSkills } = await getMarketplaceData();

  return (
    <SidebarLayout role="STUDENT">
      <div className="space-y-10">
        
        {/* Banner Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/10 pb-8">
          <div>
            <div className="badge-minimal mb-3">
              <Sparkles className="w-3 h-3 animate-pulse" />
              <span>marketplace console</span>
            </div>
            <h1 className="font-heading font-black text-3xl sm:text-4xl text-white uppercase tracking-tight">
              Project Marketplace
            </h1>
            <p className="text-neutral-400 text-xs sm:text-sm mt-1 font-bold">
              Select or customize your skills to calculate dynamic AI match ratings.
            </p>
          </div>
        </div>

        {/* Dynamic client component filtering / marketplace */}
        <ProjectsMarketplace 
          initialProjects={projects} 
          initialStudentSkills={studentSkills} 
          allSkills={allSkills} 
        />
        
      </div>
    </SidebarLayout>
  );
}
