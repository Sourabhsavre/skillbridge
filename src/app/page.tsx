"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { Show, UserButton } from "@clerk/nextjs";
import { motion } from "framer-motion";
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
  ChevronRight,
  ShieldCheck,
  Zap,
  Globe
} from "lucide-react";

// Native intersection observer scroll count-up component
function CountUp({ end, suffix = "", duration = 1800 }: { end: number; suffix?: string; duration?: number }) {
  const [count, setCount] = useState(0);
  const elementRef = useRef<HTMLSpanElement>(null);
  const startedRef = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry.isIntersecting && !startedRef.current) {
          startedRef.current = true;
          let startTimestamp: number | null = null;
          const step = (timestamp: number) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            setCount(Math.floor(progress * end));
            if (progress < 1) {
              window.requestAnimationFrame(step);
            }
          };
          window.requestAnimationFrame(step);
        }
      },
      { threshold: 0.1 }
    );

    if (elementRef.current) {
      observer.observe(elementRef.current);
    }

    return () => observer.disconnect();
  }, [end, duration]);

  return (
    <span ref={elementRef} className="font-heading font-black">
      {count > 0 ? count.toLocaleString() : "0"}{suffix}
    </span>
  );
}

export default function Home() {
  const [activeTab, setActiveTab] = useState<"coding" | "programming" | "ai">("coding");

  // Stats Data
  const stats = [
    { label: "Active College Students", value: 12450, suffix: "+", icon: Users },
    { label: "Total Earned by Students (INR)", value: 1850000, suffix: "+", icon: Wallet },
    { label: "Verified Project Providers", value: 140, suffix: "+", icon: Briefcase },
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
    <div className="min-h-screen bg-black text-white font-sans relative overflow-x-hidden">
      {/* Subtle Animated Background Grid */}
      <div className="animated-grid -z-10" />

      {/* Header / Navbar */}
      <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-black/80 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded bg-[#00E676] text-black flex items-center justify-center font-black text-base">
              SB
            </div>
            <span className="font-heading font-black text-xl tracking-tight text-white uppercase">
              Skill<span className="text-[#00E676]">Bridge</span>
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-xs font-bold uppercase tracking-wider text-neutral-400">
            <a href="#how-it-works" className="hover:text-white transition-colors">How It Works</a>
            <a href="#skills" className="hover:text-white transition-colors">Skills</a>
            <a href="#projects" className="hover:text-white transition-colors">Explore Projects</a>
          </nav>

          <div className="flex items-center gap-4">
            <Show when="signed-in">
              <Link href="/dashboard-redirect" className="text-xs font-bold uppercase tracking-wider text-[#00E676] hover:text-[#00c867] transition-colors">
                Dashboard
              </Link>
              <UserButton appearance={{ elements: { avatarBox: "w-8 h-8 border border-white/15" } }} />
            </Show>
            <Show when="signed-out">
              <Link href="/sign-in" className="text-xs font-bold uppercase tracking-wider hover:text-white text-neutral-400 transition-colors">
                Sign In
              </Link>
              <Link href="/sign-up" className="btn-minimal-primary py-2 px-4">
                Start Earning
              </Link>
            </Show>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-20 text-center flex flex-col items-center">
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="badge-minimal mb-8"
        >
          <Sparkles className="w-3 h-3 text-[#00E676]" />
          <span>Interest-Based Micro-Project Platform</span>
        </motion.div>

        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="font-heading font-black text-6xl sm:text-8xl md:text-[92px] tracking-tighter text-white mb-6 uppercase leading-none"
        >
          Seekho. Banao.<br />
          <span className="text-[#00E676]">Kamao.</span>
        </motion.h1>

        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="max-w-xl mx-auto text-sm sm:text-base text-neutral-400 mb-12 leading-relaxed font-bold"
        >
          Build real micro-projects for verified companies, earn pocket money up to <span className="text-white underline decoration-[#00E676] decoration-2 underline-offset-4">₹50,000/mo</span>, and get hired directly from college.
        </motion.p>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="flex flex-col sm:flex-row gap-4 justify-center items-center w-full max-w-xs sm:max-w-md"
        >
          <Link href="/dashboard-redirect" className="btn-minimal-primary w-full sm:w-auto py-3.5 px-8">
            Get Started Now
          </Link>
          <a href="#projects" className="btn-minimal-ghost w-full sm:w-auto py-3.5 px-8">
            Explore Projects
          </a>
        </motion.div>
      </section>

      {/* Stats Bar */}
      <section className="border-y border-white/10 bg-black/60 relative overflow-hidden">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {stats.map((stat, i) => {
              const Icon = stat.icon;
              return (
                <div 
                  key={i} 
                  className="flex items-center gap-5 p-6 card-minimal bg-black"
                >
                  <div className="w-12 h-12 rounded bg-neutral-900 border border-white/10 flex items-center justify-center text-[#00E676]">
                    <Icon className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="font-heading font-black text-2xl tracking-tight text-white">
                      <CountUp end={stat.value} suffix={stat.suffix} />
                    </div>
                    <div className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider mt-0.5">{stat.label}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="text-center mb-16">
          <h2 className="font-heading font-black text-3xl sm:text-4xl text-white tracking-tight uppercase mb-4">
            How It Works
          </h2>
          <p className="max-w-lg mx-auto text-neutral-400 text-xs sm:text-sm font-bold">
            A simple 3-step loop that transforms your skills into direct financial earnings.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Step 1 */}
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="card-minimal p-8 flex flex-col justify-between"
          >
            <div>
              <div className="w-10 h-10 rounded bg-neutral-900 border border-white/10 flex items-center justify-center text-white font-bold mb-6">
                01
              </div>
              <h3 className="font-heading font-bold text-lg text-white mb-3 uppercase tracking-wide">
                Learn Practical Skills
              </h3>
              <p className="text-neutral-400 leading-relaxed text-xs font-semibold">
                Choose from curated pathways in Coding, Core Programming, or AI. Complete modules designed around current market demands.
              </p>
            </div>
          </motion.div>

          {/* Step 2 */}
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="card-minimal p-8 flex flex-col justify-between"
          >
            <div>
              <div className="w-10 h-10 rounded bg-neutral-900 border border-white/10 flex items-center justify-center text-[#00E676] font-bold mb-6">
                02
              </div>
              <h3 className="font-heading font-bold text-lg text-white mb-3 uppercase tracking-wide">
                Build Micro-Projects
              </h3>
              <p className="text-neutral-400 leading-relaxed text-xs font-semibold">
                Apply for small, focused projects (₹500 - ₹15,000) posted by companies. Build them, upload proof of work, and get verified feedback.
              </p>
            </div>
          </motion.div>

          {/* Step 3 */}
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="card-minimal p-8 flex flex-col justify-between"
          >
            <div>
              <div className="w-10 h-10 rounded bg-neutral-900 border border-white/10 flex items-center justify-center text-white font-bold mb-6">
                03
              </div>
              <h3 className="font-heading font-bold text-lg text-white mb-3 uppercase tracking-wide">
                Get Paid & Hired
              </h3>
              <p className="text-neutral-400 leading-relaxed text-xs font-semibold">
                Release money from escrow directly to your wallet. Build a verified proof-of-work portfolio that gets you directly matched with job opportunities.
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Skills Section */}
      <section id="skills" className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-24 bg-[#030303] border-y border-white/10 relative">
        <div className="text-center mb-12">
          <h2 className="font-heading font-black text-3xl sm:text-4xl text-white tracking-tight uppercase mb-4">
            Skills that Pay
          </h2>
          <p className="max-w-lg mx-auto text-neutral-400 text-xs font-bold">
            Explore demand and average payouts for verified skills modules.
          </p>
        </div>

        {/* Tab triggers */}
        <div className="flex justify-center gap-2 mb-12 max-w-xs mx-auto p-1 bg-black border border-white/10 rounded-sm">
          {(["coding", "programming", "ai"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-2 rounded-sm text-xs font-bold uppercase tracking-wider transition-all duration-200 cursor-pointer ${
                activeTab === tab 
                  ? "bg-[#00E676] text-black" 
                  : "text-neutral-400 hover:text-white"
              }`}
            >
              {tab === "ai" ? "AI & ML" : tab}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <motion.div
            key={activeTab + "-info"}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="badge-minimal mb-4">
              {skillsData[activeTab].badge}
            </div>
            <h3 className="font-heading font-bold text-2xl text-white uppercase tracking-tight mb-4">
              {skillsData[activeTab].title}
            </h3>
            <p className="text-neutral-400 text-sm mb-6 leading-relaxed font-semibold">
              {skillsData[activeTab].description}
            </p>
            <div className="flex items-center gap-2 text-xs text-white font-bold">
              <CheckCircle2 className="w-4.5 h-4.5 text-[#00E676]" /> Verified Badge awarded on completion
            </div>
          </motion.div>

          <motion.div
            key={activeTab + "-table"}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
            className="bg-black border border-white/10 rounded-sm p-6 space-y-4"
          >
            <div className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider grid grid-cols-3">
              <span>Skill Name</span>
              <span className="text-center">Demand</span>
              <span className="text-right">Avg Earning</span>
            </div>
            <hr className="border-white/10" />
            <div className="space-y-3">
              {skillsData[activeTab].items.map((skill, index) => (
                <div key={index} className="grid grid-cols-3 items-center text-xs font-bold py-1 border-b border-white/[0.04] last:border-0">
                  <span className="text-white">{skill.name}</span>
                  <span className="text-center">
                    <span className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-bold tracking-wide border ${
                      skill.demand === "Critical" || skill.demand === "High"
                        ? "bg-red-500/10 text-red-400 border-red-500/20" 
                        : "bg-blue-500/10 text-blue-400 border-blue-500/20"
                    }`}>
                      {skill.demand}
                    </span>
                  </span>
                  <span className="text-right text-[#00E676]">{skill.avgPay}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Featured Projects Section */}
      <section id="projects" className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-4">
          <div>
            <h2 className="font-heading font-black text-3xl sm:text-4xl text-white tracking-tight uppercase mb-4">
              Featured Micro-Projects
            </h2>
            <p className="text-neutral-400 text-xs sm:text-sm font-bold">
              Apply, complete in a few days, and earn instantly.
            </p>
          </div>
          <Link href="/projects" className="inline-flex items-center gap-1.5 text-xs text-[#00E676] font-bold hover:underline group uppercase tracking-wider">
            View Marketplace <ArrowRight className="w-4.5 h-4.5 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {featuredProjects.map((project, idx) => (
            <motion.div 
              key={project.id} 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.08 }}
              className="card-minimal p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider">{project.company}</span>
                  <span className="badge-minimal">
                    {project.matchScore}% Match
                  </span>
                </div>

                <h3 className="font-heading font-bold text-base text-white mb-3 uppercase group-hover:text-[#00E676] transition-colors">
                  {project.title}
                </h3>

                <div className="flex flex-wrap gap-1.5 mb-6">
                  {project.skills.map((skill, index) => (
                    <span 
                      key={index} 
                      className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${
                        project.category === "ai" 
                          ? "bg-purple-500/10 text-purple-300 border-purple-500/20"
                          : project.category === "coding"
                          ? "bg-blue-500/10 text-blue-300 border-blue-500/20"
                          : "bg-green-500/10 text-green-300 border-green-500/20"
                      }`}
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <hr className="border-white/10 mb-4" />
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[9px] text-neutral-400 uppercase tracking-wider block font-bold">Estimated Payout</span>
                    <span className="text-lg font-heading font-black text-white">{project.payout}</span>
                  </div>
                  <Link href="/projects" className="w-8 h-8 bg-neutral-900 border border-white/10 hover:bg-[#00E676] hover:text-black hover:border-transparent flex items-center justify-center text-white transition-colors cursor-pointer rounded-sm">
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center bg-[#030303] border border-white/10 rounded-sm mb-24 relative overflow-hidden">
        <div className="relative z-10 max-w-xl mx-auto">
          <TrendingUp className="w-10 h-10 text-[#00E676] mx-auto mb-6" />
          <h2 className="font-heading font-black text-3xl sm:text-4xl text-white tracking-tight uppercase mb-4">
            Turn Interest Into Income
          </h2>
          <p className="text-neutral-400 text-xs sm:text-sm mb-8 leading-relaxed font-semibold">
            Stop waiting for college placements. Build actual software projects, establish a verified reputation, and secure direct-hire opportunities now.
          </p>
          <Link href="/dashboard-redirect" className="btn-minimal-primary px-8 py-4 mx-auto w-fit">
            Apply As Student
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-black py-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-[#00E676] text-black flex items-center justify-center font-black text-xs">
              SB
            </div>
            <span className="font-heading font-black text-base text-white tracking-tight uppercase">SkillBridge</span>
          </div>

          <div className="text-[10px] text-neutral-500 font-bold uppercase tracking-wider">
            &copy; {new Date().getFullYear()} SkillBridge India. All rights reserved.
          </div>

          <div className="flex gap-6 text-[10px] text-neutral-400 font-bold uppercase tracking-wider">
            <a href="#" className="hover:text-white transition-colors">Privacy</a>
            <a href="#" className="hover:text-white transition-colors">Terms</a>
            <a href="#" className="hover:text-white transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
