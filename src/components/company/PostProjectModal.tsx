"use client";

import React, { useState, useTransition } from "react";
import { X, Plus, Sparkles } from "lucide-react";
import { createProjectAction } from "@/app/actions/projects";

interface PostProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function PostProjectModal({ isOpen, onClose, onSuccess }: PostProjectModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [budget, setBudget] = useState("");
  const [deadlineDays, setDeadlineDays] = useState("14");
  const [skillsList, setSkillsList] = useState<string[]>([]);
  const [newSkill, setNewSkill] = useState("");
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleAddSkill = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newSkill.trim();
    if (clean && !skillsList.includes(clean)) {
      setSkillsList([...skillsList, clean]);
      setNewSkill("");
    }
  };

  const handleRemoveSkill = (skill: string) => {
    setSkillsList(skillsList.filter(s => s !== skill));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const parsedBudget = parseFloat(budget);
    const parsedDeadline = parseInt(deadlineDays);

    if (!title.trim() || !description.trim() || isNaN(parsedBudget) || isNaN(parsedDeadline)) {
      setError("Please fill in all fields with valid information.");
      return;
    }

    startTransition(async () => {
      const res = await createProjectAction({
        title,
        description,
        budget: parsedBudget,
        deadlineDays: parsedDeadline,
        skills: skillsList,
      });

      if (res.success) {
        // Reset and close
        setTitle("");
        setDescription("");
        setBudget("");
        setDeadlineDays("14");
        setSkillsList([]);
        onSuccess();
        onClose();
      } else {
        setError(res.error || "Failed to post project.");
      }
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-dark-card border border-white/10 max-w-lg w-full rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl relative max-h-[90vh] overflow-y-auto animate-fadeIn">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-text-secondary hover:text-white transition-colors cursor-pointer text-lg font-bold"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="space-y-1">
          <h3 className="text-xl sm:text-2xl font-heading font-black text-white flex items-center gap-2">
            Create Micro-Project <Sparkles className="w-5 h-5 text-accent animate-pulse" />
          </h3>
          <p className="text-xs text-text-secondary">
            Provide the tasks description, budget range, and required skills for students.
          </p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/25 text-red-400 text-xs px-4 py-3 rounded-xl">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Title */}
          <div>
            <label className="text-text-secondary text-[10px] uppercase tracking-wider block font-bold mb-2">Project Title</label>
            <input 
              type="text" 
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-accent/40"
              placeholder="e.g. Next.js API Integration"
              required
            />
          </div>

          {/* Description */}
          <div>
            <label className="text-text-secondary text-[10px] uppercase tracking-wider block font-bold mb-2">Project Description</label>
            <textarea 
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-accent/40 min-h-[100px]"
              placeholder="Write task details and what deliverables are expected..."
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Budget */}
            <div>
              <label className="text-text-secondary text-[10px] uppercase tracking-wider block font-bold mb-2">Budget (INR)</label>
              <input 
                type="number" 
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-accent/40 font-bold"
                placeholder="e.g. 5000"
                min="100"
                required
              />
            </div>

            {/* Deadline */}
            <div>
              <label className="text-text-secondary text-[10px] uppercase tracking-wider block font-bold mb-2">Deadline (Days)</label>
              <input 
                type="number" 
                value={deadlineDays}
                onChange={(e) => setDeadlineDays(e.target.value)}
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-accent/40 font-bold"
                placeholder="14"
                min="1"
                required
              />
            </div>
          </div>

          {/* Skills Required */}
          <div>
            <label className="text-text-secondary text-[10px] uppercase tracking-wider block font-bold mb-2">Required Skills</label>
            <div className="flex flex-wrap gap-1.5 mb-2.5">
              {skillsList.map(skill => (
                <span 
                  key={skill}
                  className="inline-flex items-center gap-1 bg-white/5 border border-white/10 rounded-lg px-2.5 py-1 text-xs text-text-primary"
                >
                  {skill}
                  <button type="button" onClick={() => handleRemoveSkill(skill)} className="hover:text-red-400 text-text-secondary cursor-pointer">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
            
            <div className="flex gap-2">
              <input 
                type="text" 
                placeholder="Add skill requirement..." 
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                className="flex-1 bg-black/40 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white placeholder-text-secondary/50 focus:outline-none focus:border-accent/40"
              />
              <button 
                type="button"
                onClick={handleAddSkill}
                className="px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-xs text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                Add
              </button>
            </div>
          </div>

          <button 
            type="submit"
            disabled={isPending}
            className="w-full py-3.5 rounded-xl bg-accent text-black font-bold text-sm hover:shadow-lg hover:shadow-accent/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {isPending ? "Creating Project..." : "Post Micro-Project"}
          </button>
        </form>
      </div>
    </div>
  );
}
