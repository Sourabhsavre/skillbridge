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
import { ProjectWithDetails, updateStudentSkillsAction } from "@/app/actions/projects";
import { stitch } from "@/utils/stitch";

// --- STITCH CONFIGURATIONS ---
const cardVariants = {
  matchStatus: {
    high: "border-accent/30 shadow-[0_0_15px_rgba(0,230,118,0.05)] bg-gradient-to-br from-dark-card to-[#122417]",
    medium: "border-orange-500/20 bg-gradient-to-br from-dark-card to-[#231b14]",
    low: "border-white/5 bg-dark-card",
  }
};

const badgeVariants = {
  intent: {
    accent: "bg-accent/10 text-accent border-accent/20",
    blue: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    orange: "bg-orange-500/10 text-orange-400 border-orange-500/20",
    red: "bg-red-500/10 text-red-400 border-red-500/20",
    grey: "bg-white/5 text-text-secondary border-white/5",
  },
  size: {
    sm: "px-2 py-0.5 text-[10px] rounded-md font-bold border uppercase tracking-wider",
    md: "px-3 py-1 text-xs rounded-lg font-semibold border",
  }
};

const buttonVariants = {
  intent: {
    primary: "bg-accent text-black hover:shadow-lg hover:shadow-accent/20",
    secondary: "bg-white/5 text-white hover:bg-white/10 border border-white/10",
    gradient: "bg-gradient-to-r from-primary to-accent text-white hover:shadow-accent/20 shadow-md",
  },
  size: {
    sm: "px-3 py-1.5 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition-all duration-300",
    md: "px-5 py-2.5 text-sm font-bold rounded-xl flex items-center justify-center gap-2 transition-all duration-300",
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

  // --- FILTER STATE ---
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSkillsFilter, setSelectedSkillsFilter] = useState<string[]>([]);
  const [minBudgetFilter, setMinBudgetFilter] = useState<number>(0);
  const [maxBudgetFilter, setMaxBudgetFilter] = useState<number>(8000);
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
    // Project deadline remaining in days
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

      // 2. Required Skills Filter (Show projects that require at least one of chosen filters, or all if preferred. Here we check if selected filters are subset of project skills)
      const matchesSkills = selectedSkillsFilter.length === 0 || 
        selectedSkillsFilter.every(s => project.skills.includes(s));

      // 3. Budget Filter
      const matchesBudget = project.budget >= minBudgetFilter && project.budget <= maxBudgetFilter;

      // 4. Deadline Filter (project must be due within chosen days)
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
        <div className="bg-dark-card border border-white/5 rounded-3xl p-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-20 h-20 bg-accent/5 rounded-full blur-xl pointer-events-none" />
          <div className="flex items-center gap-2.5 mb-4">
            <User className="w-5 h-5 text-accent" />
            <h2 className="font-heading font-bold text-lg text-white">AI Match Profile</h2>
          </div>
          <p className="text-text-secondary text-xs mb-5 leading-relaxed">
            Customize your professional settings. The AI matches all projects in real-time.
          </p>

          {/* User Skills */}
          <div className="mb-5">
            <label className="text-text-secondary text-[11px] uppercase tracking-wider block font-semibold mb-2">
              My Skills
            </label>
            <div className="flex flex-wrap gap-1.5 mb-3">
              {userSkills.map(skill => (
                <span 
                  key={skill}
                  className="inline-flex items-center gap-1 bg-white/5 border border-white/10 rounded-md px-2 py-0.5 text-xs text-text-primary"
                >
                  {skill}
                  <button onClick={() => handleRemoveUserSkill(skill)} className="hover:text-red-400 text-text-secondary transition-colors cursor-pointer">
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
                className="flex-1 bg-black/40 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white placeholder-text-secondary/50 focus:outline-none focus:border-accent/40"
              />
              <button 
                type="submit" 
                className={stitch("cursor-pointer", buttonVariants, { intent: "primary", size: "sm" })}
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>

          {/* Desired Min Budget */}
          <div className="mb-5">
            <div className="flex justify-between text-xs mb-1.5">
              <span className="text-text-secondary font-medium">Min Budget:</span>
              <span className="text-accent font-bold">₹{userMinBudget.toLocaleString()}</span>
            </div>
            <input 
              type="range" 
              min="500" 
              max="10000" 
              step="250" 
              value={userMinBudget}
              onChange={(e) => setUserMinBudget(Number(e.target.value))}
              className="w-full h-1 bg-white/5 rounded-lg appearance-none cursor-pointer accent-accent"
            />
          </div>

          {/* Max Days Left Availability */}
          <div>
            <div className="flex justify-between text-xs mb-1.5">
              <span className="text-text-secondary font-medium">Availability Timeline:</span>
              <span className="text-white font-bold">{userMaxDeadline} Days</span>
            </div>
            <input 
              type="range" 
              min="3" 
              max="30" 
              step="1" 
              value={userMaxDeadline}
              onChange={(e) => setUserMaxDeadline(Number(e.target.value))}
              className="w-full h-1 bg-white/5 rounded-lg appearance-none cursor-pointer accent-accent"
            />
          </div>
        </div>

        {/* Filters Card */}
        <div className="bg-dark-card border border-white/5 rounded-3xl p-6">
          <div className="flex items-center gap-2.5 mb-4">
            <Filter className="w-5 h-5 text-text-primary" />
            <h2 className="font-heading font-bold text-lg text-white">Filter Projects</h2>
          </div>

          {/* Keyword Search */}
          <div className="mb-5 relative">
            <Search className="w-4 h-4 text-text-secondary/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input 
              type="text" 
              placeholder="Search details..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-black/40 border border-white/10 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-text-secondary/50 focus:outline-none focus:border-white/20"
            />
          </div>

          {/* Skill Filter list */}
          <div className="mb-5">
            <label className="text-text-secondary text-[11px] uppercase tracking-wider block font-semibold mb-2">
              Skills Required
            </label>
            <div className="flex flex-col gap-2 max-h-40 overflow-y-auto pr-1">
              {allSkills.map(skill => {
                const isSelected = selectedSkillsFilter.includes(skill);
                return (
                  <label key={skill} className="flex items-center gap-2.5 text-xs text-text-secondary hover:text-white cursor-pointer select-none">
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
                      className="rounded border-white/10 bg-black text-accent focus:ring-0 accent-accent"
                    />
                    {skill}
                  </label>
                );
              })}
            </div>
          </div>

          {/* Budget Limit Slider */}
          <div className="mb-5">
            <div className="flex justify-between text-xs mb-1.5">
              <span className="text-text-secondary font-medium">Budget Range:</span>
              <span className="text-accent font-semibold">₹0 - ₹{maxBudgetFilter.toLocaleString()}</span>
            </div>
            <input 
              type="range" 
              min="500" 
              max="15000" 
              step="500" 
              value={maxBudgetFilter}
              onChange={(e) => setMaxBudgetFilter(Number(e.target.value))}
              className="w-full h-1 bg-white/5 rounded-lg appearance-none cursor-pointer accent-accent"
            />
          </div>

          {/* Deadline Limit Slider */}
          <div>
            <div className="flex justify-between text-xs mb-1.5">
              <span className="text-text-secondary font-medium">Max Days Remaining:</span>
              <span className="text-white font-semibold">{maxDeadlineFilter} Days</span>
            </div>
            <input 
              type="range" 
              min="5" 
              max="30" 
              step="1" 
              value={maxDeadlineFilter}
              onChange={(e) => setMaxDeadlineFilter(Number(e.target.value))}
              className="w-full h-1 bg-white/5 rounded-lg appearance-none cursor-pointer accent-accent"
            />
          </div>

        </div>
      </div>

      {/* Main Grid: Projects List */}
      <div className="lg:col-span-3 flex flex-col gap-6">
        <div className="flex justify-between items-center flex-wrap gap-2">
          <span className="text-sm text-text-secondary">
            Found <span className="text-white font-medium">{processedProjects.length}</span> matching projects sorted by best match
          </span>
        </div>

        {processedProjects.length === 0 ? (
          <div className="bg-dark-card border border-white/5 border-dashed rounded-3xl p-12 text-center flex flex-col items-center justify-center">
            <Briefcase className="w-12 h-12 text-text-secondary/40 mb-4" />
            <h3 className="text-white font-bold text-lg mb-1">No Projects Found</h3>
            <p className="text-text-secondary text-sm max-w-sm">
              Adjust your search keywords, budget thresholds, or skill matches to reveal more micro-gigs.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-5">
            {processedProjects.map(project => {
              const isExpanded = expandedCards[project.id];
              
              // Determine card state & score color
              const isHigh = project.matchScore >= 80;
              const isMedium = project.matchScore >= 50;
              
              const matchIntent = isHigh ? "accent" : isMedium ? "orange" : "red";
              const matchState = isHigh ? "high" : isMedium ? "medium" : "low";

              return (
                <div 
                  key={project.id}
                  className={stitch(
                    "border rounded-3xl p-6 sm:p-8 transition-all duration-300 relative group overflow-hidden",
                    cardVariants,
                    { matchStatus: matchState }
                  )}
                >
                  {/* Matching Glow Ribbon */}
                  {isHigh && (
                    <div className="absolute top-0 right-0 w-32 h-32 bg-accent/5 rounded-full blur-2xl pointer-events-none group-hover:bg-accent/10 transition-colors" />
                  )}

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
                      </div>

                      <h3 className="font-heading font-black text-xl sm:text-2xl text-white tracking-tight flex items-center gap-2 mb-2">
                        {project.title}
                        <ArrowUpRight className="w-5 h-5 text-text-secondary opacity-0 group-hover:opacity-100 transition-opacity" />
                      </h3>

                      <p className="text-text-secondary text-sm leading-relaxed mb-6">
                        {project.description}
                      </p>

                      {/* Required skills */}
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-text-secondary text-xs">Requirements:</span>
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

                    {/* AI Score Radial/Ring Section */}
                    <div className="flex flex-row sm:flex-col items-center gap-4 bg-black/30 border border-white/5 rounded-2xl p-4 min-w-[130px] self-stretch justify-center">
                      <div className="relative w-16 h-16 flex items-center justify-center">
                        <svg className="w-16 h-16 transform -rotate-90">
                          <circle cx="32" cy="32" r="26" fill="transparent" stroke="rgba(255,255,255,0.05)" strokeWidth="4" />
                          <circle 
                            cx="32" 
                            cy="32" 
                            r="26" 
                            fill="transparent" 
                            stroke={isHigh ? "#00E676" : isMedium ? "#f97316" : "#ef4444"} 
                            strokeWidth="4" 
                            strokeDasharray={163.3}
                            strokeDashoffset={163.3 - (163.3 * project.matchScore) / 100}
                            strokeLinecap="round"
                            className="transition-all duration-700 ease-out"
                          />
                        </svg>
                        <span className="absolute text-sm font-black text-white">{project.matchScore}%</span>
                      </div>
                      
                      <div className="flex flex-col items-center sm:items-center">
                        <span className="text-[10px] text-text-secondary uppercase tracking-wider font-bold">AI Match</span>
                      </div>
                    </div>

                  </div>

                  {/* Metadata and Actions Strip */}
                  <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/5 mt-6 pt-5">
                    <div className="flex gap-6 text-xs text-text-secondary">
                      <div className="flex items-center gap-1.5">
                        <DollarSign className="w-4 h-4 text-accent" />
                        <span>Budget: <strong className="text-white">₹{project.budget.toLocaleString()}</strong></span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-4 h-4 text-text-secondary" />
                        <span>Deadline: <strong className="text-white">{project.daysLeft} Days left</strong></span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <button 
                        onClick={() => toggleCard(project.id)}
                        className={stitch("cursor-pointer", buttonVariants, { intent: "secondary", size: "sm" })}
                      >
                        Breakdown {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                      </button>

                      <button className={stitch("cursor-pointer", buttonVariants, { intent: "primary", size: "sm" })}>
                        Apply Now
                      </button>
                    </div>
                  </div>

                  {/* Accordion Match Breakdown Details */}
                  {isExpanded && (
                    <div className="mt-5 p-4 rounded-2xl bg-black/40 border border-white/5 space-y-4 animate-fadeIn">
                      <h4 className="font-heading font-bold text-xs text-white flex items-center gap-1.5 uppercase tracking-wide">
                        <Brain className="w-4 h-4 text-accent" /> Match Calculation Audit
                      </h4>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                        <div>
                          <div className="flex justify-between mb-1 text-text-secondary">
                            <span>Required Skills (50%):</span>
                            <span className="text-white font-bold">{project.matchBreakdown.skills}%</span>
                          </div>
                          <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                            <div className="h-full bg-accent" style={{ width: `${project.matchBreakdown.skills}%` }} />
                          </div>
                          <span className="text-[10px] text-text-secondary/70 block mt-1">
                            Matched {project.matchBreakdown.matchingSkills.length} of {project.skills.length} skills
                          </span>
                        </div>

                        <div>
                          <div className="flex justify-between mb-1 text-text-secondary">
                            <span>Budget Fit (30%):</span>
                            <span className="text-white font-bold">{project.matchBreakdown.budget}%</span>
                          </div>
                          <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                            <div className="h-full bg-accent" style={{ width: `${project.matchBreakdown.budget}%` }} />
                          </div>
                          <span className="text-[10px] text-text-secondary/70 block mt-1">
                            Budget ₹{project.budget.toLocaleString()} (Min req: ₹{userMinBudget.toLocaleString()})
                          </span>
                        </div>

                        <div>
                          <div className="flex justify-between mb-1 text-text-secondary">
                            <span>Delivery Window (20%):</span>
                            <span className="text-white font-bold">{project.matchBreakdown.deadline}%</span>
                          </div>
                          <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                            <div className="h-full bg-accent" style={{ width: `${project.matchBreakdown.deadline}%` }} />
                          </div>
                          <span className="text-[10px] text-text-secondary/70 block mt-1">
                            Due in {project.daysLeft} days (Desired: {userMaxDeadline} days)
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
      </div>
    </div>
  );
}
