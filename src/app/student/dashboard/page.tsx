import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { checkUserRole } from "../../actions";
import { SidebarLayout } from "@/components/SidebarLayout";
import { 
  Sparkles, 
  GraduationCap, 
  Award, 
  Wallet, 
  ArrowUpRight, 
  Code, 
  Terminal, 
  Brain, 
  ArrowRight, 
  BookOpen, 
  Compass, 
  ChevronRight 
} from "lucide-react";

export default async function StudentDashboardPage() {
  const user = await currentUser();

  if (!user) {
    redirect("/sign-in");
  }

  const { role, onboardingCompleted } = await checkUserRole(user.id);
  if (!onboardingCompleted || role !== "STUDENT") {
    redirect("/dashboard-redirect");
  }

  const sampleActivities = [
    { title: "Next.js Authentication Integration", pay: "₹4,500", status: "In Progress", icon: Code, color: "text-blue-400 border-blue-500/20" },
    { title: "Fix PostgreSQL Query Performance", pay: "₹6,000", status: "Applied", icon: Terminal, color: "text-amber-400 border-amber-500/20" },
    { title: "Automate PDF Syllabus Parser using LLM", pay: "₹12,000", status: "Completed", icon: Brain, color: "text-emerald-400 border-emerald-500/20" },
  ];

  return (
    <SidebarLayout role="STUDENT">
      {/* Dashboard Main Area */}
      <div className="space-y-10">
        
        {/* Welcome Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-b border-white/10 pb-8">
          <div>
            <div className="badge-minimal mb-3">
              <Sparkles className="w-3 h-3 animate-pulse" />
              <span>Workspace Dashboard</span>
            </div>
            <h1 className="font-heading font-black text-3xl sm:text-4xl text-white uppercase tracking-tight">
              Welcome, {user.firstName || "Student"}
            </h1>
            <p className="text-neutral-400 text-xs sm:text-sm mt-1 max-w-xl font-bold">
              Track your learning milestones, manage active micro-project submissions, and watch your earnings grow.
            </p>
          </div>
          <Link href="/projects" className="btn-minimal-primary py-3 px-6">
            Explore Projects
          </Link>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Wallet */}
          <div className="card-minimal p-6 flex flex-col justify-between h-36">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-neutral-400 uppercase tracking-wider font-bold">Wallet Balance</span>
              <Wallet className="w-4 h-4 text-[#00E676]" />
            </div>
            <span className="text-3xl font-heading font-black text-white mt-4 block">₹16,500</span>
          </div>

          {/* Learn Modules */}
          <div className="card-minimal p-6 flex flex-col justify-between h-36">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-neutral-400 uppercase tracking-wider font-bold">Completed Skills</span>
              <GraduationCap className="w-4 h-4 text-neutral-400" />
            </div>
            <span className="text-3xl font-heading font-black text-white mt-4 block">4 Modules</span>
          </div>

          {/* Earnings */}
          <div className="card-minimal p-6 flex flex-col justify-between h-36">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-neutral-400 uppercase tracking-wider font-bold">Total Earnings</span>
              <Award className="w-4 h-4 text-neutral-400" />
            </div>
            <span className="text-3xl font-heading font-black text-white mt-4 block">₹24,500</span>
          </div>

          {/* Projects Completed */}
          <div className="card-minimal p-6 flex flex-col justify-between h-36">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-neutral-400 uppercase tracking-wider font-bold">Micro-Projects</span>
              <Code className="w-4 h-4 text-[#00E676]" />
            </div>
            <span className="text-3xl font-heading font-black text-white mt-4 block">3 Done</span>
          </div>
        </div>

        {/* Live Marketplace Snippet & Activities */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Recent Projects list */}
          <div className="lg:col-span-2 card-minimal p-6 sm:p-8 space-y-6">
            <h3 className="font-heading font-bold text-lg text-white uppercase tracking-wide flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#00E676]" /> 
              <span>Recent Projects</span>
            </h3>
            <div className="space-y-3">
              {sampleActivities.map((act, i) => {
                const Icon = act.icon;
                return (
                  <div key={i} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 rounded-sm bg-neutral-900/35 border border-white/5 hover:border-white/10 transition-colors gap-4">
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded border border-white/10 flex items-center justify-center shrink-0 bg-black`}>
                        <Icon className="w-5 h-5 text-neutral-400" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-white uppercase tracking-wide leading-snug">{act.title}</h4>
                        <span className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider mt-0.5 block">Payout: <strong className="text-[#00E676]">{act.pay}</strong></span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end border-t border-white/5 sm:border-t-0 pt-3 sm:pt-0">
                      <span className={`text-[9px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                        act.status === "Completed"
                          ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                          : act.status === "In Progress"
                          ? "bg-blue-500/10 text-blue-400 border-blue-500/20"
                          : "bg-amber-500/10 text-amber-400 border-amber-500/20"
                      }`}>
                        {act.status}
                      </span>
                      <Link href="/projects" className="w-8 h-8 rounded border border-white/10 hover:bg-[#00E676] hover:text-black hover:border-transparent flex items-center justify-center text-white transition-colors cursor-pointer bg-black">
                        <ArrowUpRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="card-minimal p-6 sm:p-8 flex flex-col justify-between">
            <div className="space-y-4">
              <h3 className="font-heading font-bold text-lg text-white uppercase tracking-wide flex items-center gap-2">
                <Compass className="w-4 h-4 text-[#00E676]" />
                <span>Recommended</span>
              </h3>
              <p className="text-xs text-neutral-400 leading-relaxed font-semibold">
                Continue learning <span className="text-white">Next.js APIs</span> to unlock projects paying up to ₹15,000/week.
              </p>
              <div className="p-4 rounded-sm bg-neutral-900 border border-white/10 flex items-center gap-3.5">
                <div className="w-8 h-8 rounded bg-[#00E676] flex items-center justify-center text-black font-heading font-black text-[10px]">
                  AI
                </div>
                <div>
                  <h4 className="text-[10px] font-bold text-white uppercase tracking-wider">Advanced AI Integration</h4>
                  <span className="text-[9px] text-[#00E676] font-bold block mt-0.5">50% Completed</span>
                </div>
              </div>
            </div>
            <div className="flex flex-col gap-3 mt-8">
              <Link href="/skills/gap-analysis" className="btn-minimal-ghost w-full py-3">
                <Sparkles className="w-3.5 h-3.5 text-[#00E676]" />
                <span>AI Gap Analyzer</span>
              </Link>
              <Link href="/student/understand" className="btn-minimal-ghost w-full py-3">
                <Brain className="w-3.5 h-3.5" />
                <span>Codebase Visualizer</span>
              </Link>
            </div>
          </div>
        </div>

      </div>
    </SidebarLayout>
  );
}
