"use client";

import React, { useState, useMemo, useTransition } from "react";
import { 
  Sparkles, 
  Briefcase, 
  DollarSign, 
  Calendar, 
  Search, 
  Filter, 
  User, 
  Check, 
  Plus, 
  X, 
  ArrowUpRight, 
  Trophy, 
  Clock, 
  ChevronDown, 
  ChevronUp,
  Brain
} from "lucide-react";
import { ProjectWithDetails, updateStudentSkillsAction, applyToProjectAction } from "@/app/actions/projects";
import { stitch } from "@/utils/stitch";

// --- STITCH CONFIGURATIONS ---
const cardVariants = {
  matchStatus: {
    high: "border-[#00E676]/30 bg-black shadow-sm hover:border-[#00E676]/60 hover:-translate-y-0.5",
    medium: "border-amber-500/20 bg-black shadow-sm hover:border-amber-500/40 hover:-translate-y-0.5",
    low: "border-white/5 bg-black shadow-sm hover:border-white/10",
  }
};

const badgeVariants = {
  intent: {
    accent: "badge-minimal",
    blue: "bg-blue-500/10 text-blue-400 border border-blue-500/20 px-2 py-0.5 text-[9px] rounded-full uppercase tracking-wider font-bold",
    orange: "bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2 py-0.5 text-[9px] rounded-full uppercase tracking-wider font-bold",
    red: "bg-red-500/10 text-red-400 border border-red-500/20 px-2 py-0.5 text-[9px] rounded-full uppercase tracking-wider font-bold",
    grey: "badge-minimal-muted",
  },
  size: {
    sm: "",
    md: "px-3 py-1 text-xs rounded-lg font-semibold border",
  }
};

const buttonVariants = {
  intent: {
    primary: "btn-minimal-primary",
    secondary: "btn-minimal-ghost",
    gradient: "btn-minimal-primary",
  },
  size: {
    sm: "h-9 px-4 text-[10px] font-bold tracking-wider uppercase flex items-center justify-center gap-1.5 transition-all rounded-[2px]",
    md: "h-11 px-6 text-[10px] font-bold tracking-wider uppercase flex items-center justify-center gap-2 transition-all rounded-[2px]",
  }
};

interface ProjectsMarketplaceProps {
  initialProjects: ProjectWithDetails[];
  initialStudentSkills: string[];
  allSkills: string[];
}

export function ProjectsMarketplace({
  initialProjects,
  initialStudentSkills,
  allSkills
}: ProjectsMarketplaceProps) {
  // --- USER PROFILE STATE (For AI Match Score) ---
  const [userSkills, setUserSkills] = useState<string[]>(initialStudentSkills.length > 0 ? initialStudentSkills : ["React", "TypeScript"]);
  const [userMinBudget, setUserMinBudget] = useState<number>(2000);
  const [userMaxDeadline, setUserMaxDeadline] = useState<number>(15);
  const [newSkillInput, setNewSkillInput] = useState("");
  const [isPending, startTransition] = useTransition();

  // --- APPLICATION STATE ---
  const [selectedApplyProject, setSelectedApplyProject] = useState<ProjectWithDetails | null>(null);
  const [proposal, setProposal] = useState("");
  const [applyError, setApplyError] = useState<string | null>(null);
  const [applySuccess, setApplySuccess] = useState(false);

  // --- FILTER STATE ---
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSkillsFilter, setSelectedSkillsFilter] = useState<string[]>([]);
  const [minBudgetFilter, setMinBudgetFilter] = useState<number>(0);
  const [maxBudgetFilter, setMaxBudgetFilter] = useState<number>(12000);
  const [maxDeadlineFilter, setMaxDeadlineFilter] = useState<number>(30);
  
  // Card Expansion State
  const [expandedCards, setExpandedCards] = useState<Record<string, boolean>>({});

  // --- AI MATCH SCORE CALCULATION ENGINE ---
  const calculateMatchScore = (project: ProjectWithDetails) => {
    // 1. Skill Match (Weight: 50%)
    const requiredSkills = project.skills;
    const matchingSkills = requiredSkills.filter(skill => userSkills.includes(skill));
    const skillScore = requiredSkills.length > 0 
      ? (matchingSkills.length / requiredSkills.length) * 100 
      : 100;

    // 2. Budget Match (Weight: 30%)
    let budgetScore = 100;
    if (project.budget < userMinBudget) {
      budgetScore = Math.max(0, (project.budget / userMinBudget) * 100);
    }

    // 3. Deadline Match (Weight: 20%)
    const daysLeft = Math.round((new Date(project.deadline).getTime() - Date.now()) / (24 * 60 * 60 * 1000));
    let deadlineScore = 100;
    if (daysLeft > userMaxDeadline) {
      const diff = daysLeft - userMaxDeadline;
      deadlineScore = Math.max(0, 100 - (diff * 4)); // Subtract 4% per day exceeded
    }

    const finalScore = Math.round((skillScore * 0.5) + (budgetScore * 0.3) + (deadlineScore * 0.2));
    
    return {
      score: finalScore,
      daysLeft: Math.max(1, daysLeft),
      breakdown: {
        skills: Math.round(skillScore),
        budget: Math.round(budgetScore),
        deadline: Math.round(deadlineScore),
        matchingSkills
      }
    };
  };

  // --- FILTER & MATCH PROCESSING ---
  const processedProjects = useMemo(() => {
    return initialProjects.map(project => {
      const match = calculateMatchScore(project);
      return {
        ...project,
        daysLeft: match.daysLeft,
        matchScore: match.score,
        matchBreakdown: match.breakdown
      };
    }).filter(project => {
      // 1. Search Query Filter
      const matchesSearch = 
        project.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        project.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        project.companyName.toLowerCase().includes(searchQuery.toLowerCase());

      // 2. Required Skills Filter
      const matchesSkills = selectedSkillsFilter.length === 0 || 
        selectedSkillsFilter.every(s => project.skills.includes(s));

      // 3. Budget Filter
      const matchesBudget = project.budget >= minBudgetFilter && project.budget <= maxBudgetFilter;

      // 4. Deadline Filter
      const matchesDeadline = project.daysLeft <= maxDeadlineFilter;

      return matchesSearch && matchesSkills && matchesBudget && matchesDeadline;
    }).sort((a, b) => b.matchScore - a.matchScore);
  }, [initialProjects, searchQuery, selectedSkillsFilter, minBudgetFilter, maxBudgetFilter, maxDeadlineFilter, userSkills, userMinBudget, userMaxDeadline]);

  // Add skill to user's profile and database
  const handleAddUserSkill = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newSkillInput.trim();
    if (clean && !userSkills.includes(clean)) {
      const updated = [...userSkills, clean];
      setUserSkills(updated);
      setNewSkillInput("");
      
      startTransition(async () => {
        await updateStudentSkillsAction(updated);
      });
    }
  };

  // Remove skill
  const handleRemoveUserSkill = (skillName: string) => {
    const updated = userSkills.filter(s => s !== skillName);
    setUserSkills(updated);
    
    startTransition(async () => {
      await updateStudentSkillsAction(updated);
    });
  };

  const toggleCard = (id: string) => {
    setExpandedCards(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
      {/* Sidebar Filters & Match Profile */}
      <div className="lg:col-span-1 flex flex-col gap-6">
        
        {/* Profile Card / AI Match Parameters */}
        <div className="card-minimal p-6 relative overflow-hidden bg-black">
          <div className="flex items-center gap-2.5 mb-4">
            <User className="w-4.5 h-4.5 text-[#00E676]" />
            <h2 className="font-heading font-bold text-sm text-white uppercase tracking-wider">AI Match Profile</h2>
          </div>
          <p className="text-neutral-400 text-[11px] mb-5 leading-relaxed font-semibold">
            Customize your professional settings. The AI matches all projects in real-time.
          </p>

          {/* User Skills */}
          <div className="mb-5">
            <label className="text-neutral-400 text-[10px] uppercase tracking-wider block font-bold mb-2">
              My Skills
            </label>
            <div className="flex flex-wrap gap-1.5 mb-3">
              {userSkills.map(skill => (
                <span 
                  key={skill}
                  className="badge-minimal-muted !text-white flex items-center gap-1.5"
                >
                  <span>{skill}</span>
                  <button onClick={() => handleRemoveUserSkill(skill)} className="hover:text-red-400 text-neutral-500 transition-colors cursor-pointer">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
            
            <form onSubmit={handleAddUserSkill} className="flex gap-2">
              <input 
                type="text" 
                placeholder="Add skill..." 
                value={newSkillInput}
                onChange={(e) => setNewSkillInput(e.target.value)}
                className="input-minimal text-xs py-1.5"
              />
              <button 
                type="submit" 
                className="btn-minimal-primary h-8 px-3 text-[10px] rounded-sm shrink-0 flex items-center justify-center cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>

          {/* Desired Min Budget */}
          <div className="mb-5 border-t border-white/5 pt-4">
            <div className="flex justify-between text-xs mb-1.5">
              <span className="text-neutral-400 font-bold">Min Budget:</span>
              <span className="text-[#00E676] font-black">₹{userMinBudget.toLocaleString()}</span>
            </div>
            <input 
              type="range" 
              min="500" 
              max="10000" 
              step="250" 
              value={userMinBudget}
              onChange={(e) => setUserMinBudget(Number(e.target.value))}
              className="w-full h-1 bg-neutral-900 rounded-lg appearance-none cursor-pointer accent-[#00E676]"
            />
          </div>

          {/* Max Days Left Availability */}
          <div className="border-t border-white/5 pt-4">
            <div className="flex justify-between text-xs mb-1.5">
              <span className="text-neutral-400 font-bold">Timeline:</span>
              <span className="text-white font-black">{userMaxDeadline} Days</span>
            </div>
            <input 
              type="range" 
              min="3" 
              max="30" 
              step="1" 
              value={userMaxDeadline}
              onChange={(e) => setUserMaxDeadline(Number(e.target.value))}
              className="w-full h-1 bg-neutral-900 rounded-lg appearance-none cursor-pointer accent-[#00E676]"
            />
          </div>
        </div>

        {/* Filters Card */}
        <div className="card-minimal p-6 bg-black">
          <div className="flex items-center gap-2.5 mb-4">
            <Filter className="w-4.5 h-4.5 text-white" />
            <h2 className="font-heading font-bold text-sm text-white uppercase tracking-wider">Filter Projects</h2>
          </div>

          {/* Keyword Search */}
          <div className="mb-5 relative">
            <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-0 top-1/2 -translate-y-1/2" />
            <input 
              type="text" 
              placeholder="Search details..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input-minimal pl-6 py-2 text-xs"
            />
          </div>

          {/* Skill Filter list */}
          <div className="mb-5">
            <label className="text-neutral-400 text-[10px] uppercase tracking-wider block font-bold mb-2">
              Skills Filter
            </label>
            <div className="flex flex-col gap-2 max-h-40 overflow-y-auto pr-1 scrollbar-thin">
              {allSkills.map(skill => {
                const isSelected = selectedSkillsFilter.includes(skill);
                return (
                  <label key={skill} className="flex items-center gap-2.5 text-xs text-neutral-400 hover:text-white cursor-pointer select-none py-0.5">
                    <input 
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => {
                        if (isSelected) {
                          setSelectedSkillsFilter(selectedSkillsFilter.filter(s => s !== skill));
                        } else {
                          setSelectedSkillsFilter([...selectedSkillsFilter, skill]);
                        }
                      }}
                      className="rounded-none border-white/10 bg-black text-[#00E676] focus:ring-0 accent-[#00E676] w-3.5 h-3.5 cursor-pointer"
                    />
                    <span className="font-semibold">{skill}</span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Budget Limit Slider */}
          <div className="mb-5 border-t border-white/5 pt-4">
            <div className="flex justify-between text-xs mb-1.5">
              <span className="text-neutral-400 font-bold">Max Budget:</span>
              <span className="text-[#00E676] font-black">₹{maxBudgetFilter.toLocaleString()}</span>
            </div>
            <input 
              type="range" 
              min="500" 
              max="15000" 
              step="500" 
              value={maxBudgetFilter}
              onChange={(e) => setMaxBudgetFilter(Number(e.target.value))}
              className="w-full h-1 bg-neutral-900 rounded-lg appearance-none cursor-pointer accent-[#00E676]"
            />
          </div>

          {/* Deadline Limit Slider */}
          <div className="border-t border-white/5 pt-4">
            <div className="flex justify-between text-xs mb-1.5">
              <span className="text-neutral-400 font-bold">Timeline Limit:</span>
              <span className="text-white font-black">{maxDeadlineFilter} Days</span>
            </div>
            <input 
              type="range" 
              min="5" 
              max="30" 
              step="1" 
              value={maxDeadlineFilter}
              onChange={(e) => setMaxDeadlineFilter(Number(e.target.value))}
              className="w-full h-1 bg-neutral-900 rounded-lg appearance-none cursor-pointer accent-[#00E676]"
            />
          </div>

        </div>
      </div>

      {/* Main Grid: Projects List */}
      <div className="lg:col-span-3 flex flex-col gap-6">
        <div className="flex justify-between items-center flex-wrap gap-2 pb-2">
          <span className="text-xs text-neutral-400 font-bold uppercase tracking-wider">
            Found <span className="text-white">{processedProjects.length}</span> matching projects
          </span>
        </div>

        {processedProjects.length === 0 ? (
          <div className="card-minimal border-dashed p-12 text-center flex flex-col items-center justify-center min-h-[300px]">
            <Briefcase className="w-10 h-10 text-neutral-500 mb-4" />
            <h3 className="text-white font-bold text-sm uppercase tracking-wider mb-1.5">No Projects Found</h3>
            <p className="text-neutral-400 text-xs max-w-sm leading-relaxed font-semibold">
              Adjust your search keywords, budget thresholds, or skill matches to reveal more micro-gigs.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            {processedProjects.map(project => {
              const isExpanded = expandedCards[project.id];
              const isHigh = project.matchScore >= 80;
              const isMedium = project.matchScore >= 50;
              
              const matchIntent = isHigh ? "accent" : isMedium ? "orange" : "red";
              const matchState = isHigh ? "high" : isMedium ? "medium" : "low";

              return (
                <div 
                  key={project.id}
                  className={stitch(
                    "border rounded-sm p-6 sm:p-8 transition-all duration-300 relative group overflow-hidden bg-black",
                    cardVariants,
                    { matchStatus: matchState }
                  )}
                >
                  <div className="flex flex-col sm:flex-row justify-between gap-6 items-start">
                    
                    {/* Content Section */}
                    <div className="flex-1">
                      <div className="flex items-center gap-2 flex-wrap mb-3">
                        <span className={stitch("", badgeVariants, { intent: "grey", size: "sm" })}>
                          {project.companyName}
                        </span>
                        {isHigh && (
                          <span className={stitch("", badgeVariants, { intent: "accent", size: "sm" })}>
                            Best Match
                          </span>
                        )}
                        {isMedium && !isHigh && (
                          <span className={stitch("", badgeVariants, { intent: "orange", size: "sm" })}>
                            Good Match
                          </span>
                        )}
                      </div>

                      <h3 className="font-heading font-bold text-lg text-white uppercase tracking-wide flex items-center gap-2 mb-2 leading-tight">
                        {project.title}
                        <ArrowUpRight className="w-4.5 h-4.5 text-neutral-400 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                      </h3>

                      <p className="text-neutral-400 text-xs leading-relaxed mb-6 font-semibold">
                        {project.description}
                      </p>

                      {/* Required skills */}
                      <div className="flex items-center gap-2 flex-wrap border-t border-white/5 pt-4">
                        <span className="text-neutral-400 text-[10px] font-bold uppercase tracking-wider">Required:</span>
                        <div className="flex flex-wrap gap-1.5">
                          {project.skills.map(skill => {
                            const studentHasIt = userSkills.includes(skill);
                            return (
                              <span 
                                key={skill}
                                className={stitch(
                                  "", 
                                  badgeVariants, 
                                  { 
                                    intent: studentHasIt ? "accent" : "grey", 
                                    size: "sm" 
                                  }
                                )}
                              >
                                {skill} {studentHasIt && "✓"}
                              </span>
                            );
                          })}
                        </div>
                      </div>

                    </div>

                    {/* AI Score Radial Section */}
                    <div className="flex flex-row sm:flex-col items-center gap-4 bg-neutral-900/30 border border-white/5 rounded-sm p-4 min-w-[140px] self-stretch justify-center">
                      <div className="relative w-14 h-14 flex items-center justify-center">
                        <svg className="w-14 h-14 transform -rotate-90">
                          <circle cx="28" cy="28" r="22" fill="transparent" stroke="rgba(255,255,255,0.03)" strokeWidth="3.5" />
                          <circle 
                            cx="28" 
                            cy="28" 
                            r="22" 
                            fill="transparent" 
                            stroke={isHigh ? "#00E676" : isMedium ? "#fbbf24" : "#ef4444"} 
                            strokeWidth="3.5" 
                            strokeDasharray={138.2}
                            strokeDashoffset={138.2 - (138.2 * project.matchScore) / 100}
                            strokeLinecap="round"
                            className="transition-all duration-700 ease-out"
                          />
                        </svg>
                        <span className="absolute text-xs font-black text-white">{project.matchScore}%</span>
                      </div>
                      
                      <div className="flex flex-col items-center">
                        <span className="text-[9px] text-neutral-400 uppercase tracking-wider font-bold">AI Match Rating</span>
                      </div>
                    </div>

                  </div>

                  {/* Metadata and Actions Strip */}
                  <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/5 mt-6 pt-5">
                    <div className="flex gap-6 text-xs text-neutral-400 font-bold uppercase tracking-wider">
                      <div className="flex items-center gap-2">
                        <DollarSign className="w-4 h-4 text-[#00E676]" />
                        <span>Budget: <strong className="text-white">₹{project.budget.toLocaleString()}</strong></span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        <span>Deadline: <strong className="text-white">{project.daysLeft} Days</strong></span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <button 
                        onClick={() => toggleCard(project.id)}
                        className={stitch("cursor-pointer", buttonVariants, { intent: "secondary", size: "sm" })}
                      >
                        Audit {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                      </button>

                      <button 
                        onClick={() => setSelectedApplyProject(project)}
                        className={stitch("cursor-pointer", buttonVariants, { intent: "primary", size: "sm" })}
                      >
                        Apply Now
                      </button>
                    </div>
                  </div>

                  {/* Accordion Audit Details */}
                  {isExpanded && (
                    <div className="mt-5 p-5 rounded-sm bg-neutral-950 border border-white/5 space-y-4 animate-fadeIn">
                      <h4 className="font-heading font-bold text-xs text-white flex items-center gap-2 uppercase tracking-wider">
                        <Brain className="w-3.5 h-3.5 text-[#00E676]" /> Audit Calculation Details
                      </h4>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs pt-2">
                        <div>
                          <div className="flex justify-between mb-1.5 text-neutral-400 font-bold uppercase tracking-wider text-[10px]">
                            <span>Skills (50%):</span>
                            <span className="text-white">{project.matchBreakdown.skills}%</span>
                          </div>
                          <div className="h-1 bg-neutral-900 overflow-hidden">
                            <div className="h-full bg-[#00E676]" style={{ width: `${project.matchBreakdown.skills}%` }} />
                          </div>
                          <span className="text-[10px] text-neutral-500 font-bold uppercase tracking-wider block mt-2">
                            Matched {project.matchBreakdown.matchingSkills.length} of {project.skills.length} skills
                          </span>
                        </div>

                        <div>
                          <div className="flex justify-between mb-1.5 text-neutral-400 font-bold uppercase tracking-wider text-[10px]">
                            <span>Budget Fit (30%):</span>
                            <span className="text-white">{project.matchBreakdown.budget}%</span>
                          </div>
                          <div className="h-1 bg-neutral-900 overflow-hidden">
                            <div className="h-full bg-[#00E676]" style={{ width: `${project.matchBreakdown.budget}%` }} />
                          </div>
                          <span className="text-[10px] text-neutral-500 font-bold uppercase tracking-wider block mt-2">
                            Budget ₹{project.budget.toLocaleString()} (Min req: ₹{userMinBudget.toLocaleString()})
                          </span>
                        </div>

                        <div>
                          <div className="flex justify-between mb-1.5 text-neutral-400 font-bold uppercase tracking-wider text-[10px]">
                            <span>Delivery Fit (20%):</span>
                            <span className="text-white">{project.matchBreakdown.deadline}%</span>
                          </div>
                          <div className="h-1 bg-neutral-900 overflow-hidden">
                            <div className="h-full bg-[#00E676]" style={{ width: `${project.matchBreakdown.deadline}%` }} />
                          </div>
                          <span className="text-[10px] text-neutral-500 font-bold uppercase tracking-wider block mt-2">
                            Due in {project.daysLeft} days (Timeline Availability: {userMaxDeadline} days)
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                </div>
              );
            })}
          </div>
        )}

      {/* Student Apply Modal */}
      {selectedApplyProject && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 backdrop-blur-sm animate-fadeIn">
          <div className="bg-black border border-white/10 max-w-lg w-full rounded-sm p-6 sm:p-8 space-y-6 shadow-2xl relative text-left">
            <button 
              onClick={() => {
                setSelectedApplyProject(null);
                setProposal("");
                setApplyError(null);
                setApplySuccess(false);
              }}
              className="absolute top-4 right-4 text-neutral-400 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1">
              <span className="text-[9px] uppercase font-bold text-[#00E676] tracking-widest block font-sans">Submit Proposal</span>
              <h3 className="text-lg font-heading font-bold text-white uppercase tracking-wide leading-tight">
                {selectedApplyProject.title}
              </h3>
              <p className="text-xs text-neutral-400">
                Offered by: <span className="text-white font-bold uppercase tracking-wide">{selectedApplyProject.companyName}</span> · Payout: <span className="text-[#00E676] font-bold">₹{selectedApplyProject.budget.toLocaleString()}</span>
              </p>
            </div>

            {applyError && (
              <div className="bg-red-500/10 border border-red-500/25 text-red-400 text-xs px-4 py-3 font-semibold uppercase tracking-wider">
                {applyError}
              </div>
            )}

            {applySuccess && (
              <div className="bg-[#00E676]/10 border border-[#00E676]/25 text-[#00E676] text-xs px-4 py-3 font-semibold uppercase tracking-wider">
                Proposal submitted successfully!
              </div>
            )}

            {!applySuccess && (
              <form onSubmit={async (e) => {
                e.preventDefault();
                setApplyError(null);
                if (!proposal.trim()) {
                  setApplyError("Please provide proposal details.");
                  return;
                }
                
                startTransition(async () => {
                  const res = await applyToProjectAction({
                    projectId: selectedApplyProject.id,
                    proposal: proposal.trim()
                  });

                  if (res.success) {
                    setApplySuccess(true);
                    setTimeout(() => {
                      setSelectedApplyProject(null);
                      setProposal("");
                      setApplySuccess(false);
                    }, 2000);
                  } else {
                    setApplyError(res.error || "Failed to submit proposal.");
                  }
                });
              }} className="space-y-4">
                <div>
                  <label className="text-neutral-400 text-[10px] uppercase tracking-wider block font-bold mb-2">
                    Proposal Cover Letter
                  </label>
                  <textarea 
                    value={proposal}
                    onChange={(e) => setProposal(e.target.value)}
                    className="w-full bg-transparent border border-white/10 rounded-sm px-4 py-3 text-xs text-white focus:outline-none focus:border-[#00E676]/40 min-h-[120px] font-sans font-semibold"
                    placeholder="Describe your coding experience and how you plan to complete this micro-project..."
                    required
                  />
                </div>

                <button 
                  type="submit"
                  disabled={isPending}
                  className="w-full py-3 bg-[#00E676] text-black font-bold text-xs uppercase tracking-wider hover:bg-[#00c867] transition-all cursor-pointer disabled:opacity-50 rounded-sm"
                >
                  {isPending ? "Submitting..." : "Submit Proposal"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  </div>
  );
}
