"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserButton, useUser } from "@clerk/nextjs";
import { 
  Home, 
  Compass, 
  Sparkles, 
  Brain, 
  Briefcase, 
  Menu, 
  X, 
  Award,
  ChevronRight
} from "lucide-react";

interface SidebarLayoutProps {
  children: React.ReactNode;
  role: "STUDENT" | "COMPANY";
}

export function SidebarLayout({ children, role }: SidebarLayoutProps) {
  const pathname = usePathname();
  const { user } = useUser();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Define navigation items based on role
  const studentNavItems = [
    { name: "Dashboard", href: "/student/dashboard", icon: Home },
    { name: "Marketplace", href: "/projects", icon: Compass },
    { name: "Gap Analyzer", href: "/skills/gap-analysis", icon: Sparkles },
    { name: "Visualizer", href: "/student/understand", icon: Brain },
  ];

  const companyNavItems = [
    { name: "Dashboard", href: "/company/dashboard", icon: Briefcase },
  ];

  const navItems = role === "STUDENT" ? studentNavItems : companyNavItems;

  return (
    <div className="min-h-screen bg-black text-white flex flex-col md:flex-row relative">
      {/* Background Animated Grid Overlay */}
      <div className="absolute inset-0 animated-grid -z-10" />

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-black border-r border-white/10 shrink-0 sticky top-0 h-screen z-20">
        {/* Brand */}
        <div className="h-20 border-b border-white/10 px-6 flex items-center gap-3">
          <div className="w-8 h-8 rounded bg-primary text-black flex items-center justify-center font-black text-base">
            SB
          </div>
          <div className="flex flex-col">
            <span className="font-heading font-black text-lg tracking-tight leading-none">
              Skill<span className="text-primary">Bridge</span>
            </span>
            <span className="text-[9px] font-bold text-neutral-500 uppercase tracking-widest mt-1">
              {role} CONSOLE
            </span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-6 space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center justify-between px-4 py-3 rounded-[2px] transition-all group font-bold text-xs uppercase tracking-wider ${
                  isActive 
                    ? "bg-white/5 border-l-2 border-primary text-white" 
                    : "text-neutral-400 hover:text-white hover:bg-white/[0.02] border-l-2 border-transparent"
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 transition-colors ${isActive ? "text-primary" : "text-neutral-400 group-hover:text-white"}`} />
                  <span>{item.name}</span>
                </div>
                <ChevronRight className={`w-3.5 h-3.5 opacity-0 transition-opacity ${isActive ? "opacity-100 text-primary" : "group-hover:opacity-40"}`} />
              </Link>
            );
          })}
        </nav>

        {/* User Info / Clerk Profile */}
        <div className="border-t border-white/10 p-4 flex items-center justify-between gap-3 bg-white/[0.01]">
          <div className="flex items-center gap-3 min-w-0">
            <UserButton appearance={{ elements: { avatarBox: "w-8 h-8 border border-white/15" } }} />
            <div className="flex flex-col min-w-0">
              <span className="text-xs font-bold truncate">{user?.fullName || user?.firstName || "Account"}</span>
              <span className="text-[10px] text-neutral-500 truncate">{user?.primaryEmailAddress?.emailAddress}</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <header className="md:hidden h-16 border-b border-white/10 px-4 flex items-center justify-between bg-black/90 backdrop-blur-md sticky top-0 z-30">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded bg-primary text-black flex items-center justify-center font-black text-sm">
            SB
          </div>
          <span className="font-heading font-black text-lg tracking-tight">
            Skill<span className="text-primary">Bridge</span>
          </span>
        </Link>
        <div className="flex items-center gap-3">
          <UserButton appearance={{ elements: { avatarBox: "w-7 h-7 border border-white/15" } }} />
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-1.5 border border-white/10 rounded-[2px] hover:bg-white/5 transition-colors"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 top-16 bg-black z-20 flex flex-col border-b border-white/10">
          <nav className="flex-1 p-6 space-y-3">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-4 px-5 py-4 rounded-[2px] transition-all font-bold text-sm uppercase tracking-wider ${
                    isActive 
                      ? "bg-white/5 border-l-2 border-primary text-white" 
                      : "text-neutral-400 hover:text-white"
                  }`}
                >
                  <Icon className={`w-5 h-5 ${isActive ? "text-primary" : "text-neutral-400"}`} />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      )}

      {/* Main Page Area */}
      <div className="flex-1 flex flex-col min-w-0 bg-black">
        <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
          {children}
        </main>
      </div>
    </div>
  );
}
