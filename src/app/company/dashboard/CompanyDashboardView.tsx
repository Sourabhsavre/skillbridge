"use client";

import React, { useState, useTransition } from "react";
import { Sparkles, Briefcase, PlusCircle, CheckSquare, Search, ArrowUpRight, Plus } from "lucide-react";
import { PostProjectModal } from "@/components/company/PostProjectModal";
import { ManageApplicationsModal } from "@/components/company/ManageApplicationsModal";
import { getCompanyDashboardData } from "@/app/actions/projects";
import { SidebarLayout } from "@/components/SidebarLayout";

interface Application {
  id: string;
  status: string;
  proposal: string;
  studentName: string;
  studentEmail: string;
  studentSkills: string[];
}

interface Project {
  id: string;
  title: string;
  description: string;
  budget: number;
  deadline: Date;
  status: string;
  applicantsCount: number;
  applications: Application[];
}

interface CompanyDashboardViewProps {
  initialData: {
    projects: Project[];
    pendingApplicationsCount: number;
    escrowFunded: number;
    totalHired: number;
    companyName: string;
  };
  userFirstName: string;
}

export function CompanyDashboardView({ initialData, userFirstName }: CompanyDashboardViewProps) {
  const [data, setData] = useState(initialData);
  const [isPostOpen, setIsPostOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleRefresh = () => {
    startTransition(async () => {
      const refreshed = await getCompanyDashboardData();
      setData(refreshed);
    });
  };

  return (
    <SidebarLayout role="COMPANY">
      <div className="space-y-10">
        
        {/* Banner Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-b border-white/10 pb-8">
          <div>
            <div className="badge-minimal mb-3">
              <Sparkles className="w-3 h-3 animate-pulse" />
              <span>Recruiter console</span>
            </div>
            <h1 className="font-heading font-black text-3xl sm:text-4xl text-white uppercase tracking-tight">
              Company Console
            </h1>
            <p className="text-neutral-400 text-xs sm:text-sm mt-1 font-bold">
              Post real-world tasks, hire talent, and track project outputs.
            </p>
          </div>
          <button 
            onClick={() => setIsPostOpen(true)}
            className="btn-minimal-primary py-3 px-6 flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> 
            <span>Create Project</span>
          </button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Active Jobs */}
          <div className="card-minimal p-6 flex flex-col justify-between h-36">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-neutral-400 uppercase tracking-wider font-bold">Active Tasks</span>
              <Briefcase className="w-4 h-4 text-[#00E676]" />
            </div>
            <span className="text-2xl font-heading font-black text-white mt-4 block">{data.projects.length} Live</span>
          </div>

          {/* Pending Submissions */}
          <div className="card-minimal p-6 flex flex-col justify-between h-36">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-neutral-400 uppercase tracking-wider font-bold">Proposals Pending</span>
              <CheckSquare className="w-4 h-4 text-neutral-400" />
            </div>
            <span className="text-2xl font-heading font-black text-white mt-4 block">{data.pendingApplicationsCount} Review</span>
          </div>

          {/* Total Budget Spent */}
          <div className="card-minimal p-6 flex flex-col justify-between h-36">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-neutral-400 uppercase tracking-wider font-bold">Escrow Funded</span>
              <PlusCircle className="w-4 h-4 text-[#00E676]" />
            </div>
            <span className="text-2xl font-heading font-black text-white mt-4 block">₹{data.escrowFunded.toLocaleString()}</span>
          </div>

          {/* Total Hired */}
          <div className="card-minimal p-6 flex flex-col justify-between h-36">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-neutral-400 uppercase tracking-wider font-bold">Talent Hired</span>
              <Search className="w-4 h-4 text-neutral-400" />
            </div>
            <span className="text-2xl font-heading font-black text-white mt-4 block">{data.totalHired} Hired</span>
          </div>
        </div>

        {/* Projects Table Section */}
        <div className="card-minimal p-6 sm:p-8">
          <h3 className="font-heading font-bold text-lg text-white uppercase tracking-wide mb-6">Posted Micro-Projects</h3>
          
          {data.projects.length === 0 ? (
            <div className="text-center py-12 text-neutral-400 text-xs font-bold bg-neutral-950 border border-white/5 border-dashed">
              You haven't posted any micro-projects yet. Click "Create Project" to get started.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table-minimal text-left">
                <thead>
                  <tr>
                    <th>Project Title</th>
                    <th className="text-center">Status</th>
                    <th className="text-center">Applicants</th>
                    <th className="text-right">Budget</th>
                    <th className="text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {data.projects.map((proj, i) => {
                    const pendingCount = proj.applications.filter(a => a.status === "PENDING").length;
                    return (
                      <tr key={i}>
                        <td className="font-bold text-xs uppercase tracking-wide max-w-xs truncate">{proj.title}</td>
                        <td className="text-center">
                          <span className={`inline-block px-2.5 py-0.5 rounded-full text-[9px] font-bold border ${
                            proj.status === "OPEN"
                              ? "bg-green-500/10 text-green-400 border-green-500/20"
                              : proj.status === "IN_PROGRESS"
                                ? "bg-blue-500/10 text-blue-400 border-blue-500/20"
                                : "bg-white/5 text-neutral-400 border-white/5"
                          }`}>
                            {proj.status}
                          </span>
                        </td>
                        <td className="text-center text-xs text-neutral-400 font-bold">
                          {proj.applicantsCount} applied {pendingCount > 0 && <span className="text-[#00E676]">({pendingCount} new)</span>}
                        </td>
                        <td className="text-right text-xs text-[#00E676] font-bold">₹{proj.budget.toLocaleString()}</td>
                        <td className="text-right">
                          <button 
                            onClick={() => setSelectedProject(proj)}
                            className="inline-flex items-center gap-1 text-[10px] text-[#00E676] hover:underline font-bold uppercase tracking-wider cursor-pointer"
                          >
                            <span>Manage</span> 
                            <ArrowUpRight className="w-3 h-3" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Post Project Modal */}
      <PostProjectModal 
        isOpen={isPostOpen} 
        onClose={() => setIsPostOpen(false)} 
        onSuccess={handleRefresh} 
      />

      {/* Manage Applications Modal */}
      {selectedProject && (
        <ManageApplicationsModal 
          isOpen={true}
          onClose={() => setSelectedProject(null)}
          projectId={selectedProject.id}
          projectTitle={selectedProject.title}
          projectBudget={selectedProject.budget}
          applications={selectedProject.applications}
          onRefresh={() => {
            handleRefresh();
            startTransition(async () => {
              const refreshed = await getCompanyDashboardData();
              const updatedProj = refreshed.projects.find(p => p.id === selectedProject.id);
              if (updatedProj) setSelectedProject(updatedProj);
            });
          }}
        />
      )}
    </SidebarLayout>
  );
}
