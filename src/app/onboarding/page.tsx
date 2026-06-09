"use client";

import React, { useState, useEffect } from "react";
import { useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { createStudentAction, createCompanyAction } from "../actions";
import { Sparkles, Users, Briefcase, ChevronRight, Loader2 } from "lucide-react";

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
      <div className="min-h-screen bg-dark-bg text-text-primary flex flex-col justify-center items-center">
        <Loader2 className="w-8 h-8 text-accent animate-spin mb-4" />
        <span className="text-text-secondary text-sm font-medium">Setting up your experience...</span>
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
    <div className="min-h-screen bg-dark-bg text-text-primary flex flex-col justify-center items-center relative overflow-hidden px-4 py-12">
      {/* Decorative glows */}
      <div className="absolute top-0 left-1/4 -translate-x-1/2 w-[600px] h-[600px] bg-primary/20 rounded-full blur-[160px] pointer-events-none -z-10" />
      <div className="absolute bottom-0 right-1/4 translate-x-1/2 w-[600px] h-[600px] bg-accent/10 rounded-full blur-[160px] pointer-events-none -z-10" />

      <div className="max-w-xl w-full">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-accent/10 border border-accent/20 text-xs font-semibold text-accent mb-4">
            <Sparkles className="w-3.5 h-3.5" /> Complete Your Profile
          </div>
          <h1 className="font-heading font-black text-3xl sm:text-4xl text-white tracking-tight">
            Welcome to SkillBridge!
          </h1>
          <p className="text-text-secondary text-sm mt-2">
            Let us know who you are to customize your dashboard.
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm text-center font-medium">
            {error}
          </div>
        )}

        {/* Step 1: Role Selection */}
        {role === null ? (
          <div className="space-y-6">
            <div className="text-center font-heading font-bold text-lg text-white mb-2">
              Are you joining as a Student or a Company?
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Student Option */}
              <button
                onClick={() => setRole("STUDENT")}
                className="group relative bg-dark-card/50 hover:bg-dark-card border border-white/5 hover:border-accent/40 rounded-3xl p-8 text-left transition-all duration-300 flex flex-col items-start gap-4 cursor-pointer hover:shadow-xl hover:shadow-accent/5"
              >
                <div className="w-14 h-14 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center text-accent group-hover:scale-110 transition-transform duration-300">
                  <Users className="w-7 h-7" />
                </div>
                <div>
                  <h3 className="font-heading font-bold text-xl text-white group-hover:text-accent transition-colors">
                    I am a Student
                  </h3>
                  <p className="text-xs text-text-secondary mt-1 leading-relaxed">
                    Learn in-demand skills, complete micro-projects, and build a verified portfolio to earn pocket money.
                  </p>
                </div>
                <div className="mt-4 flex items-center gap-1 text-xs text-accent font-semibold opacity-0 group-hover:opacity-100 transition-opacity">
                  Continue <ChevronRight className="w-3.5 h-3.5" />
                </div>
              </button>

              {/* Company Option */}
              <button
                onClick={() => setRole("COMPANY")}
                className="group relative bg-dark-card/50 hover:bg-dark-card border border-white/5 hover:border-primary/40 rounded-3xl p-8 text-left transition-all duration-300 flex flex-col items-start gap-4 cursor-pointer hover:shadow-xl hover:shadow-primary/5"
              >
                <div className="w-14 h-14 rounded-2xl bg-primary/20 border border-primary/30 flex items-center justify-center text-white group-hover:scale-110 transition-transform duration-300">
                  <Briefcase className="w-7 h-7" />
                </div>
                <div>
                  <h3 className="font-heading font-bold text-xl text-white group-hover:text-primary transition-colors">
                    I am a Company
                  </h3>
                  <p className="text-xs text-text-secondary mt-1 leading-relaxed">
                    Post real-world micro-projects, review student submissions, and source talented candidates based on verified skills.
                  </p>
                </div>
                <div className="mt-4 flex items-center gap-1 text-accent font-semibold text-xs opacity-0 group-hover:opacity-100 transition-opacity">
                  Continue <ChevronRight className="w-3.5 h-3.5" />
                </div>
              </button>
            </div>
          </div>
        ) : (
          /* Step 2: Details Form */
          <div className="bg-dark-card border border-white/5 rounded-3xl p-8 shadow-2xl relative">
            <button
              onClick={() => setRole(null)}
              className="absolute top-6 right-6 text-xs text-text-secondary hover:text-white transition-colors"
            >
              Back
            </button>

            <h2 className="font-heading font-bold text-xl text-white mb-6 flex items-center gap-2">
              {role === "STUDENT" ? (
                <>
                  <Users className="w-5 h-5 text-accent" /> Student Details
                </>
              ) : (
                <>
                  <Briefcase className="w-5 h-5 text-accent" /> Company Details
                </>
              )}
            </h2>

            {role === "STUDENT" ? (
              <form onSubmit={handleStudentSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-text-secondary uppercase tracking-wider mb-2">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={studentForm.name}
                    onChange={(e) => setStudentForm({ ...studentForm, name: e.target.value })}
                    className="w-full bg-dark-bg border border-white/10 text-white rounded-xl px-4 py-3 text-sm focus:border-accent outline-none transition-colors"
                    placeholder="Enter your full name"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-text-secondary uppercase tracking-wider mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    readOnly
                    value={studentForm.email}
                    className="w-full bg-dark-bg/60 border border-white/5 text-text-secondary rounded-xl px-4 py-3 text-sm outline-none cursor-not-allowed"
                    placeholder="your-email@domain.com"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-text-secondary uppercase tracking-wider mb-2">
                    College / University
                  </label>
                  <input
                    type="text"
                    required
                    value={studentForm.college}
                    onChange={(e) => setStudentForm({ ...studentForm, college: e.target.value })}
                    className="w-full bg-dark-bg border border-white/10 text-white rounded-xl px-4 py-3 text-sm focus:border-accent outline-none transition-colors"
                    placeholder="e.g., IIT Bombay, VIT Vellore"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-text-secondary uppercase tracking-wider mb-2">
                      City
                    </label>
                    <input
                      type="text"
                      required
                      value={studentForm.city}
                      onChange={(e) => setStudentForm({ ...studentForm, city: e.target.value })}
                      className="w-full bg-dark-bg border border-white/10 text-white rounded-xl px-4 py-3 text-sm focus:border-accent outline-none transition-colors"
                      placeholder="e.g., Mumbai, Bangalore"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-text-secondary uppercase tracking-wider mb-2">
                    Bio / About You
                  </label>
                  <textarea
                    value={studentForm.bio}
                    onChange={(e) => setStudentForm({ ...studentForm, bio: e.target.value })}
                    className="w-full bg-dark-bg border border-white/10 text-white rounded-xl px-4 py-3 text-sm focus:border-accent outline-none transition-colors min-h-[100px] resize-y"
                    placeholder="Describe your interests, coding experience, or learning goals..."
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full mt-6 py-3 rounded-xl bg-accent text-black font-bold text-sm transition-all duration-300 hover:shadow-lg hover:shadow-accent/20 cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" /> Setting up your Profile...
                    </>
                  ) : (
                    <>
                      Complete Setup & Enter Dashboard <ChevronRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            ) : (
              <form onSubmit={handleCompanySubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-text-secondary uppercase tracking-wider mb-2">
                    Company Name
                  </label>
                  <input
                    type="text"
                    required
                    value={companyForm.name}
                    onChange={(e) => setCompanyForm({ ...companyForm, name: e.target.value })}
                    className="w-full bg-dark-bg border border-white/10 text-white rounded-xl px-4 py-3 text-sm focus:border-accent outline-none transition-colors"
                    placeholder="e.g., ScaleGrid Inc"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-text-secondary uppercase tracking-wider mb-2">
                    Industry
                  </label>
                  <input
                    type="text"
                    required
                    value={companyForm.industry}
                    onChange={(e) => setCompanyForm({ ...companyForm, industry: e.target.value })}
                    className="w-full bg-dark-bg border border-white/10 text-white rounded-xl px-4 py-3 text-sm focus:border-accent outline-none transition-colors"
                    placeholder="e.g., Software Dev, AI & Robotics, Finance"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-text-secondary uppercase tracking-wider mb-2">
                    City
                  </label>
                  <input
                    type="text"
                    required
                    value={companyForm.city}
                    onChange={(e) => setCompanyForm({ ...companyForm, city: e.target.value })}
                    className="w-full bg-dark-bg border border-white/10 text-white rounded-xl px-4 py-3 text-sm focus:border-accent outline-none transition-colors"
                    placeholder="e.g., Pune, Gurgaon"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full mt-6 py-3 rounded-xl bg-accent text-black font-bold text-sm transition-all duration-300 hover:shadow-lg hover:shadow-accent/20 cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" /> Registering Company...
                    </>
                  ) : (
                    <>
                      Complete Setup & Enter Dashboard <ChevronRight className="w-4 h-4" />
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
