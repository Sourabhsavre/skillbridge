import { UserButton } from "@clerk/nextjs";
import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { checkUserRole } from "../../actions";
import { Sparkles, GraduationCap, Award, Wallet, ArrowUpRight, Code, Terminal, Brain, ArrowRight } from "lucide-react";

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
    { title: "Next.js Authentication Integration", pay: "₹4,500", status: "In Progress", icon: Code, color: "text-blue-400 bg-blue-500/10" },
    { title: "Fix PostgreSQL Query Performance", pay: "₹6,000", status: "Applied", icon: Terminal, color: "text-green-400 bg-green-500/10" },
    { title: "Automate PDF Syllabus Parser using LLM", pay: "₹12,000", status: "Completed", icon: Brain, color: "text-purple-400 bg-purple-500/10" },
  ];

  return (
    <div className="min-h-screen bg-dark-bg text-text-primary font-sans relative">
      <div className="absolute top-0 left-1/4 -translate-x-1/2 w-[600px] h-[600px] bg-primary/10 rounded-full blur-[160px] pointer-events-none -z-10" />
      <div className="absolute bottom-0 right-1/4 translate-x-1/2 w-[600px] h-[600px] bg-accent/5 rounded-full blur-[160px] pointer-events-none -z-10" />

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
            <span className="ml-2 px-2.5 py-0.5 rounded-full bg-accent/10 border border-accent/20 text-[10px] font-bold text-accent tracking-wider uppercase">
              Student
            </span>
          </div>

          <div className="flex items-center gap-6">
            <span className="text-sm text-text-secondary hidden sm:inline">Hello, <span className="text-white font-medium">{user.firstName || "Student"}</span></span>
            <UserButton appearance={{ elements: { avatarBox: "w-10 h-10 border border-white/10" } }} />
          </div>
        </div>
      </header>

      {/* Dashboard Main Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-10">
          <div>
            <h1 className="font-heading font-black text-3xl sm:text-4xl text-white tracking-tight flex items-center gap-2">
              Welcome Back, {user.firstName || "Student"} <Sparkles className="w-6 h-6 text-accent animate-pulse" />
            </h1>
            <p className="text-text-secondary text-sm mt-1">
              Here is your learning and earning progress for today.
            </p>
          </div>
          <Link href="/projects" className="px-6 py-3 rounded-xl bg-accent text-black font-bold text-sm hover:shadow-lg hover:shadow-accent/20 transition-all flex items-center gap-1 cursor-pointer">
            Explore Micro-Projects <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          {/* Wallet */}
          <div className="bg-dark-card border border-white/5 rounded-3xl p-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-accent/5 rounded-full blur-2xl" />
            <Wallet className="w-8 h-8 text-accent mb-4" />
            <span className="text-[10px] text-text-secondary uppercase tracking-wider block">Wallet Balance</span>
            <span className="text-2xl font-heading font-black text-white">₹16,500</span>
          </div>

          {/* Learn Modules */}
          <div className="bg-dark-card border border-white/5 rounded-3xl p-6">
            <GraduationCap className="w-8 h-8 text-blue-400 mb-4" />
            <span className="text-[10px] text-text-secondary uppercase tracking-wider block">Completed Skills</span>
            <span className="text-2xl font-heading font-black text-white">4 Path Modules</span>
          </div>

          {/* Earnings */}
          <div className="bg-dark-card border border-white/5 rounded-3xl p-6">
            <Award className="w-8 h-8 text-purple-400 mb-4" />
            <span className="text-[10px] text-text-secondary uppercase tracking-wider block">Total Earnings</span>
            <span className="text-2xl font-heading font-black text-white">₹24,500</span>
          </div>

          {/* Projects Completed */}
          <div className="bg-dark-card border border-white/5 rounded-3xl p-6">
            <Code className="w-8 h-8 text-green-400 mb-4" />
            <span className="text-[10px] text-text-secondary uppercase tracking-wider block">Micro-Projects</span>
            <span className="text-2xl font-heading font-black text-white">3 Completed</span>
          </div>
        </div>

        {/* Live Marketplace Snippet & Activities */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Active Work */}
          <div className="lg:col-span-2 bg-dark-card border border-white/5 rounded-3xl p-8">
            <h3 className="font-heading font-bold text-xl text-white mb-6">Your Recent Projects</h3>
            <div className="space-y-4">
              {sampleActivities.map((act, i) => {
                const Icon = act.icon;
                return (
                  <div key={i} className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/5 hover:border-white/10 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${act.color}`}>
                        <Icon className="w-6 h-6" />
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold text-white">{act.title}</h4>
                        <span className="text-xs text-text-secondary">Payout: {act.pay}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`text-xs font-semibold px-3 py-1 rounded-full ${
                        act.status === "Completed"
                          ? "bg-green-500/10 text-green-400 border border-green-500/20"
                          : act.status === "In Progress"
                          ? "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                          : "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20"
                      }`}>
                        {act.status}
                      </span>
                      <button className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center text-white transition-colors cursor-pointer">
                        <ArrowUpRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-dark-card border border-white/5 rounded-3xl p-8 flex flex-col justify-between">
            <div>
              <h3 className="font-heading font-bold text-xl text-white mb-4">Recommended Pathway</h3>
              <p className="text-sm text-text-secondary mb-6 leading-relaxed">
                Continue learning <span className="text-white font-medium">Next.js APIs</span> to unlock projects paying up to ₹15,000/week.
              </p>
              <div className="p-4 rounded-2xl bg-primary/20 border border-primary/30 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center text-black font-black text-xs">
                  AI
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">Advanced AI Agent Integration</h4>
                  <span className="text-[10px] text-accent font-semibold">50% Completed</span>
                </div>
              </div>
            </div>
            <div className="flex flex-col gap-3 mt-8">
              <Link href="/skills/gap-analysis" className="w-full py-3.5 rounded-xl bg-accent/10 border border-accent/20 text-accent hover:bg-accent/20 text-sm font-semibold transition-all cursor-pointer flex items-center justify-center gap-2">
                <Sparkles className="w-4 h-4 text-accent animate-pulse" /> AI Syllabus Gap Analyzer
              </Link>
              <Link href="/student/understand" className="w-full py-3.5 rounded-xl bg-primary/30 border border-primary/50 text-accent hover:bg-primary/40 text-sm font-semibold transition-all cursor-pointer flex items-center justify-center gap-2">
                <Brain className="w-4 h-4 text-accent" /> Codebase Visualizer
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
