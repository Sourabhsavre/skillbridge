"use server";

import { db } from "@/utils/db";
import { currentUser } from "@clerk/nextjs/server";

export interface ProjectWithDetails {
  id: string;
  title: string;
  description: string;
  budget: number;
  deadline: Date;
  companyName: string;
  skills: string[];
}

export interface StudentProfile {
  skills: string[];
}

// Automatically seeds mock data into Prisma if the database is empty
async function seedIfNeeded() {
  const projectCount = await db.project.count();
  if (projectCount > 0) return;

  // 1. Seed Company
  let company = await db.company.findFirst();
  if (!company) {
    company = await db.company.create({
      data: {
        clerkId: "mock-company-clerk-id-123",
        name: "SaaSFlow Corp",
        industry: "Software & AI Solutions",
        city: "San Francisco",
      },
    });
  }

  // 2. Seed Skills
  const defaultSkills = [
    { name: "React", category: "coding", description: "Frontend library", demandLevel: 9, avgSalary: 95000 },
    { name: "TypeScript", category: "coding", description: "Typed JS", demandLevel: 10, avgSalary: 105000 },
    { name: "Next.js", category: "coding", description: "React Framework", demandLevel: 9, avgSalary: 110000 },
    { name: "Node.js", category: "coding", description: "JS Runtime", demandLevel: 8, avgSalary: 98000 },
    { name: "Python", category: "coding", description: "ML and scripts", demandLevel: 9, avgSalary: 102000 },
    { name: "Tailwind CSS", category: "coding", description: "CSS utility-first", demandLevel: 8, avgSalary: 85000 },
    { name: "PostgreSQL", category: "programming", description: "Relational DB", demandLevel: 9, avgSalary: 100000 },
    { name: "Supabase", category: "programming", description: "Backend as a service", demandLevel: 8, avgSalary: 95000 },
    { name: "UI/UX Design", category: "ai", description: "User interface design", demandLevel: 7, avgSalary: 90000 },
  ];

  const skillMap: Record<string, string> = {};
  for (const s of defaultSkills) {
    const existing = await db.skill.findUnique({ where: { name: s.name } });
    if (existing) {
      skillMap[s.name] = existing.id;
    } else {
      const created = await db.skill.create({ data: s });
      skillMap[s.name] = created.id;
    }
  }

  // 3. Seed Projects
  const mockProjects = [
    {
      title: "E-commerce Platform Redesign",
      description: "Looking for an experienced React developer to redesign the product catalog and checkout flow. Focus on performance and clean Tailwind CSS layouts.",
      budget: 3500,
      deadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days out
      skills: ["React", "TypeScript", "Tailwind CSS"],
    },
    {
      title: "AI Customer Support Chatbot Integration",
      description: "Integrate a custom Gemini-powered chat widget into our Next.js customer dashboard. Requires vector search integration and PostgreSQL database management.",
      budget: 6200,
      deadline: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000), // 21 days out
      skills: ["Next.js", "TypeScript", "PostgreSQL", "Supabase"],
    },
    {
      title: "Mobile-first Analytics Dashboard",
      description: "Design and implement a clean, responsive analytics panel with micro-interactions, dark mode, and beautiful data grids.",
      budget: 1800,
      deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days out
      skills: ["React", "Tailwind CSS", "UI/UX Design"],
    },
    {
      title: "Database Performance Optimization & Auditing",
      description: "Audit existing PostgreSQL queries, set up database indexes, optimize schemas, and resolve writing bottlenecks.",
      budget: 4500,
      deadline: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000), // 10 days out
      skills: ["PostgreSQL", "Supabase"],
    },
    {
      title: "FastAPI Predictive Model Deployment",
      description: "Dockerize a Python recommendation system model and deploy it via FastAPI. Integrate custom webhook handlers for real-time inference requests.",
      budget: 5200,
      deadline: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000), // 25 days out
      skills: ["Python", "Node.js"],
    },
  ];

  for (const proj of mockProjects) {
    const createdProject = await db.project.create({
      data: {
        companyId: company.id,
        title: proj.title,
        description: proj.description,
        budget: proj.budget,
        deadline: proj.deadline,
        status: "OPEN",
      },
    });

    for (const skillName of proj.skills) {
      const skillId = skillMap[skillName];
      if (skillId) {
        await db.projectSkill.create({
          data: {
            projectId: createdProject.id,
            skillId: skillId,
          },
        });
      }
    }
  }
}

// Retrieves all open projects and current student skills
export async function getMarketplaceData(): Promise<{
  projects: ProjectWithDetails[];
  studentSkills: string[];
  allSkills: string[];
}> {
  try {
    // Seed initial values if database is fresh
    await seedIfNeeded();

    // 1. Fetch user (Student) skills
    const user = await currentUser();
    let studentSkills: string[] = [];
    if (user) {
      const studentProfile = await db.user.findUnique({
        where: { clerkId: user.id },
        include: {
          skills: {
            include: {
              skill: true,
            },
          },
        },
      });

      if (studentProfile) {
        studentSkills = studentProfile.skills.map(us => us.skill.name);
      }
    }

    // 2. Fetch all open projects with company and skill relations
    const dbProjects = await db.project.findMany({
      where: { status: "OPEN" },
      include: {
        company: true,
        skills: {
          include: {
            skill: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const projects: ProjectWithDetails[] = dbProjects.map(proj => ({
      id: proj.id,
      title: proj.title,
      description: proj.description,
      budget: proj.budget,
      deadline: proj.deadline,
      companyName: proj.company.name,
      skills: proj.skills.map(ps => ps.skill.name),
    }));

    // 3. Fetch list of all skills for user to choose from
    const dbSkills = await db.skill.findMany();
    const allSkills = dbSkills.map(s => s.name);

    return {
      projects,
      studentSkills,
      allSkills,
    };
  } catch (err) {
    console.error("Error in getMarketplaceData Server Action:", err);
    // Safe fallback in case database connection fails or is not setup yet
    return {
      projects: [],
      studentSkills: [],
      allSkills: [],
    };
  }
}

// Updates the student's skills list in the database
export async function updateStudentSkillsAction(skills: string[]): Promise<boolean> {
  try {
    const user = await currentUser();
    if (!user) return false;

    const studentProfile = await db.user.findUnique({
      where: { clerkId: user.id },
    });

    if (!studentProfile) return false;

    // Delete existing user skills
    await db.userSkill.deleteMany({
      where: { userId: studentProfile.id },
    });

    // Create new relations
    for (const skillName of skills) {
      let skill = await db.skill.findUnique({ where: { name: skillName } });
      if (!skill) {
        skill = await db.skill.create({
          data: {
            name: skillName,
            category: "coding",
            description: "Custom skill",
            demandLevel: 5,
            avgSalary: 75000,
          },
        });
      }

      await db.userSkill.create({
        data: {
          userId: studentProfile.id,
          skillId: skill.id,
          level: "INTERMEDIATE",
        },
      });
    }

    return true;
  } catch (err) {
    console.error("Error in updateStudentSkillsAction:", err);
    return false;
  }
}

export async function createProjectAction(data: {
  title: string;
  description: string;
  budget: number;
  deadlineDays: number;
  skills: string[];
}): Promise<{ success: boolean; error?: string }> {
  try {
    const user = await currentUser();
    if (!user) return { success: false, error: "Unauthorized" };

    const company = await db.company.findUnique({
      where: { clerkId: user.id },
    });
    if (!company) return { success: false, error: "Company profile not found" };

    const deadlineDate = new Date(Date.now() + data.deadlineDays * 24 * 60 * 60 * 1000);

    const project = await db.project.create({
      data: {
        companyId: company.id,
        title: data.title,
        description: data.description,
        budget: data.budget,
        deadline: deadlineDate,
        status: "OPEN",
      },
    });

    for (const skillName of data.skills) {
      let skill = await db.skill.findUnique({ where: { name: skillName } });
      if (!skill) {
        skill = await db.skill.create({
          data: {
            name: skillName,
            category: "coding",
            description: "Custom skill",
            demandLevel: 5,
            avgSalary: 75000,
          },
        });
      }

      await db.projectSkill.create({
        data: {
          projectId: project.id,
          skillId: skill.id,
        },
      });
    }

    return { success: true };
  } catch (err: any) {
    console.error("Error in createProjectAction:", err);
    return { success: false, error: err.message || "Failed to create project" };
  }
}

export async function applyToProjectAction(data: {
  projectId: string;
  proposal: string;
}): Promise<{ success: boolean; error?: string }> {
  try {
    const user = await currentUser();
    if (!user) return { success: false, error: "Unauthorized" };

    const student = await db.user.findUnique({
      where: { clerkId: user.id },
    });
    if (!student) return { success: false, error: "Student profile not found" };

    const existing = await db.projectApplication.findFirst({
      where: {
        projectId: data.projectId,
        studentId: student.id,
      },
    });
    if (existing) return { success: false, error: "You have already applied to this project" };

    await db.projectApplication.create({
      data: {
        projectId: data.projectId,
        studentId: student.id,
        proposal: data.proposal,
        status: "PENDING",
      },
    });

    return { success: true };
  } catch (err: any) {
    console.error("Error in applyToProjectAction:", err);
    return { success: false, error: err.message || "Failed to submit application" };
  }
}

export async function getCompanyDashboardData(): Promise<{
  projects: any[];
  pendingApplicationsCount: number;
  escrowFunded: number;
  totalHired: number;
  companyName: string;
}> {
  try {
    const user = await currentUser();
    if (!user) {
      throw new Error("Unauthorized");
    }

    const company = await db.company.findUnique({
      where: { clerkId: user.id },
    });

    if (!company) {
      throw new Error("Company profile not found");
    }

    // Fetch projects posted by company
    const dbProjects = await db.project.findMany({
      where: { companyId: company.id },
      include: {
        applications: {
          include: {
            student: {
              include: {
                skills: {
                  include: {
                    skill: true
                  }
                }
              }
            }
          }
        }
      },
      orderBy: { createdAt: "desc" },
    });

    // Calculate company stats
    let pendingApplicationsCount = 0;
    let escrowFunded = 0;
    let totalHired = 0;

    const formattedProjects = dbProjects.map(proj => {
      const activeAppsCount = proj.applications.filter(app => app.status === "PENDING").length;
      pendingApplicationsCount += activeAppsCount;

      const hiredAppsCount = proj.applications.filter(app => app.status === "ACCEPTED" || app.status === "COMPLETED").length;
      totalHired += hiredAppsCount;

      if (proj.status === "IN_PROGRESS" || proj.status === "COMPLETED") {
        escrowFunded += proj.budget;
      }

      return {
        id: proj.id,
        title: proj.title,
        description: proj.description,
        budget: proj.budget,
        deadline: proj.deadline,
        status: proj.status,
        applicantsCount: proj.applications.length,
        applications: proj.applications.map(app => ({
          id: app.id,
          status: app.status,
          proposal: app.proposal,
          studentName: app.student.name,
          studentEmail: app.student.email,
          studentSkills: app.student.skills.map(us => us.skill.name),
        }))
      };
    });

    return {
      projects: formattedProjects,
      pendingApplicationsCount,
      escrowFunded,
      totalHired,
      companyName: company.name
    };
  } catch (err: any) {
    console.error("Error in getCompanyDashboardData:", err);
    return {
      projects: [],
      pendingApplicationsCount: 0,
      escrowFunded: 0,
      totalHired: 0,
      companyName: "Company"
    };
  }
}

export async function rejectApplicationAction(applicationId: string): Promise<boolean> {
  try {
    const user = await currentUser();
    if (!user) return false;

    await db.projectApplication.update({
      where: { id: applicationId },
      data: { status: "REJECTED" },
    });

    return true;
  } catch (err) {
    console.error("Error in rejectApplicationAction:", err);
    return false;
  }
}

export async function createRazorpayOrderForApplicationAction(applicationId: string): Promise<{
  success: boolean;
  orderId?: string;
  amount?: number;
  currency?: string;
  keyId?: string;
  error?: string;
}> {
  try {
    const user = await currentUser();
    if (!user) return { success: false, error: "Unauthorized" };

    const application = await db.projectApplication.findUnique({
      where: { id: applicationId },
      include: { project: true },
    });

    if (!application) return { success: false, error: "Application not found" };

    // Amount in paise
    const amount = Math.round(application.project.budget * 100);

    const options = {
      amount,
      currency: "INR",
      receipt: `receipt_${applicationId}`,
    };

    // Lazy load Razorpay to handle dynamically
    const Razorpay = require("razorpay");
    const rzp = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID || "rzp_test_razorpay",
      key_secret: process.env.RAZORPAY_KEY_SECRET || "mock_razorpay_secret",
    });

    const order = await rzp.orders.create(options);

    return {
      success: true,
      orderId: order.id,
      amount: application.project.budget,
      currency: "INR",
      keyId: process.env.RAZORPAY_KEY_ID || "rzp_test_razorpay",
    };
  } catch (err: any) {
    console.error("Error creating Razorpay order:", err);
    return { success: false, error: err.message || "Failed to initiate transaction" };
  }
}

export async function verifyRazorpayPaymentAction(data: {
  applicationId: string;
  razorpayPaymentId: string;
  razorpayOrderId: string;
  razorpaySignature?: string;
}): Promise<{ success: boolean; error?: string }> {
  try {
    const user = await currentUser();
    if (!user) return { success: false, error: "Unauthorized" };

    const application = await db.projectApplication.findUnique({
      where: { id: data.applicationId },
      include: { project: true },
    });

    if (!application) return { success: false, error: "Application not found" };

    // Update application to ACCEPTED
    await db.projectApplication.update({
      where: { id: data.applicationId },
      data: { status: "ACCEPTED", payout: application.project.budget },
    });

    // Update project to IN_PROGRESS
    await db.project.update({
      where: { id: application.projectId },
      data: { status: "IN_PROGRESS" },
    });

    // Create Earning record for Student
    await db.earning.create({
      data: {
        userId: application.studentId,
        amount: application.project.budget,
        projectId: application.projectId,
        razorpayId: data.razorpayPaymentId,
        status: "PENDING",
      },
    });

    return { success: true };
  } catch (err: any) {
    console.error("Error in verifyRazorpayPaymentAction:", err);
    return { success: false, error: err.message || "Failed to capture escrow payment" };
  }
}
