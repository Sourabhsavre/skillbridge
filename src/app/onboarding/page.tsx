"use client";

import React, { useState, useEffect } from "react";
import { useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { createStudentAction, createCompanyAction } from "../actions";
import { Sparkles, Users, Briefcase, ChevronRight, Loader2, Compass, Home } from "lucide-react";
import Link from "next/link";

export default function OnboardingPage() {
  const { user, isLoaded } = useUser();
  const router = useRouter();
  
  const [role, setRole] = useState<"STUDENT" | "COMPANY" | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Student Form State
  const [studentForm, setStudentForm] = useState({
    name: "",
    email: "",
    college: "",
    city: "",
    bio: "",
  });

  // Company Form State
  const [companyForm, setCompanyForm] = useState({
    name: "",
    industry: "",
    city: "",
  });

  // Autofill from Clerk
  useEffect(() => {
    if (isLoaded && user) {
      setStudentForm((prev) => ({
        ...prev,
        name: user.fullName || "",
        email: user.primaryEmailAddress?.emailAddress || "",
      }));
      setCompanyForm((prev) => ({
        ...prev,
        name: user.fullName ? `${user.fullName}'s Company` : "",
      }));
    }
  }, [user, isLoaded]);

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-black text-white flex flex-col justify-center items-center relative">
        <div className="absolute inset-0 animated-grid -z-10" />
        <Loader2 className="w-6 h-6 text-[#00E676] animate-spin mb-4" />
        <span className="text-neutral-400 text-xs font-bold uppercase tracking-wider">Setting up experience...</span>
      </div>
    );
  }

  const handleStudentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setIsSubmitting(true);
    setError(null);

    try {
      await createStudentAction({
        clerkId: user.id,
        name: studentForm.name,
        email: studentForm.email,
        college: studentForm.college,
        city: studentForm.city,
        bio: studentForm.bio,
      });
      router.push("/student/dashboard");
    } catch (err: any) {
      setError(err.message || "Failed to create profile. Please try again.");
      setIsSubmitting(false);
    }
  };

  const handleCompanySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setIsSubmitting(true);
    setError(null);

    try {
      await createCompanyAction({
        clerkId: user.id,
        name: companyForm.name,
        industry: companyForm.industry,
        city: companyForm.city,
      });
      router.push("/company/dashboard");
    } catch (err: any) {
      setError(err.message || "Failed to create company. Please try again.");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col justify-center items-center relative px-4 py-12">
      {/* Subtle Animated Background Grid */}
      <div className="absolute inset-0 animated-grid -z-10" />

      <div className="max-w-xl w-full relative">
        {/* Header */}
        <div className="text-center mb-10 flex flex-col items-center">
          <div className="badge-minimal mb-6">
            <Sparkles className="w-3 h-3 animate-pulse" />
            <span>Setup Account</span>
          </div>
          <h1 className="font-heading font-black text-3xl text-white uppercase tracking-tight">
            Welcome to SkillBridge
          </h1>
          <p className="text-neutral-400 text-xs mt-2 font-bold uppercase tracking-wider">
            Let us know who you are to customize your dashboard.
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-sm bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-bold uppercase tracking-wider text-center">
            {error}
          </div>
        )}

        {/* Step 1: Role Selection */}
        {role === null ? (
          <div className="space-y-6">
            <div className="text-center font-heading font-bold text-xs text-neutral-400 uppercase tracking-widest mb-2">
              Choose your profile type
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {/* Student Option */}
              <button
                onClick={() => setRole("STUDENT")}
                className="group card-minimal bg-black p-8 text-left cursor-pointer flex flex-col items-start gap-4"
              >
                <div className="w-12 h-12 rounded bg-neutral-900 border border-white/10 flex items-center justify-center text-[#00E676] group-hover:border-[#00E676]/40 transition-colors">
                  <Users className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-heading font-bold text-lg text-white uppercase tracking-wide">
                    I am a Student
                  </h3>
                  <p className="text-xs text-neutral-400 mt-2 leading-relaxed font-semibold">
                    Learn in-demand skills, complete micro-projects, and build a verified portfolio to earn pocket money.
                  </p>
                </div>
                <div className="mt-4 flex items-center gap-1.5 text-xs text-[#00E676] font-bold uppercase tracking-wider opacity-0 group-hover:opacity-100 transition-opacity">
                  <span>Continue</span> 
                  <ChevronRight className="w-3.5 h-3.5" />
                </div>
              </button>

              {/* Company Option */}
              <button
                onClick={() => setRole("COMPANY")}
                className="group card-minimal bg-black p-8 text-left cursor-pointer flex flex-col items-start gap-4"
              >
                <div className="w-12 h-12 rounded bg-neutral-900 border border-white/10 flex items-center justify-center text-white group-hover:border-[#00E676]/40 transition-colors">
                  <Briefcase className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-heading font-bold text-lg text-white uppercase tracking-wide">
                    I am a Company
                  </h3>
                  <p className="text-xs text-neutral-400 mt-2 leading-relaxed font-semibold">
                    Post real-world micro-projects, review student submissions, and source talented candidates based on verified skills.
                  </p>
                </div>
                <div className="mt-4 flex items-center gap-1.5 text-xs text-[#00E676] font-bold uppercase tracking-wider opacity-0 group-hover:opacity-100 transition-opacity">
                  <span>Continue</span> 
                  <ChevronRight className="w-3.5 h-3.5" />
                </div>
              </button>
            </div>
          </div>
        ) : (
          /* Step 2: Details Form */
          <div className="card-minimal bg-black p-8 relative">
            <button
              onClick={() => setRole(null)}
              className="absolute top-6 right-6 btn-minimal-ghost py-1 px-3 text-[10px]"
            >
              Back
            </button>

            <h2 className="font-heading font-bold text-base text-white mb-6 uppercase tracking-wide flex items-center gap-2 border-b border-white/10 pb-4">
              {role === "STUDENT" ? (
                <>
                  <Users className="w-4.5 h-4.5 text-[#00E676]" /> 
                  <span>Student Details</span>
                </>
              ) : (
                <>
                  <Briefcase className="w-4.5 h-4.5 text-[#00E676]" /> 
                  <span>Company Details</span>
                </>
              )}
            </h2>

            {role === "STUDENT" ? (
              <form onSubmit={handleStudentSubmit} className="space-y-5">
                <div>
                  <label className="block text-[9px] font-bold text-neutral-400 uppercase tracking-wider mb-2">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={studentForm.name}
                    onChange={(e) => setStudentForm({ ...studentForm, name: e.target.value })}
                    className="input-minimal text-xs py-2 font-semibold"
                    placeholder="Enter your full name"
                  />
                </div>

                <div>
                  <label className="block text-[9px] font-bold text-neutral-400 uppercase tracking-wider mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    readOnly
                    value={studentForm.email}
                    className="input-minimal text-xs py-2 font-semibold !border-white/5 text-neutral-500 cursor-not-allowed"
                    placeholder="your-email@domain.com"
                  />
                </div>

                <div>
                  <label className="block text-[9px] font-bold text-neutral-400 uppercase tracking-wider mb-2">
                    College / University
                  </label>
                  <input
                    type="text"
                    required
                    value={studentForm.college}
                    onChange={(e) => setStudentForm({ ...studentForm, college: e.target.value })}
                    className="input-minimal text-xs py-2 font-semibold"
                    placeholder="e.g., IIT Bombay, VIT Vellore"
                  />
                </div>

                <div>
                  <label className="block text-[9px] font-bold text-neutral-400 uppercase tracking-wider mb-2">
                    City
                  </label>
                  <input
                    type="text"
                    required
                    value={studentForm.city}
                    onChange={(e) => setStudentForm({ ...studentForm, city: e.target.value })}
                    className="input-minimal text-xs py-2 font-semibold"
                    placeholder="e.g., Mumbai, Bangalore"
                  />
                </div>

                <div>
                  <label className="block text-[9px] font-bold text-neutral-400 uppercase tracking-wider mb-2">
                    Bio / About You
                  </label>
                  <textarea
                    value={studentForm.bio}
                    onChange={(e) => setStudentForm({ ...studentForm, bio: e.target.value })}
                    className="w-full bg-transparent border border-white/10 rounded-sm px-4 py-3 text-xs text-white focus:outline-none focus:border-[#00E676]/40 min-h-[100px] font-sans font-semibold resize-y"
                    placeholder="Describe your interests, coding experience, or learning goals..."
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full btn-minimal-primary py-3.5"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4.5 h-4.5 animate-spin mr-1.5" /> <span>Setting up Profile...</span>
                    </>
                  ) : (
                    <>
                      <span>Complete Setup & Enter</span> 
                      <ChevronRight className="w-4.5 h-4.5 ml-1" />
                    </>
                  )}
                </button>
              </form>
            ) : (
              <form onSubmit={handleCompanySubmit} className="space-y-5">
                <div>
                  <label className="block text-[9px] font-bold text-neutral-400 uppercase tracking-wider mb-2">
                    Company Name
                  </label>
                  <input
                    type="text"
                    required
                    value={companyForm.name}
                    onChange={(e) => setCompanyForm({ ...companyForm, name: e.target.value })}
                    className="input-minimal text-xs py-2 font-semibold"
                    placeholder="e.g., ScaleGrid Inc"
                  />
                </div>

                <div>
                  <label className="block text-[9px] font-bold text-neutral-400 uppercase tracking-wider mb-2">
                    Industry
                  </label>
                  <input
                    type="text"
                    required
                    value={companyForm.industry}
                    onChange={(e) => setCompanyForm({ ...companyForm, industry: e.target.value })}
                    className="input-minimal text-xs py-2 font-semibold"
                    placeholder="e.g., Software Dev, AI & Robotics, Finance"
                  />
                </div>

                <div>
                  <label className="block text-[9px] font-bold text-neutral-400 uppercase tracking-wider mb-2">
                    City
                  </label>
                  <input
                    type="text"
                    required
                    value={companyForm.city}
                    onChange={(e) => setCompanyForm({ ...companyForm, city: e.target.value })}
                    className="input-minimal text-xs py-2 font-semibold"
                    placeholder="e.g., Pune, Gurgaon"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full btn-minimal-primary py-3.5"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4.5 h-4.5 animate-spin mr-1.5" /> <span>Registering Company...</span>
                    </>
                  ) : (
                    <>
                      <span>Complete Setup & Enter</span>
                      <ChevronRight className="w-4.5 h-4.5 ml-1" />
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
