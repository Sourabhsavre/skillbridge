import { UserButton } from "@clerk/nextjs";
import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { checkUserRole } from "../../actions";
import { Sparkles, Briefcase, PlusCircle, CheckSquare, Search, ArrowUpRight, Plus } from "lucide-react";

export default async function CompanyDashboardPage() {
  const user = await currentUser();

  if (!user) {
    redirect("/sign-in");
  }

  const { role, onboardingCompleted } = await checkUserRole(user.id);
  if (!onboardingCompleted || role !== "COMPANY") {
    redirect("/dashboard-redirect");
  }

  const activeProjects = [
    { title: "Next.js Authentication Integration", applicants: 8, status: "OPEN", budget: "₹4,500" },
    { title: "Design High Fidelity Landing Page", applicants: 14, status: "IN_PROGRESS", budget: "₹8,000" },
    { title: "Python Script for CSV Data Migration", applicants: 3, status: "OPEN", budget: "₹3,500" },
  ];

  return (
    <div className="min-h-screen bg-dark-bg text-text-primary font-sans relative">
      <div className="absolute top-0 right-1/4 translate-x-1/2 w-[600px] h-[600px] bg-primary/10 rounded-full blur-[160px] pointer-events-none -z-10" />
      <div className="absolute bottom-0 left-1/4 -translate-x-1/2 w-[600px] h-[600px] bg-accent/5 rounded-full blur-[160px] pointer-events-none -z-10" />

      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b border-white/5 bg-dark-bg/75 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary to-accent flex items-center justify-center font-heading font-black text-xl text-black shadow-lg shadow-accent/10">
              SB
            </div>
            <span className="font-heading font-bold text-2xl tracking-tight text-white">
              Skill<span className="text-accent">Bridge</span>
            </span>
            <span className="ml-2 px-2.5 py-0.5 rounded-full bg-primary/20 border border-primary/30 text-[10px] font-bold text-primary-light text-white tracking-wider uppercase">
              Company
            </span>
          </div>

          <div className="flex items-center gap-6">
            <span className="text-sm text-text-secondary hidden sm:inline">Hello, <span className="text-white font-medium">{user.firstName || "Recruiter"}</span></span>
            <UserButton appearance={{ elements: { avatarBox: "w-10 h-10 border border-white/10" } }} />
          </div>
        </div>
      </header>

      {/* Dashboard Main Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-10">
          <div>
            <h1 className="font-heading font-black text-3xl sm:text-4xl text-white tracking-tight flex items-center gap-2">
              Company Console <Sparkles className="w-6 h-6 text-accent animate-pulse" />
            </h1>
            <p className="text-text-secondary text-sm mt-1">
              Post real-world tasks, hire talent, and track project outputs.
            </p>
          </div>
          <button className="px-6 py-3 rounded-xl bg-accent text-black font-bold text-sm hover:shadow-lg hover:shadow-accent/20 transition-all flex items-center gap-1 cursor-pointer">
            <Plus className="w-4 h-4" /> Create Micro-Project
          </button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          {/* Active Jobs */}
          <div className="bg-dark-card border border-white/5 rounded-3xl p-6">
            <Briefcase className="w-8 h-8 text-accent mb-4" />
            <span className="text-[10px] text-text-secondary uppercase tracking-wider block">Active Tasks</span>
            <span className="text-2xl font-heading font-black text-white">3 Live</span>
          </div>

          {/* Pending Submissions */}
          <div className="bg-dark-card border border-white/5 rounded-3xl p-6">
            <CheckSquare className="w-8 h-8 text-blue-400 mb-4" />
            <span className="text-[10px] text-text-secondary uppercase tracking-wider block">Submissions Pending</span>
            <span className="text-2xl font-heading font-black text-white">4 Submissions</span>
          </div>

          {/* Total Budget Spent */}
          <div className="bg-dark-card border border-white/5 rounded-3xl p-6">
            <PlusCircle className="w-8 h-8 text-purple-400 mb-4" />
            <span className="text-[10px] text-text-secondary uppercase tracking-wider block">Escrow Funded</span>
            <span className="text-2xl font-heading font-black text-white">₹16,000</span>
          </div>

          {/* Total Hired */}
          <div className="bg-dark-card border border-white/5 rounded-3xl p-6">
            <Search className="w-8 h-8 text-green-400 mb-4" />
            <span className="text-[10px] text-text-secondary uppercase tracking-wider block">Talent Hired</span>
            <span className="text-2xl font-heading font-black text-white">12 Students</span>
          </div>
        </div>

        {/* Projects Table */}
        <div className="bg-dark-card border border-white/5 rounded-3xl p-8">
          <h3 className="font-heading font-bold text-xl text-white mb-6">Your Posted Micro-Projects</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-white/5 text-text-secondary text-xs uppercase tracking-wider font-bold">
                  <th className="pb-4">Project Title</th>
                  <th className="pb-4 text-center">Status</th>
                  <th className="pb-4 text-center">Applicants</th>
                  <th className="pb-4 text-right">Budget</th>
                  <th className="pb-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {activeProjects.map((proj, i) => (
                  <tr key={i} className="hover:bg-white/[0.02] transition-colors">
                    <td className="py-4 font-semibold text-white">{proj.title}</td>
                    <td className="py-4 text-center">
                      <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        proj.status === "OPEN"
                          ? "bg-green-500/10 text-green-400 border border-green-500/20"
                          : "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                      }`}>
                        {proj.status}
                      </span>
                    </td>
                    <td className="py-4 text-center text-text-secondary font-medium">{proj.applicants} applied</td>
                    <td className="py-4 text-right text-accent font-semibold">{proj.budget}</td>
                    <td className="py-4 text-right">
                      <button className="inline-flex items-center gap-1 text-xs text-accent hover:underline font-semibold cursor-pointer">
                        Manage <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
