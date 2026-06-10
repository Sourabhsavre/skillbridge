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
    codeSnippet: `export async function POST(req: Request) {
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

const TEMPLATE_SKILLBRIDGE: GraphNode[] = [
  {
    id: "ui-dashboard",
    label: "student/dashboard/page.tsx",
    type: "ui",
    description: "Student dashboard landing view.",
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
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(TEMPLATE_SKILLBRIDGE[0]);
  const [persona, setPersona] = useState<"junior" | "architect" | "pm">("junior");
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState<Array<{ sender: "user" | "ai"; text: string }>>([
    { sender: "ai", text: "Select any node in the graph above to explore its layout and get a contextual analysis based on your selected persona!" }
  ]);

  const activeNodes = selectedTemplate === "grocery" ? TEMPLATE_GROCERY : TEMPLATE_SKILLBRIDGE;
  const activeLinks = selectedTemplate === "grocery" ? TEMPLATE_GROCERY_LINKS : TEMPLATE_SKILLBRIDGE_LINKS;

  const handleTemplateChange = (template: "grocery" | "skillbridge") => {
    setSelectedTemplate(template);
    const initialNode = template === "grocery" ? TEMPLATE_GROCERY[0] : TEMPLATE_SKILLBRIDGE[0];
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
    <div className="min-h-screen bg-dark-bg text-text-primary font-sans relative">
      {/* Visual background accents */}
      <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[140px] pointer-events-none -z-10" />
      <div className="absolute bottom-0 left-1/4 w-[500px] h-[500px] bg-accent/5 rounded-full blur-[140px] pointer-events-none -z-10" />

      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b border-white/5 bg-[#0A0A0F]/75 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link 
              href="/student/dashboard" 
              className="p-2.5 rounded-xl border border-white/10 hover:bg-white/5 text-text-secondary hover:text-white transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary to-accent flex items-center justify-center font-heading font-black text-xl text-black shadow-lg shadow-accent/10">
                UA
              </div>
              <div>
                <span className="font-heading font-bold text-xl tracking-tight text-white flex items-center gap-1.5">
                  Understand<span className="text-accent">Anything</span>
                  <span className="px-2 py-0.5 rounded-full bg-accent/10 border border-accent/20 text-[9px] font-bold text-accent tracking-wider uppercase">
                    AI Visualizer
                  </span>
                </span>
                <p className="text-[10px] text-text-secondary">Explore complex codebases visually</p>
              </div>
            </div>
          </div>

          {/* Template Switcher */}
          <div className="flex p-1 bg-white/5 border border-white/10 rounded-2xl">
            <button
              onClick={() => handleTemplateChange("skillbridge")}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                selectedTemplate === "skillbridge" 
                  ? "bg-primary text-white" 
                  : "text-text-secondary hover:text-white"
              }`}
            >
              SkillBridge Base
            </button>
            <button
              onClick={() => handleTemplateChange("grocery")}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                selectedTemplate === "grocery" 
                  ? "bg-primary text-white" 
                  : "text-text-secondary hover:text-white"
              }`}
            >
              GroceryCompare AI
            </button>
          </div>
        </div>
      </header>

      {/* Main content grid */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Visualizer Canvas Area (Left & Center) */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex justify-between items-center bg-[#14141F]/60 border border-white/5 rounded-2xl p-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-accent/10 border border-accent/20 flex items-center justify-center text-accent">
                  <Layers className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider">Active Workspace</h3>
                  <span className="text-sm font-semibold text-text-secondary">
                    {selectedTemplate === "skillbridge" ? "SkillBridge India Project Scaffold" : "GroceryCompare Platform Demo"}
                  </span>
                </div>
              </div>

              {/* Node status statistics */}
              <div className="flex gap-4 text-xs font-medium">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                  <span className="text-text-secondary">UI Pages ({activeNodes.filter(n => n.type === "ui").length})</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-purple-500" />
                  <span className="text-text-secondary">Actions/API ({activeNodes.filter(n => n.type === "action").length})</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-green-500" />
                  <span className="text-text-secondary">DB Model ({activeNodes.filter(n => n.type === "db").length})</span>
                </div>
              </div>
            </div>

            {/* Visualizer Component */}
            <VisualizerGraph
              nodes={activeNodes}
              links={activeLinks}
              selectedNode={selectedNode}
              onSelectNode={handleNodeSelect}
            />

            {/* Persona adaptive selection view */}
            <div className="bg-dark-card border border-white/5 rounded-3xl p-6 relative overflow-hidden">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                <div>
                  <h3 className="font-heading font-bold text-lg text-white">Persona-Adaptive Explanations</h3>
                  <p className="text-xs text-text-secondary mt-0.5">Toggle viewpoint filters to explain codes according to your role.</p>
                </div>

                <div className="flex p-1 bg-white/5 border border-white/10 rounded-2xl">
                  {(["junior", "architect", "pm"] as const).map((p) => (
                    <button
                      key={p}
                      onClick={() => setPersona(p)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold capitalize transition-all cursor-pointer ${
                        persona === p
                          ? "bg-accent text-black font-bold"
                          : "text-text-secondary hover:text-white"
                      }`}
                    >
                      {p === "pm" ? "Product Manager" : p === "junior" ? "Junior Dev" : "System Architect"}
                    </button>
                  ))}
                </div>
              </div>

              {/* Persona Context Card */}
              {selectedNode ? (
                <div className="p-5 rounded-2xl bg-white/5 border border-white/5 flex gap-4 items-start">
                  <div className="w-10 h-10 rounded-xl bg-accent/15 border border-accent/20 flex items-center justify-center text-accent shrink-0">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="text-xs font-bold text-accent uppercase tracking-wider">
                        {persona === "junior" ? "Junior Developer Viewpoint" : persona === "architect" ? "System Architect Viewpoint" : "Product Manager Viewpoint"}
                      </span>
                      <span className="text-[10px] text-text-secondary">• Context: {selectedNode.label}</span>
                    </div>
                    <p className="text-sm leading-relaxed text-text-primary">
                      {persona === "junior" && selectedNode.juniorExplain}
                      {persona === "architect" && selectedNode.architectExplain}
                      {persona === "pm" && selectedNode.pmExplain}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="p-8 text-center text-text-secondary border border-dashed border-white/10 rounded-2xl">
                  Select a node from the canvas to see its role-adaptive explanations.
                </div>
              )}
            </div>
          </div>

          {/* Node Details & AI Assistant Chat (Right Sidebar) */}
          <div className="space-y-6">
            
            {/* Selected Node Details Card */}
            <div className="bg-dark-card border border-white/5 rounded-3xl p-6">
              <h3 className="font-heading font-bold text-lg text-white mb-4 flex items-center gap-2">
                <FileCode className="w-5 h-5 text-accent" /> Component details
              </h3>

              {selectedNode ? (
                <div className="space-y-4">
                  <div>
                    <div className="text-2xl font-heading font-black text-white">{selectedNode.label}</div>
                    <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full bg-primary/20 border border-primary/30 text-[10px] font-bold text-accent tracking-wider uppercase">
                      {selectedNode.type} layer
                    </span>
                  </div>

                  <hr className="border-white/5" />

                  <p className="text-sm text-text-secondary leading-relaxed">
                    {selectedNode.details}
                  </p>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="p-3 bg-white/5 border border-white/5 rounded-xl">
                      <span className="text-[10px] text-text-secondary uppercase block mb-1">File Size</span>
                      <span className="font-bold text-white">{selectedNode.fileSize || "1.2 KB"}</span>
                    </div>
                    <div className="p-3 bg-white/5 border border-white/5 rounded-xl">
                      <span className="text-[10px] text-text-secondary uppercase block mb-1">Technology</span>
                      <span className="font-bold text-white">{selectedNode.tech || "TypeScript"}</span>
                    </div>
                  </div>

                  {selectedNode.codeSnippet && (
                    <div>
                      <span className="text-xs font-bold text-text-secondary block mb-1.5">Primary Exports / Code Structure:</span>
                      <pre className="p-3 bg-neutral-950 rounded-xl text-[11px] font-mono text-green-400 overflow-x-auto border border-white/5 max-h-40">
                        {selectedNode.codeSnippet}
                      </pre>
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-8 text-center text-text-secondary border border-dashed border-white/10 rounded-2xl">
                  Select a node to review its code specifications.
                </div>
              )}
            </div>

            {/* AI Explorer Chat Panel */}
            <div className="bg-dark-card border border-white/5 rounded-3xl p-6 flex flex-col h-[400px]">
              <h3 className="font-heading font-bold text-lg text-white mb-4 flex items-center gap-2">
                <Terminal className="w-5 h-5 text-accent" /> Codebase Assistant
              </h3>

              {/* Message List */}
              <div className="flex-1 overflow-y-auto space-y-3 mb-4 pr-1 text-xs max-h-64">
                {chatMessages.map((msg, i) => (
                  <div 
                    key={i} 
                    className={`p-3 rounded-2xl max-w-[85%] leading-relaxed ${
                      msg.sender === "user" 
                        ? "bg-accent/15 text-white ml-auto border border-accent/20" 
                        : "bg-white/5 text-text-secondary mr-auto border border-white/5"
                    }`}
                  >
                    <span className="font-bold block mb-1 text-[10px] uppercase tracking-wider text-accent">
                      {msg.sender === "user" ? "You" : "AI Assistant"}
                    </span>
                    {msg.text}
                  </div>
                ))}
              </div>

              {/* Input Form */}
              <form onSubmit={handleSendMessage} className="flex gap-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Ask a question about this component..."
                  className="flex-1 px-4 py-2.5 rounded-xl bg-neutral-950 border border-white/10 text-xs text-white placeholder-text-secondary focus:outline-none focus:border-accent transition-colors"
                />
                <button
                  type="submit"
                  className="w-10 h-10 rounded-xl bg-accent text-black flex items-center justify-center hover:opacity-90 transition-opacity cursor-pointer shrink-0"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
            
          </div>
        </div>
      </main>
    </div>
  );
}
