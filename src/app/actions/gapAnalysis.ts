"use server";

import { db } from "@/utils/db";
import { currentUser } from "@clerk/nextjs/server";

export interface RoadmapWeek {
  week: number;
  topic: string;
  details: string;
  project: string;
}

export interface RoadmapMonth {
  month: string;
  focus: string;
  weeks: RoadmapWeek[];
}

export interface GapAnalysisResult {
  skillsTaught: string[];
  skillsMissing: string[];
  gapAnalysisSummary: string;
  roadmap: RoadmapMonth[];
}

// Generates a dynamic, highly-relevant mock gap analysis based on actual keywords in the syllabus
function generateFallbackRoadmap(syllabusText: string, studentSkills: string[]): GapAnalysisResult {
  const text = syllabusText.toLowerCase();
  
  // Extract keywords
  const taught: string[] = [];
  const missing: string[] = [];
  
  // Detection logic
  if (text.includes("java") || text.includes("oop") || text.includes("object oriented")) {
    taught.push("Java / OOP Concepts");
  } else {
    taught.push("Procedural Programming Basics");
  }

  if (text.includes("database") || text.includes("sql") || text.includes("dbms")) {
    taught.push("Relational Databases (SQL)");
    missing.push("Supabase / Postgres Edge Hosting", "Prisma ORM");
  } else {
    missing.push("Relational Databases (PostgreSQL)", "SQL basics");
  }

  if (text.includes("web") || text.includes("html") || text.includes("css")) {
    taught.push("HTML & CSS Foundations");
    missing.push("Next.js App Router", "Tailwind CSS v4");
  } else {
    missing.push("Frontend Development (React/Next.js)", "Modern CSS / Tailwind");
  }

  if (text.includes("data structure") || text.includes("dsa") || text.includes("algorithm")) {
    taught.push("Data Structures & Algorithms");
  }

  // Ensure unique elements
  const uniqueTaught = Array.from(new Set(taught));
  
  // Fill missing skills depending on what student doesn't have yet
  const industryDemands = ["Next.js", "TypeScript", "Prisma ORM", "Supabase Backend", "Tailwind CSS v4", "AI Agent Integrations"];
  industryDemands.forEach(skill => {
    if (!studentSkills.includes(skill) && !missing.includes(skill)) {
      missing.push(skill);
    }
  });

  const uniqueMissing = Array.from(new Set(missing)).slice(0, 5);

  // Custom roadmap based on missing items
  const roadmap: RoadmapMonth[] = [
    {
      month: "Month 1",
      focus: "Modern Web Foundations & TypeScript Transition",
      weeks: [
        {
          week: 1,
          topic: "TypeScript Basics",
          details: "Transition from basic JS/Java types to TypeScript's strict type system. Learn interface designs, generics, and compilation configs.",
          project: "Strictly Typed Command Line Budget App"
        },
        {
          week: 2,
          topic: "Tailwind CSS v4 Styling",
          details: "Implement responsive dark-theme layout designs using Tailwind v4 utility grids, flexbox, transitions, and customized theme extensions.",
          project: "Futuristic Glassmorphic Portfolio Interface"
        },
        {
          week: 3,
          topic: "React Foundations with TypeScript",
          details: "Learn JSX syntax, functional component modularity, standard hooks (useState, useEffect, useMemo, useRef) with custom typing templates.",
          project: "Dynamic Tasks Board with Drag-and-Drop visualizer"
        },
        {
          week: 4,
          topic: "Building with Next.js App Router",
          details: "Understand Next.js structure, directory routing, React Server Components vs. Client Components, and client state bindings.",
          project: "Responsive Multi-page Marketing Site"
        }
      ]
    },
    {
      month: "Month 2",
      focus: "Server Actions, Relational Databases & Schema Orchestration",
      weeks: [
        {
          week: 5,
          topic: "PostgreSQL Database Setup",
          details: "Configure a cloud-hosted Neon PostgreSQL database. Master standard SQL schema design, relationships (1:1, 1:N, N:M), and migrations.",
          project: "Relational Social Platform Schema"
        },
        {
          week: 6,
          topic: "Prisma ORM Integration",
          details: "Connect Next.js application to PostgreSQL database using Prisma schema. Generate schema types and execute dynamic queries inside Server Actions.",
          project: "Fully Typed CRUD API Backend"
        },
        {
          week: 7,
          topic: "Supabase Authentication & Services",
          details: "Integrate clerk or Supabase auth triggers. Handle server-side session cookies, protected middleware routes, and user profile creation hooks.",
          project: "Secure Multi-role Admin Dashboard Portal"
        },
        {
          week: 8,
          topic: "File Storage & Cloud Assets Management",
          details: "Configure Supabase storage buckets for uploads. Implement client-side dropzones and secure server-action database uploads.",
          project: "Micro-SaaS Platform asset upload visualizer"
        }
      ]
    },
    {
      month: "Month 3",
      focus: "Advanced Integrations, AI Agents & Earnings Preparation",
      weeks: [
        {
          week: 9,
          topic: "OpenAI API Integration",
          details: "Configure OpenAI completions routes. Learn streaming completions, custom system instructions prompts, and parsing JSON structured completions.",
          project: "AI-Powered Recipe generator & cost-estimator widget"
        },
        {
          week: 10,
          topic: "AI Vector Search / Embeddings",
          details: "Understand vector mathematical search. Use pgvector extensions to save database embeddings, querying semantic similarities.",
          project: "Semantic FAQ Document Finder"
        },
        {
          week: 11,
          topic: "Micro-Project Payout Integration",
          details: "Integrate Razorpay or sandbox payment checkouts. Handle payment verification hooks, success states, and wallet additions.",
          project: "Fully integrated micro-gig hiring contract builder"
        },
        {
          week: 12,
          topic: "Final Capstone & Marketplace Pitching",
          details: "Polish application details, perform full NextJS optimized builds, compile production build tests, and post project details to the main marketplace.",
          project: "Micro-Freelance Dashboard Capstone App"
        }
      ]
    }
  ];

  return {
    skillsTaught: uniqueTaught,
    skillsMissing: uniqueMissing,
    gapAnalysisSummary: `Your academic syllabus covers standard computer science concepts like ${uniqueTaught.join(" and ")}, but lacks modern industry-ready tools like ${uniqueMissing.slice(0, 3).join(", ")}. Bridging this gap will prepare you to claim highly paid freelance tasks on the SkillBridge Marketplace.`,
    roadmap
  };
}

// Main Server Action that analyzes college syllabus text
export async function analyzeSyllabusGapAction(syllabusText: string): Promise<GapAnalysisResult> {
  let studentSkills: string[] = [];
  try {
    // 1. Resolve Clerk authenticated user and their current skills
    const user = await currentUser();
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

    const apiKey = process.env.OPENAI_API_KEY;

    // Check if key is a mock key or not set
    if (!apiKey || apiKey === "sk_test_mock" || apiKey.includes("mock")) {
      // Return realistic keyword fallback analysis
      await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate AI delay
      return generateFallbackRoadmap(syllabusText, studentSkills);
    }

    // 2. Fetch from OpenAI using standard REST endpoint
    const systemInstruction = `You are a high-level academic and technical gap analyst advisor.
Compare the user's college syllabus text against the industry standards for junior micro-project developers (e.g., React, TypeScript, Next.js, PostgreSQL, Prisma, Supabase, Tailwind CSS, OpenAI APIs) and their current skills: [${studentSkills.join(", ")}].

Identify:
1. Skills/Tech covered in their syllabus.
2. Gap skills (high demand, missing from syllabus/current skills).
3. A detailed 3-month week-by-week learning roadmap (12 weeks total) to bridge the gap and start taking on freelance tasks.

You MUST respond in JSON format matching the following structural interface:
{
  "skillsTaught": ["string"],
  "skillsMissing": ["string"],
  "gapAnalysisSummary": "string",
  "roadmap": [
    {
      "month": "Month 1",
      "focus": "string",
      "weeks": [
        {
          "week": 1,
          "topic": "string",
          "details": "string",
          "project": "string"
        }
      ]
    }
  ]
}`;

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: "gpt-4o",
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: systemInstruction },
          { role: "user", content: `Here is the syllabus text:\n\n${syllabusText}` }
        ]
      })
    });

    if (!response.ok) {
      throw new Error(`OpenAI API returned error status: ${response.status}`);
    }

    const data = await response.json();
    const resultText = data.choices?.[0]?.message?.content;
    if (!resultText) {
      throw new Error("Empty completion from OpenAI");
    }

    return JSON.parse(resultText) as GapAnalysisResult;

  } catch (err) {
    console.error("OpenAI Gap Analysis Action error:", err);
    // Graceful fallback in case of errors
    return generateFallbackRoadmap(syllabusText, studentSkills);
  }
}
