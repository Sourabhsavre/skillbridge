import React from "react";
import { UserButton } from "@clerk/nextjs";
import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { checkUserRole } from "@/app/actions";
import { getMarketplaceData } from "@/app/actions/projects";
import { ProjectsMarketplace } from "./ProjectsMarketplace";
import Link from "next/link";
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
    <div className="min-h-screen bg-dark-bg text-text-primary font-sans relative">
      {/* Background radial gradients for glassmorphism vibes */}
      <div className="absolute top-0 left-1/4 -translate-x-1/2 w-[600px] h-[600px] bg-primary/10 rounded-full blur-[160px] pointer-events-none -z-10" />
      <div className="absolute bottom-0 right-1/4 translate-x-1/2 w-[600px] h-[600px] bg-accent/5 rounded-full blur-[160px] pointer-events-none -z-10" />

      {/* Main Header */}
      <header className="sticky top-0 z-50 w-full border-b border-white/5 bg-dark-bg/75 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <Link href="/student/dashboard" className="flex items-center gap-2 cursor-pointer">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary to-accent flex items-center justify-center font-heading font-black text-xl text-black shadow-lg shadow-accent/10">
              SB
            </div>
            <span className="font-heading font-bold text-2xl tracking-tight text-white">
              Skill<span className="text-accent">Bridge</span>
            </span>
          </Link>

          <div className="flex items-center gap-6">
            <Link 
              href="/student/dashboard" 
              className="text-sm font-semibold text-text-secondary hover:text-white transition-colors cursor-pointer"
            >
              Dashboard
            </Link>
            <span className="text-sm text-accent font-bold hidden sm:inline">
              Marketplace
            </span>
            <UserButton appearance={{ elements: { avatarBox: "w-10 h-10 border border-white/10" } }} />
          </div>
        </div>
      </header>

      {/* Main Body Grid */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        
        {/* Banner Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-10">
          <div>
            <h1 className="font-heading font-black text-3xl sm:text-4xl text-white tracking-tight flex items-center gap-2">
              Project Marketplace <Sparkles className="w-6 h-6 text-accent animate-pulse" />
            </h1>
            <p className="text-text-secondary text-sm mt-1">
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
        
      </main>
    </div>
  );
}
