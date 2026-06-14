"use client";

import React, { useState } from "react";
import Link from "next/link";
import { 
  ArrowLeft, 
  Sparkles, 
  Terminal, 
  BookOpen, 
  Cpu, 
  Briefcase, 
  ChevronRight, 
  Send, 
  CheckCircle,
  FileCode,
  Layers
} from "lucide-react";
import { VisualizerGraph, GraphNode, GraphLink } from "@/components/student/VisualizerGraph";
import { SidebarLayout } from "@/components/SidebarLayout";

// Pre-configured templates based on user projects
const TEMPLATE_GROCERY: GraphNode[] = [
  {
    id: "ui-home",
    label: "GroceryApp.tsx",
    type: "ui",
    description: "Main dashboard shell with dynamic components.",
    details: "Coordinates recipe estimation, monthly budgeting, voice assistance, and price comparisons.",
    fileSize: "18.4 KB",
    tech: "Next.js Client Component",
    codeSnippet: `export function GroceryApp() {
  const [activeTab, setActiveTab] = useState("search");
  const [voiceQuery, setVoiceQuery] = useState("");
  // ...
  return <div className="app-shell">...</div>;
}`,
    juniorExplain: "Yeh file main page ka structure banati hai. Isme alag-alag tabs hain jo state se switch hote hain.",
    architectExplain: "Client component serving as the layout orchestration. Manages React State context and renders secondary modals dynamically.",
    pmExplain: "Main dashboard that increases user engagement by allowing seamless transition between pricing, voice search, and scanners.",
    x: 400,
    y: 100
  },
  {
    id: "ui-scanner",
    label: "ImageScannerModal.tsx",
    type: "ui",
    description: "Interactive camera viewfinder interface.",
    details: "Controls mobile camera capture, parses coordinates, and triggers Gemini Vision image analysis API.",
    fileSize: "12.8 KB",
    tech: "React Camera & Canvas API",
    codeSnippet: `export function ImageScannerModal({ onClose }) {
  const videoRef = useRef(null);
  // ...
  return <div className="scanner-viewfinder">...</div>;
}`,
    juniorExplain: "Yeh phone ka camera open karti hai aur uspar visual brackets show karti hai taaki photo achi click ho.",
    architectExplain: "Provides viewfinder alignment bounds and outputs Base64 encoded payload to the /api/ai/vision route.",
    pmExplain: "Core feature allowing grocery-list photo parsing. Eliminates 90% manual search effort for students shopping in bulk.",
    x: 200,
    y: 180
  },
  {
    id: "ui-planner",
    label: "MonthlyPlanner.tsx",
    type: "ui",
    description: "4-week breakdown interface.",
    details: "Presents monthly requirement templates, platforms selection logic, and WhatsApp sharing payload.",
    fileSize: "14.2 KB",
    tech: "Tailwind UI + WhatsApp Sharing Integration",
    juniorExplain: "Yeh page students ko mahine bhar ke ration ka budget aur distribution 4 weeks mein break karke dikhata hai.",
    architectExplain: "Dynamic UI consuming API payload, allowing node-level toggles and generating deep link payload for WhatsApp API.",
    pmExplain: "Retains long-term active users by automating monthly family spending schedules and simplifying share options.",
    x: 600,
    y: 180
  },
  {
    id: "action-search",
    label: "api/ai/search/route.ts",
    type: "action",
    description: "AI Smart Search Endpoint.",
    details: "Invokes Google Gemini SDK to structure natural language queries ('milk under 60') into Postgres query filters.",
    fileSize: "4.8 KB",
    tech: "NextJS Server API + Gemini API SDK",
    codeSnippet: `export function POST(req: Request) {
  const { query } = await req.json();
  const structured = await gemini.parse(query);
  return Response.json(structured);
}`,
    juniorExplain: "Yeh server route hai jo Google Gemini AI ko call karta hai natural search query samajhne ke liye.",
    architectExplain: "API Route executing lightweight LLM prompt parameters, validating constraints, and formulating Postgres DSL filters.",
    pmExplain: "AI Search increases matching conversion rates by letting users describe budgets naturally instead of using drop downs.",
    x: 400,
    y: 280
  },
  {
    id: "action-vision",
    label: "api/ai/vision/route.ts",
    type: "action",
    description: "Gemini Vision Analyzer Route.",
    details: "Parses captured list image, extracts item names & quantities, and runs similarity matches against product tables.",
    fileSize: "6.2 KB",
    tech: "Gemini Pro Vision + Similarity Search",
    juniorExplain: "Yeh image handler hai jo photo se text extract karke unhe market prices ke sath coordinate karta hai.",
    architectExplain: "OCR pipeline endpoint receiving Base64 payload, calling Gemini Vision models, and joining outputs on DB vectors.",
    pmExplain: "The magical 'snap to list' feature. Leverages state-of-the-art vision models to index handwritten notes directly to pricing tables.",
    x: 200,
    y: 280
  },
  {
    id: "db-products",
    label: "schema.prisma (Products)",
    type: "db",
    description: "Grocery Product Catalog & Pricing Table.",
    details: "Stores products with corresponding pricing entries mapped to Zepto, BigBasket, and Blinkit platforms.",
    fileSize: "2.1 KB",
    tech: "PostgreSQL database",
    codeSnippet: `model Product {
  id        String   @id @default(cuid())
  name      String
  zeptoPrice Float
  blinkitPrice Float
  bbPrice   Float
}`,
    juniorExplain: "Database table jahan har item ke prices alag-alag delivery apps ke according save hote hain.",
    architectExplain: "Postgres schema indexed by product name search vectors, hosting foreign relations to platforms and category tables.",
    pmExplain: "Data catalog that fuels the comparative price-engine. Keeps prices up-to-date and tracks overall savings margins.",
    x: 400,
    y: 450
  }
];

const TEMPLATE_GROCERY_LINKS: GraphLink[] = [
  { source: "ui-home", target: "action-search", label: "calls api" },
  { source: "ui-home", target: "ui-planner", label: "shares state" },
  { source: "ui-scanner", target: "action-vision", label: "sends base64" },
  { source: "ui-home", target: "ui-scanner", label: "opens modal" },
  { source: "action-search", target: "db-products", label: "queries db" },
  { source: "action-vision", target: "db-products", label: "reads products" }
];

const TEMPLATE_SKILLBRIDGE_GRAPH: GraphNode[] = [
  {
    id: "ui-dashboard",
    label: "student/dashboard/page.tsx",
    type: "ui",
    description: "Student dashboard landing view Scaffolding.",
    details: "Renders student wallet balance, skills badges, recommended projects, and quick action redirects.",
    fileSize: "9.5 KB",
    tech: "Next.js Server Component + Clerk Auth",
    juniorExplain: "Yeh dashboard student ka wallet balance, completed badges aur task updates dikhata hai.",
    architectExplain: "Primary user router dashboard interface. Feeds current clerk context validation and renders interactive widgets.",
    pmExplain: "Core student landing screen. Highlights earnings milestones to drive student engagement and learning consistency.",
    x: 400,
    y: 100
  },
  {
    id: "action-check",
    label: "actions.ts (checkUserRole)",
    type: "action",
    description: "Database role verification action.",
    details: "Server Action validating user type (STUDENT, COMPANY, or ADMIN) on Clerk authenticate callbacks.",
    fileSize: "1.5 KB",
    tech: "NextJS Server Actions + Clerk Context",
    codeSnippet: `export async function checkUserRole(clerkId: string) {
  const student = await db.user.findUnique({ where: { clerkId } });
  if (student) return { role: student.role, onboardingCompleted: true };
  // ...
}`,
    juniorExplain: "Yeh check karta hai ki user user hai ya company, aur onboarding complete hui hai ya nahi.",
    architectExplain: "Secure Server action executing queries in isolation. Isolates client-side logic from database configurations.",
    pmExplain: "Ensures role-specific layout paths, preventing un-onboarded users from accessing protected dashboards.",
    x: 400,
    y: 260
  },
  {
    id: "db-user",
    label: "schema.prisma (User)",
    type: "db",
    description: "User Schema Model representation.",
    details: "Stores student info, linked clerk IDs, college details, bio, skills, and earning relations.",
    fileSize: "3.2 KB",
    tech: "PostgreSQL Database Model",
    juniorExplain: "Yeh database model hai jo hamare database mein student ki email, name, college data save rakhta hai.",
    architectExplain: "Core entity mapping Postgres relational integrity to user logins, and enforcing role policies.",
    pmExplain: "Student profile foundation. Enables personalized micro-project matching based on their college and verified skillsets.",
    x: 300,
    y: 420
  },
  {
    id: "db-company",
    label: "schema.prisma (Company)",
    type: "db",
    description: "Company Schema Model representation.",
    details: "Stores company metadata, verification indices, posted project relations, and industry category fields.",
    fileSize: "2.8 KB",
    tech: "PostgreSQL Database Model",
    juniorExplain: "Yeh table businesses ke attributes save karta hai, taaki companies post kar sakein projects.",
    architectExplain: "Relational entity mapped to company profiles. Enforces 1-to-many relationship mapping projects to companies.",
    pmExplain: "The supply-side database entity. Links hiring companies to available skill channels in the marketplace.",
    x: 500,
    y: 420
  }
];

const TEMPLATE_SKILLBRIDGE_LINKS: GraphLink[] = [
  { source: "ui-dashboard", target: "action-check", label: "verifies role" },
  { source: "action-check", target: "db-user", label: "checks student table" },
  { source: "action-check", target: "db-company", label: "checks company table" }
];

export default function UnderstandAnythingPage() {
  const [selectedTemplate, setSelectedTemplate] = useState<"grocery" | "skillbridge">("skillbridge");
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(TEMPLATE_SKILLBRIDGE_GRAPH[0]);
  const [persona, setPersona] = useState<"junior" | "architect" | "pm">("junior");
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState<Array<{ sender: "user" | "ai"; text: string }>>([
    { sender: "ai", text: "Select any node in the graph above to explore its layout and get a contextual analysis based on your selected persona!" }
  ]);

  const activeNodes = selectedTemplate === "grocery" ? TEMPLATE_GROCERY : TEMPLATE_SKILLBRIDGE_GRAPH;
  const activeLinks = selectedTemplate === "grocery" ? TEMPLATE_GROCERY_LINKS : TEMPLATE_SKILLBRIDGE_LINKS;

  const handleTemplateChange = (template: "grocery" | "skillbridge") => {
    setSelectedTemplate(template);
    const initialNode = template === "grocery" ? TEMPLATE_GROCERY[0] : TEMPLATE_SKILLBRIDGE_GRAPH[0];
    setSelectedNode(initialNode);
    setChatMessages([
      { sender: "ai", text: `Switched template to ${template === "grocery" ? "GroceryCompare AI" : "SkillBridge Base"}. Select nodes to start analyzing.` }
    ]);
  };

  const handleNodeSelect = (node: GraphNode) => {
    setSelectedNode(node);
    setChatMessages(prev => [
      ...prev,
      { sender: "ai", text: `Analyzing node "${node.label}"... Selected persona: ${persona === "junior" ? "Junior Developer" : persona === "architect" ? "System Architect" : "Product Manager"}.` }
    ]);
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userText = chatInput;
    setChatInput("");
    setChatMessages(prev => [...prev, { sender: "user", text: userText }]);

    // Simulated AI response based on node and persona
    setTimeout(() => {
      let aiText = "";
      const nodeName = selectedNode ? selectedNode.label : "General Project";

      if (userText.toLowerCase().includes("how") || userText.toLowerCase().includes("explain")) {
        if (selectedNode) {
          aiText = persona === "junior" 
            ? `Easy! ${selectedNode.label} is structured using ${selectedNode.tech || "TypeScript"}. ${selectedNode.juniorExplain}`
            : persona === "architect"
            ? `Architectural Context for ${selectedNode.label}: ${selectedNode.architectExplain}. File size: ${selectedNode.fileSize || "N/A"}.`
            : `Business Value Impact: ${selectedNode.pmExplain}`;
        } else {
          aiText = "Please select a specific node in the dependency graph first so I can give you a targeted explanation.";
        }
      } else if (userText.toLowerCase().includes("tech") || userText.toLowerCase().includes("language")) {
        aiText = selectedNode 
          ? `The component "${selectedNode.label}" is built using: ${selectedNode.tech || "Modern Tech Stack"}.`
          : "Most of the workspace uses TypeScript, Next.js App Router, Tailwind CSS, and Prisma.";
      } else if (userText.toLowerCase().includes("roadmap") || userText.toLowerCase().includes("learn")) {
        aiText = `To master codebase architecture like "${nodeName}", you should: 1. Understand asynchronous data flow, 2. Map backend Server Actions to Prisma mappings, and 3. Practice tracing import pipelines from UI pages down to Postgres schemas.`;
      } else {
        aiText = `Understood your query regarding ${nodeName}. As a ${persona.toUpperCase()} specialist, here is what is critical: ${selectedNode ? (persona === "junior" ? selectedNode.juniorExplain : persona === "architect" ? selectedNode.architectExplain : selectedNode.pmExplain) : "Codebases are visual networks of logic."}`;
      }

      setChatMessages(prev => [...prev, { sender: "ai", text: aiText }]);
    }, 600);
  };

  return (
    <SidebarLayout role="STUDENT">
      <div className="space-y-10">
        
        {/* Title & Introduction */}
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-6 border-b border-white/10 pb-8">
          <div>
            <div className="badge-minimal mb-3">
              <Sparkles className="w-3 h-3 animate-pulse" />
              <span>AI dependency visualizer</span>
            </div>
            <h1 className="font-heading font-black text-3xl sm:text-4xl text-white uppercase tracking-tight">
              Codebase Visualizer
            </h1>
            <p className="text-neutral-400 text-xs sm:text-sm mt-1 font-bold">
              Interact with software modules and explore dependencies in real-time.
            </p>
          </div>

          {/* Template Switcher */}
          <div className="flex p-1 bg-black border border-white/10 rounded-sm">
            <button
              onClick={() => handleTemplateChange("skillbridge")}
              className={`px-4 py-2 rounded-sm text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                selectedTemplate === "skillbridge" 
                  ? "bg-[#00E676] text-black" 
                  : "text-neutral-400 hover:text-white"
              }`}
            >
              SkillBridge
            </button>
            <button
              onClick={() => handleTemplateChange("grocery")}
              className={`px-4 py-2 rounded-sm text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                selectedTemplate === "grocery" 
                  ? "bg-[#00E676] text-black" 
                  : "text-neutral-400 hover:text-white"
              }`}
            >
              GroceryCompare
            </button>
          </div>
        </div>

        {/* Main content grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Visualizer Canvas Area (Left & Center) */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center bg-black border border-white/10 rounded-sm p-5 gap-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-neutral-900 border border-white/10 flex items-center justify-center text-[#00E676] rounded-sm">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-[9px] font-bold text-neutral-400 uppercase tracking-wider">Active Workspace</h3>
                  <span className="text-xs font-bold text-white leading-none uppercase tracking-wide">
                    {selectedTemplate === "skillbridge" ? "SkillBridge India Scaffold" : "GroceryCompare Platform"}
                  </span>
                </div>
              </div>

              {/* Node status statistics */}
              <div className="flex gap-4 text-[9px] font-bold uppercase tracking-wider">
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                  <span className="text-neutral-400">UI ({activeNodes.filter(n => n.type === "ui").length})</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />
                  <span className="text-neutral-400">API ({activeNodes.filter(n => n.type === "action").length})</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#00E676]" />
                  <span className="text-neutral-400">DB ({activeNodes.filter(n => n.type === "db").length})</span>
                </div>
              </div>
            </div>

            {/* Visualizer Component */}
            <div className="overflow-hidden rounded-sm border border-white/10 bg-black">
              <VisualizerGraph
                nodes={activeNodes}
                links={activeLinks}
                selectedNode={selectedNode}
                onSelectNode={handleNodeSelect}
              />
            </div>

            {/* Persona selection view */}
            <div className="card-minimal p-6 sm:p-8 bg-black">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                <div>
                  <h3 className="font-heading font-bold text-base text-white uppercase tracking-wide">Persona Explanations</h3>
                  <p className="text-xs text-neutral-400 mt-0.5 font-semibold">Toggle viewpoint filters to explain codes according to your role.</p>
                </div>

                <div className="flex p-1 bg-black border border-white/10 rounded-sm">
                  {(["junior", "architect", "pm"] as const).map((p) => (
                    <button
                      key={p}
                      onClick={() => setPersona(p)}
                      className={`px-3.5 py-1.5 rounded-sm text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                        persona === p
                          ? "bg-[#00E676] text-black font-extrabold"
                          : "text-neutral-400 hover:text-white"
                      }`}
                    >
                      {p === "pm" ? "Product" : p === "junior" ? "Junior Dev" : "Architect"}
                    </button>
                  ))}
                </div>
              </div>

              {/* Persona Context Card */}
              {selectedNode ? (
                <div className="p-5 rounded-sm bg-neutral-900 border border-white/5 flex gap-4 items-start">
                  <div className="w-9 h-9 bg-neutral-950 border border-white/10 flex items-center justify-center text-[#00E676] shrink-0">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      <span className="text-[9px] font-bold text-[#00E676] uppercase tracking-wider">
                        {persona === "junior" ? "Junior Developer" : persona === "architect" ? "System Architect" : "Product Manager"}
                      </span>
                      <span className="text-[9px] text-neutral-400 font-bold uppercase tracking-wider">• Context: {selectedNode.label}</span>
                    </div>
                    <p className="text-xs sm:text-sm leading-relaxed text-white font-semibold">
                      {persona === "junior" && selectedNode.juniorExplain}
                      {persona === "architect" && selectedNode.architectExplain}
                      {persona === "pm" && selectedNode.pmExplain}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="p-8 text-center text-neutral-400 border border-dashed border-white/10 rounded-sm text-xs font-bold uppercase tracking-wider">
                  Select a node from the canvas to see explanations.
                </div>
              )}
            </div>
          </div>

          {/* Node Details & AI Assistant Chat */}
          <div className="space-y-6">
            
            {/* Selected Node Details Card */}
            <div className="card-minimal p-6 bg-black">
              <h3 className="font-heading font-bold text-sm text-white uppercase tracking-wider mb-4 flex items-center gap-2.5">
                <FileCode className="w-4.5 h-4.5 text-[#00E676]" /> Component Details
              </h3>

              {selectedNode ? (
                <div className="space-y-5">
                  <div>
                    <div className="text-xl font-heading font-black text-white uppercase tracking-wide leading-none">{selectedNode.label}</div>
                    <span className="inline-block mt-2 px-2 py-0.5 rounded-full bg-neutral-900 border border-[#00E676]/30 text-[9px] font-bold text-[#00E676] tracking-wider uppercase">
                      {selectedNode.type} Layer
                    </span>
                  </div>

                  <hr className="border-white/10" />

                  <p className="text-xs text-neutral-400 leading-relaxed font-semibold">
                    {selectedNode.details}
                  </p>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="p-3 bg-neutral-900 border border-white/5 rounded-sm">
                      <span className="text-[9px] text-neutral-400 uppercase block mb-1 font-bold">File Size</span>
                      <span className="font-bold text-white">{selectedNode.fileSize || "1.2 KB"}</span>
                    </div>
                    <div className="p-3 bg-neutral-900 border border-white/5 rounded-sm">
                      <span className="text-[9px] text-neutral-400 uppercase block mb-1 font-bold">Tech</span>
                      <span className="font-bold text-white truncate block">{selectedNode.tech || "TypeScript"}</span>
                    </div>
                  </div>

                  {selectedNode.codeSnippet && (
                    <div>
                      <span className="text-[9px] font-bold text-neutral-400 block mb-2 uppercase tracking-wide">Primary Exports:</span>
                      <pre className="p-3 bg-neutral-950 rounded-sm text-[9px] font-mono text-emerald-400 overflow-x-auto border border-white/5 max-h-40 scrollbar-thin">
                        {selectedNode.codeSnippet}
                      </pre>
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-8 text-center text-neutral-400 border border-dashed border-white/10 rounded-sm text-xs font-bold uppercase tracking-wider">
                  Select a node to review specifications.
                </div>
              )}
            </div>

            {/* AI Explorer Chat Panel */}
            <div className="card-minimal p-6 flex flex-col h-[420px] bg-black">
              <h3 className="font-heading font-bold text-sm text-white uppercase tracking-wider mb-4 flex items-center gap-2.5">
                <Terminal className="w-4.5 h-4.5 text-[#00E676]" /> Codebase Assistant
              </h3>

              {/* Message List */}
              <div className="flex-1 overflow-y-auto space-y-3 mb-4 pr-1 text-xs max-h-68 scrollbar-thin">
                {chatMessages.map((msg, i) => (
                  <div 
                    key={i} 
                    className={`p-3 rounded-sm max-w-[85%] leading-relaxed border ${
                      msg.sender === "user" 
                        ? "bg-[#00E676]/10 text-white ml-auto border-[#00E676]/20" 
                        : "bg-neutral-900/40 text-neutral-400 mr-auto border-white/5"
                    }`}
                  >
                    <span className="font-bold block mb-1 text-[8px] uppercase tracking-wider text-[#00E676]">
                      {msg.sender === "user" ? "You" : "AI"}
                    </span>
                    <span className="font-semibold">{msg.text}</span>
                  </div>
                ))}
              </div>

              {/* Input Form */}
              <form onSubmit={handleSendMessage} className="flex gap-2 border-t border-white/5 pt-4">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Ask a question..."
                  className="input-minimal text-xs py-1.5"
                />
                <button
                  type="submit"
                  className="w-8 h-8 rounded-sm bg-[#00E676] text-black flex items-center justify-center hover:opacity-90 hover:scale-105 transition-all cursor-pointer shrink-0"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>
            
          </div>
        </div>
      </div>
    </SidebarLayout>
  );
}
