"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Show, UserButton } from "@clerk/nextjs";
import { 
  ArrowRight, 
  Code, 
  Cpu, 
  Layers, 
  Wallet, 
  Users, 
  Briefcase, 
  CheckCircle2, 
  Sparkles, 
  ArrowUpRight,
  TrendingUp,
  ChevronRight
} from "lucide-react";

export default function Home() {
  const [activeTab, setActiveTab] = useState<"coding" | "programming" | "ai">("coding");

  // Stats Data
  const stats = [
    { label: "Active College Students", value: "12,450+", icon: Users },
    { label: "Total Earned by Students", value: "₹18,50,000+", icon: Wallet },
    { label: "Verified Project Providers", value: "140+", icon: Briefcase },
  ];

  // Skills Tab Data
  const skillsData = {
    coding: {
      title: "Development & Coding",
      description: "Build production-ready web apps, responsive UI, APIs, and mobile applications.",
      badge: "In Demand",
      items: [
        { name: "React / Next.js", demand: "High", avgPay: "₹15k - ₹40k/mo" },
        { name: "Node.js & Express", demand: "Medium", avgPay: "₹12k - ₹30k/mo" },
        { name: "Full-Stack Development", demand: "Critical", avgPay: "₹25k - ₹60k/mo" },
        { name: "Tailwind CSS & Frontend", demand: "High", avgPay: "₹8k - ₹20k/mo" },
      ]
    },
    programming: {
      title: "Core Programming & DSA",
      description: "Master clean code, data structures, algorithms, and backend systems architecture.",
      badge: "High Reward",
      items: [
        { name: "Data Structures (Java/C++)", demand: "Core", avgPay: "Mentorship-Ready" },
        { name: "Python Scripting", demand: "High", avgPay: "₹10k - ₹25k/mo" },
        { name: "System Design basics", demand: "High", avgPay: "₹20k - ₹45k/mo" },
        { name: "SQL & Database Design", demand: "Medium", avgPay: "₹10k - ₹20k/mo" },
      ]
    },
    ai: {
      title: "Artificial Intelligence & ML",
      description: "Integrate LLMs, engineer high-performing prompts, and train machine learning models.",
      badge: "Future Ready",
      items: [
        { name: "AI Agent Integration", demand: "Critical", avgPay: "₹30k - ₹70k/mo" },
        { name: "Prompt Engineering", demand: "Medium", avgPay: "₹5k - ₹15k/mo" },
        { name: "PyTorch & ML Models", demand: "High", avgPay: "₹25k - ₹55k/mo" },
        { name: "OpenAI / Gemini APIs", demand: "Critical", avgPay: "₹15k - ₹35k/mo" },
      ]
    }
  };

  // Projects Data
  const featuredProjects = [
    {
      id: "proj-1",
      title: "Next.js Authentication Integration",
      company: "Indore Tech Ventures",
      payout: "₹4,500",
      duration: "5 days",
      difficulty: "Intermediate",
      matchScore: 94,
      skills: ["Next.js", "TypeScript", "Clerk Auth"],
      category: "coding"
    },
    {
      id: "proj-2",
      title: "Automate PDF Syllabus Parser using LLM",
      company: "EduSphere Solutions",
      payout: "₹12,000",
      duration: "10 days",
      difficulty: "Advanced",
      matchScore: 88,
      skills: ["Python", "Gemini API", "LangChain"],
      category: "ai"
    },
    {
      id: "proj-3",
      title: "Fix PostgreSQL Query Performance Bottlenecks",
      company: "ScaleGrid Inc",
      payout: "₹6,000",
      duration: "3 days",
      difficulty: "Advanced",
      matchScore: 76,
      skills: ["PostgreSQL", "Database Tuning"],
      category: "programming"
    }
  ];

  return (
    <div className="min-h-screen bg-dark-bg text-text-primary overflow-x-hidden font-sans">
      {/* Decorative background glow elements */}
      <div className="absolute top-0 left-1/4 -translate-x-1/2 w-[600px] h-[600px] bg-primary/20 rounded-full blur-[160px] pointer-events-none -z-10" />
      <div className="absolute top-[20%] right-0 w-[500px] h-[500px] bg-accent/5 rounded-full blur-[140px] pointer-events-none -z-10" />
      <div className="absolute bottom-[20%] left-0 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[140px] pointer-events-none -z-10" />

      {/* Header / Navbar */}
      <header className="sticky top-0 z-50 w-full border-b border-white/5 bg-dark-bg/75 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary to-accent flex items-center justify-center font-heading font-black text-xl text-black shadow-lg shadow-accent/10">
              SB
            </div>
            <span className="font-heading font-bold text-2xl tracking-tight text-white">
              Skill<span className="text-accent">Bridge</span>
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-text-secondary">
            <a href="#how-it-works" className="hover:text-white transition-colors duration-200">How It Works</a>
            <a href="#skills" className="hover:text-white transition-colors duration-200">Skills</a>
            <a href="#projects" className="hover:text-white transition-colors duration-200">Explore Projects</a>
            <a href="#about" className="hover:text-white transition-colors duration-200">Partnership</a>
          </nav>

          <div className="flex items-center gap-6">
            <Show when="signed-in">
              <Link href="/dashboard-redirect" className="text-sm font-semibold text-accent hover:text-accent/80 transition-colors duration-200">
                Dashboard
              </Link>
              <UserButton appearance={{ elements: { avatarBox: "w-9 h-9 border border-white/10" } }} />
            </Show>
            <Show when="signed-out">
              <Link href="/sign-in" className="text-sm font-medium hover:text-white transition-colors duration-200">
                Sign In
              </Link>
              <Link href="/sign-up" className="relative group overflow-hidden px-5 py-2.5 rounded-xl bg-accent text-black font-semibold text-sm transition-all duration-300 hover:shadow-lg hover:shadow-accent/20 cursor-pointer">
                <span className="relative z-10 flex items-center gap-1">
                  Start Earning <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            </Show>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16 md:pt-32 md:pb-24 text-center">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs sm:text-sm text-accent mb-8 shadow-inner animate-pulse">
          <Sparkles className="w-4 h-4" />
          <span>India&apos;s First Interest-Based Micro-Project Platform</span>
        </div>

        <h1 className="font-heading font-extrabold text-4xl sm:text-6xl md:text-8xl tracking-tight text-white mb-6 leading-none max-w-5xl mx-auto">
          Seekho. Banao.<br />
          <span className="bg-gradient-to-r from-accent to-green-400 bg-clip-text text-transparent drop-shadow-[0_0_30px_rgba(0,230,118,0.2)]">
            Kamao.
          </span>
        </h1>

        <p className="max-w-2xl mx-auto text-base sm:text-lg md:text-xl text-text-secondary mb-10 leading-relaxed">
          Skip generic courses. Build real micro-projects for verified companies, earn pocket money up to <span className="text-white font-semibold">₹50,000/mo</span>, and get hired directly from college.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center max-w-md mx-auto">
          <Link href="/dashboard-redirect" className="w-full sm:w-auto px-8 py-4 rounded-xl bg-accent text-black font-bold text-base transition-all duration-300 hover:shadow-xl hover:shadow-accent/20 cursor-pointer flex items-center justify-center gap-2 group text-center">
            Get Started Now <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
          </Link>
          <a href="#projects" className="w-full sm:w-auto px-8 py-4 rounded-xl bg-white/5 border border-white/10 text-white font-semibold text-base transition-all duration-300 hover:bg-white/10 cursor-pointer text-center">
            Explore Micro-Projects
          </a>
        </div>
      </section>

      {/* Live Stats Bar */}
      <section className="border-y border-white/5 bg-dark-card/30 backdrop-blur-sm relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {stats.map((stat, i) => {
              const Icon = stat.icon;
              return (
                <div key={i} className="flex items-center gap-5 p-4 rounded-2xl transition-all duration-300 hover:bg-white/5">
                  <div className="w-14 h-14 rounded-2xl bg-primary/30 border border-primary/20 flex items-center justify-center text-accent">
                    <Icon className="w-7 h-7" />
                  </div>
                  <div>
                    <div className="font-heading font-black text-3xl sm:text-4xl text-white tracking-tight">{stat.value}</div>
                    <div className="text-sm text-text-secondary font-medium">{stat.label}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-32">
        <div className="text-center mb-16 md:mb-24">
          <h2 className="font-heading font-black text-3xl sm:text-5xl text-white tracking-tight mb-4">
            How SkillBridge Works
          </h2>
          <p className="max-w-lg mx-auto text-text-secondary text-base sm:text-lg">
            A simple 3-step loop that transforms your skills into direct financial earnings.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
          {/* Connector Line (Desktop) */}
          <div className="hidden md:block absolute top-1/2 left-0 right-0 h-0.5 bg-gradient-to-r from-primary/20 via-accent/30 to-primary/20 -translate-y-12 -z-10" />

          {/* Step 1 */}
          <div className="bg-dark-card/50 border border-white/5 rounded-3xl p-8 transition-all duration-300 hover:border-primary hover:translate-y-[-4px]">
            <div className="w-12 h-12 rounded-xl bg-primary/20 border border-primary/30 flex items-center justify-center text-white font-bold mb-6">
              01
            </div>
            <h3 className="font-heading font-bold text-xl text-white mb-3 flex items-center gap-2">
              <BookOpenIcon /> Learn In Demand Skills
            </h3>
            <p className="text-text-secondary leading-relaxed text-sm">
              Choose from curated pathways in Coding, Core Programming, or AI. Complete practical modules designed directly around current market demands.
            </p>
          </div>

          {/* Step 2 */}
          <div className="bg-dark-card/50 border border-white/5 rounded-3xl p-8 transition-all duration-300 hover:border-accent hover:translate-y-[-4px] relative">
            <div className="absolute top-4 right-4 px-2.5 py-0.5 rounded-full bg-accent/10 border border-accent/20 text-[10px] font-semibold text-accent flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> Live Escrow
            </div>
            <div className="w-12 h-12 rounded-xl bg-accent/20 border border-accent/30 flex items-center justify-center text-accent font-bold mb-6">
              02
            </div>
            <h3 className="font-heading font-bold text-xl text-white mb-3">
              Build Micro-Projects
            </h3>
            <p className="text-text-secondary leading-relaxed text-sm">
              Apply for small, focused projects (₹500 - ₹15,000) posted by verified companies. Build them, upload proof of work, and get verified feedback.
            </p>
          </div>

          {/* Step 3 */}
          <div className="bg-dark-card/50 border border-white/5 rounded-3xl p-8 transition-all duration-300 hover:border-primary hover:translate-y-[-4px]">
            <div className="w-12 h-12 rounded-xl bg-primary/20 border border-primary/30 flex items-center justify-center text-white font-bold mb-6">
              03
            </div>
            <h3 className="font-heading font-bold text-xl text-white mb-3">
              Get Paid & Hired
            </h3>
            <p className="text-text-secondary leading-relaxed text-sm">
              Release money from escrow directly to your wallet. Build a verified proof-of-work portfolio that gets you directly matched with premium job opportunities.
            </p>
          </div>
        </div>
      </section>

      {/* Skills Section */}
      <section id="skills" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-32 bg-dark-card/20 border border-white/5 rounded-3xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-accent/5 rounded-full blur-[100px] pointer-events-none" />

        <div className="text-center mb-12">
          <h2 className="font-heading font-black text-3xl sm:text-5xl text-white tracking-tight mb-4">
            Skills that Pay
          </h2>
          <p className="max-w-lg mx-auto text-text-secondary text-base">
            Click on categories to see what skills are high in demand and what they pay.
          </p>
        </div>

        {/* Tab triggers */}
        <div className="flex justify-center gap-4 mb-12 max-w-sm mx-auto p-1.5 bg-dark-bg/80 border border-white/5 rounded-2xl">
          {(["coding", "programming", "ai"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 capitalize cursor-pointer ${
                activeTab === tab 
                  ? "bg-primary text-white shadow-lg" 
                  : "text-text-secondary hover:text-white"
              }`}
            >
              {tab === "ai" ? "AI & ML" : tab}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div>
            <div className="inline-block px-3 py-1 rounded-full bg-accent/10 border border-accent/20 text-xs font-semibold text-accent mb-4">
              {skillsData[activeTab].badge}
            </div>
            <h3 className="font-heading font-bold text-2xl sm:text-3xl text-white mb-4">
              {skillsData[activeTab].title}
            </h3>
            <p className="text-text-secondary leading-relaxed mb-6">
              {skillsData[activeTab].description}
            </p>
            <div className="flex items-center gap-2 text-sm text-white font-semibold">
              <CheckCircle2 className="w-5 h-5 text-accent" /> Verified Badge awarded on completion
            </div>
          </div>

          <div className="bg-dark-card border border-white/10 rounded-2xl p-6 space-y-4">
            <div className="text-xs font-bold text-text-secondary uppercase tracking-wider grid grid-cols-3">
              <span>Skill Name</span>
              <span className="text-center">Demand Level</span>
              <span className="text-right">Average Earning</span>
            </div>
            <hr className="border-white/5" />
            {skillsData[activeTab].items.map((skill, index) => (
              <div key={index} className="grid grid-cols-3 items-center text-sm font-medium py-1">
                <span className="text-white">{skill.name}</span>
                <span className="text-center">
                  <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                    skill.demand === "Critical" || skill.demand === "High"
                      ? "bg-red-500/10 text-red-400 border border-red-500/20" 
                      : "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                  }`}>
                    {skill.demand}
                  </span>
                </span>
                <span className="text-right text-accent font-semibold">{skill.avgPay}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Projects Section */}
      <section id="projects" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-32">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12">
          <div>
            <h2 className="font-heading font-black text-3xl sm:text-5xl text-white tracking-tight mb-4">
              Featured Micro-Projects
            </h2>
            <p className="text-text-secondary text-base">
              Apply, complete in a few days, and earn instantly.
            </p>
          </div>
          <button className="mt-4 md:mt-0 inline-flex items-center gap-2 text-accent font-semibold hover:underline cursor-pointer group text-sm">
            View Marketplace <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {featuredProjects.map((project) => (
            <div 
              key={project.id} 
              className="bg-dark-card border border-white/5 hover:border-white/20 rounded-3xl p-6 transition-all duration-300 flex flex-col justify-between hover:shadow-xl hover:shadow-primary/5"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs text-text-secondary font-medium">{project.company}</span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-accent bg-accent/10 px-2 py-0.5 rounded-md">
                    <Sparkles className="w-3.5 h-3.5" /> {project.matchScore}% Match
                  </span>
                </div>

                <h3 className="font-heading font-bold text-lg text-white mb-3 hover:text-accent transition-colors duration-200">
                  {project.title}
                </h3>

                <div className="flex flex-wrap gap-1.5 mb-6">
                  {project.skills.map((skill, index) => (
                    <span 
                      key={index} 
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                        project.category === "ai" 
                          ? "bg-purple-500/10 text-purple-300 border border-purple-500/20"
                          : project.category === "coding"
                          ? "bg-blue-500/10 text-blue-300 border border-blue-500/20"
                          : "bg-green-500/10 text-green-300 border border-green-500/20"
                      }`}
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <hr className="border-white/5 mb-4" />
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-text-secondary uppercase tracking-wider block">Estimated Payout</span>
                    <span className="text-xl font-heading font-black text-white">{project.payout}</span>
                  </div>
                  <button className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 hover:bg-accent hover:text-black hover:border-transparent flex items-center justify-center text-white transition-all duration-300 cursor-pointer">
                    <ArrowUpRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 text-center bg-gradient-to-tr from-primary/40 to-dark-card border border-white/10 rounded-[2.5rem] relative overflow-hidden mb-20">
        <div className="absolute -top-10 -left-10 w-40 h-40 bg-accent/10 rounded-full blur-[60px] pointer-events-none" />
        <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-primary/20 rounded-full blur-[60px] pointer-events-none" />

        <div className="relative z-10 max-w-2xl mx-auto">
          <TrendingUp className="w-12 h-12 text-accent mx-auto mb-6" />
          <h2 className="font-heading font-black text-3xl sm:text-5xl text-white tracking-tight mb-4">
            Turn Interest Into Income
          </h2>
          <p className="text-text-secondary text-base sm:text-lg mb-8 leading-relaxed">
            Stop waiting for college placements. Build actual software projects, establish a verified reputation, and secure direct-hire opportunities now.
          </p>
          <Link href="/dashboard-redirect" className="px-8 py-4 rounded-xl bg-accent text-black font-bold text-base transition-all duration-300 hover:shadow-xl hover:shadow-accent/20 cursor-pointer flex items-center justify-center gap-2 mx-auto group w-fit text-center">
            Apply As Student <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 bg-dark-bg/40 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-primary to-accent flex items-center justify-center font-heading font-black text-sm text-black">
              SB
            </div>
            <span className="font-heading font-bold text-lg text-white">SkillBridge</span>
          </div>

          <div className="text-sm text-text-secondary">
            &copy; {new Date().getFullYear()} SkillBridge India. All rights reserved.
          </div>

          <div className="flex gap-6 text-sm text-text-secondary font-medium">
            <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-white transition-colors">Terms of Use</a>
            <a href="#" className="hover:text-white transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

// Custom Helper Icons
function BookOpenIcon() {
  return (
    <svg 
      className="w-5 h-5 text-accent" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2.5" 
      viewBox="0 0 24 24" 
      xmlns="http://www.w3.org/2000/svg"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
    </svg>
  );
}
