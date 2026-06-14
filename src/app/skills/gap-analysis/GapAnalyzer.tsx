"use client";

import React, { useState, useRef, useTransition } from "react";
import { 
  FileText, 
  UploadCloud, 
  Sparkles, 
  CheckCircle2, 
  AlertTriangle, 
  Calendar, 
  BookOpen, 
  Trophy, 
  Compass, 
  Clock, 
  ArrowRight,
  RefreshCw,
  Brain,
  Layers
} from "lucide-react";
import { analyzeSyllabusGapAction, GapAnalysisResult } from "@/app/actions/gapAnalysis";
import { stitch } from "@/utils/stitch";

// --- STITCH SYSTEM CONFIGS ---
const panelVariants = {
  style: {
    dashed: "border border-dashed border-white/10 bg-black rounded-sm",
    glow: "border border-[#00E676]/30 bg-black rounded-sm",
    card: "border border-white/5 bg-black rounded-sm",
  }
};

const badgeVariants = {
  intent: {
    accent: "badge-minimal",
    red: "bg-red-500/10 text-red-400 border border-red-500/20 px-2.5 py-0.5 text-[9px] rounded-full uppercase tracking-wider font-bold",
    orange: "bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2.5 py-0.5 text-[9px] rounded-full uppercase tracking-wider font-bold",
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
  },
  size: {
    sm: "h-9 px-4 text-[10px] font-bold tracking-wider uppercase flex items-center justify-center gap-1.5 transition-all rounded-[2px]",
    md: "h-11 px-6 text-[10px] font-bold tracking-wider uppercase flex items-center justify-center gap-2 transition-all rounded-[2px]",
  }
};

export function GapAnalyzer() {
  const [file, setFile] = useState<File | null>(null);
  const [loadingStep, setLoadingStep] = useState<string>("");
  const [progress, setProgress] = useState<number>(0);
  const [analysisResult, setAnalysisResult] = useState<GapAnalysisResult | null>(null);
  const [activeMonth, setActiveMonth] = useState<string>("Month 1");
  const [completedWeeks, setCompletedWeeks] = useState<Record<number, boolean>>({});
  
  const [isPending, startTransition] = useTransition();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Dynamically load PDF.js from a secure CDN in the browser
  const loadPdfJs = (): Promise<any> => {
    return new Promise((resolve, reject) => {
      if ((window as any).pdfjsLib) {
        resolve((window as any).pdfjsLib);
        return;
      }
      const script = document.createElement("script");
      script.src = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";
      script.onload = () => {
        const pdfjs = (window as any).pdfjsLib;
        pdfjs.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
        resolve(pdfjs);
      };
      script.onerror = (err) => reject(new Error("Failed to load PDF parsing script from CDN."));
      document.body.appendChild(script);
    });
  };

  // Extract clean text content from PDF file in client browser
  const extractTextFromPdf = (pdfFile: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const typedArray = new Uint8Array(e.target?.result as ArrayBuffer);
        try {
          setLoadingStep("Initializing browser PDF parser...");
          const pdfjs = await loadPdfJs();
          
          setLoadingStep("Reading PDF pages...");
          const pdf = await pdfjs.getDocument(typedArray).promise;
          const numPages = pdf.numPages;
          let fullText = "";

          for (let i = 1; i <= numPages; i++) {
            setProgress(Math.round((i / numPages) * 100));
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            const pageText = textContent.items.map((item: any) => item.str).join(" ");
            fullText += pageText + "\n";
          }
          
          resolve(fullText);
        } catch (error) {
          reject(error);
        }
      };
      reader.onerror = (err) => reject(err);
      reader.readAsArrayBuffer(pdfFile);
    });
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && droppedFile.type === "application/pdf") {
      setFile(droppedFile);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile && selectedFile.type === "application/pdf") {
      setFile(selectedFile);
    }
  };

  const triggerUpload = () => {
    fileInputRef.current?.click();
  };

  const handleAnalyze = async () => {
    if (!file) return;

    setLoadingStep("Parsing syllabus content...");
    setProgress(0);

    startTransition(async () => {
      try {
        const extractedText = await extractTextFromPdf(file);
        
        setLoadingStep("AI analyzing skills and building roadmap...");
        setProgress(100);
        
        const result = await analyzeSyllabusGapAction(extractedText);
        setAnalysisResult(result);
      } catch (err) {
        console.error("Error analyzing PDF syllabus:", err);
        setLoadingStep("Error during parsing. Falling back to default roadmap...");
        const result = await analyzeSyllabusGapAction("computer engineering database web programming algorithms");
        setAnalysisResult(result);
      } finally {
        setLoadingStep("");
        setProgress(0);
      }
    });
  };

  const handleReset = () => {
    setFile(null);
    setAnalysisResult(null);
    setProgress(0);
    setLoadingStep("");
    setCompletedWeeks({});
  };

  const toggleWeekCompleted = (weekNum: number) => {
    setCompletedWeeks(prev => ({
      ...prev,
      [weekNum]: !prev[weekNum]
    }));
  };

  return (
    <div className="max-w-5xl mx-auto">
      {/* Dynamic Uploader Screen */}
      {!analysisResult && (
        <div className="flex flex-col items-center">
          
          {/* Main Upload Dropzone */}
          <div 
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            className={stitch(
              "w-full max-w-xl rounded-sm p-12 text-center transition-all duration-300 flex flex-col items-center justify-center min-h-[360px] relative select-none shadow-lg",
              panelVariants,
              { style: file ? "glow" : "dashed" }
            )}
          >
            <input 
              type="file" 
              accept=".pdf" 
              ref={fileInputRef}
              onChange={handleFileChange}
              className="hidden"
            />

            {!file ? (
              <>
                <div className="w-14 h-14 bg-neutral-900 border border-white/10 flex items-center justify-center mb-6 text-neutral-400">
                  <UploadCloud className="w-7 h-7 text-[#00E676] animate-pulse" />
                </div>
                
                <h3 className="font-heading font-bold text-base text-white uppercase tracking-wider mb-2">
                  Upload College Syllabus
                </h3>
                
                <p className="text-neutral-400 text-xs mb-8 max-w-xs leading-relaxed font-semibold">
                  Drag and drop your course PDF here, or browse from files. We extract text in browser.
                </p>

                <button 
                  onClick={triggerUpload}
                  className={stitch("cursor-pointer", buttonVariants, { intent: "secondary", size: "md" })}
                >
                  Choose PDF Document
                </button>
              </>
            ) : (
              <>
                <div className="w-14 h-14 bg-neutral-900 border border-[#00E676]/30 flex items-center justify-center mb-6">
                  <FileText className="w-7 h-7 text-[#00E676]" />
                </div>
                
                <h3 className="font-heading font-bold text-base text-white uppercase tracking-wide mb-1 truncate max-w-xs">
                  {file.name}
                </h3>
                
                <span className="text-xs text-neutral-400 mb-8 block font-semibold">
                  {(file.size / (1024 * 1024)).toFixed(2)} MB • PDF Format
                </span>

                <div className="flex gap-4">
                  <button 
                    onClick={handleReset}
                    disabled={isPending}
                    className={stitch("cursor-pointer", buttonVariants, { intent: "secondary", size: "md" })}
                  >
                    Clear File
                  </button>

                  <button 
                    onClick={handleAnalyze}
                    disabled={isPending}
                    className={stitch("cursor-pointer", buttonVariants, { intent: "primary", size: "md" })}
                  >
                    {isPending ? "Analyzing..." : "Analyze Gaps"}
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Loader Overlay */}
          {isPending && (
            <div className="w-full max-w-xl mt-6 p-6 bg-black border border-white/10 rounded-sm">
              <div className="flex items-center gap-3 mb-3">
                <Brain className="w-5 h-5 text-[#00E676] animate-spin" />
                <span className="text-xs text-white font-bold uppercase tracking-wider">{loadingStep}</span>
              </div>
              <div className="h-1.5 bg-neutral-900 overflow-hidden">
                <div className="h-full bg-[#00E676] transition-all duration-300" style={{ width: `${progress}%` }} />
              </div>
              <span className="text-[10px] text-neutral-400 mt-1.5 block text-right font-bold uppercase tracking-wider">
                {progress}% complete
              </span>
            </div>
          )}
        </div>
      )}

      {/* Dynamic Results Dashboard */}
      {analysisResult && (
        <div className="space-y-8 animate-fadeIn">
          
          {/* Headline Summary Card */}
          <div className="card-minimal p-8 bg-black">
            <div className="flex flex-col md:flex-row justify-between gap-6 items-start">
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <span className={stitch("", badgeVariants, { intent: "accent", size: "sm" })}>
                    AI Analysis Completed
                  </span>
                </div>
                <h2 className="font-heading font-bold text-xl text-white uppercase tracking-wide mb-3">
                  Curriculum Gap Breakdown
                </h2>
                <p className="text-neutral-400 text-xs sm:text-sm max-w-3xl leading-relaxed font-semibold">
                  {analysisResult.gapAnalysisSummary}
                </p>
              </div>

              <button 
                onClick={handleReset}
                className={stitch("cursor-pointer shrink-0", buttonVariants, { intent: "secondary", size: "sm" })}
              >
                <RefreshCw className="w-3.5 h-3.5" /> <span>Re-upload</span>
              </button>
            </div>
          </div>

          {/* Syllabus vs Industry Gaps grids */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Taught skills (Syllabus Coverage) */}
            <div className="card-minimal p-6 sm:p-8 bg-black">
              <div className="flex items-center gap-2.5 mb-5 border-b border-white/5 pb-4">
                <div className="w-8 h-8 bg-neutral-900 border border-[#00E676]/20 flex items-center justify-center text-[#00E676]">
                  <CheckCircle2 className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h3 className="font-heading font-bold text-white text-sm uppercase tracking-wide leading-none">Syllabus Coverage</h3>
                  <span className="text-[9px] text-neutral-500 font-bold uppercase tracking-wider mt-1 block">Skills covered in your college courses</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {analysisResult.skillsTaught.length === 0 ? (
                  <span className="text-xs text-neutral-400 font-bold">No CS foundational skills detected.</span>
                ) : (
                  analysisResult.skillsTaught.map(skill => (
                    <span 
                      key={skill}
                      className={stitch("", badgeVariants, { intent: "accent", size: "sm" })}
                    >
                      {skill}
                    </span>
                  ))
                )}
              </div>
            </div>

            {/* Missing skills (Industry Gap) */}
            <div className="card-minimal p-6 sm:p-8 bg-black">
              <div className="flex items-center gap-2.5 mb-5 border-b border-white/5 pb-4">
                <div className="w-8 h-8 bg-neutral-900 border border-red-500/20 flex items-center justify-center text-red-400">
                  <AlertTriangle className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h3 className="font-heading font-bold text-white text-sm uppercase tracking-wide leading-none">Industry Gap</h3>
                  <span className="text-[9px] text-neutral-500 font-bold uppercase tracking-wider mt-1 block">Missing skills required for freelance gigs</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {analysisResult.skillsMissing.length === 0 ? (
                  <span className="text-xs text-neutral-400 font-bold">Awesome! No major industry gaps found.</span>
                ) : (
                  analysisResult.skillsMissing.map(skill => (
                    <span 
                      key={skill}
                      className={stitch("", badgeVariants, { intent: "red", size: "sm" })}
                    >
                      {skill}
                    </span>
                  ))
                )}
              </div>
            </div>

          </div>

          {/* Personalized 3-Month Roadmap Timeline */}
          <div className="card-minimal p-6 sm:p-8 bg-black">
            
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-white/10 pb-6 mb-8">
              <div className="flex items-center gap-3">
                <Compass className="w-5 h-5 text-[#00E676]" />
                <div>
                  <h3 className="font-heading font-bold text-base text-white uppercase tracking-wide">
                    Personalized 3-Month Learning Roadmap
                  </h3>
                  <p className="text-neutral-400 text-xs mt-0.5 font-semibold">
                    Week-by-week checklist with custom capstone projects to build.
                  </p>
                </div>
              </div>

              {/* Month selectors */}
              <div className="flex gap-2 p-1 bg-black border border-white/10 rounded-sm">
                {analysisResult.roadmap.map(monthData => (
                  <button
                    key={monthData.month}
                    onClick={() => setActiveMonth(monthData.month)}
                    className={stitch(
                      "cursor-pointer font-bold text-xs px-4 py-2 transition-all duration-300",
                      buttonVariants,
                      { intent: activeMonth === monthData.month ? "primary" : "secondary" }
                    )}
                  >
                    {monthData.month}
                  </button>
                ))}
              </div>
            </div>

            {/* Active Month Roadmap weeks list */}
            {analysisResult.roadmap.map(monthData => {
              if (monthData.month !== activeMonth) return null;

              return (
                <div key={monthData.month} className="space-y-6">
                  
                  {/* Focus text */}
                  <div className="flex items-center gap-2 p-4 bg-neutral-900 border border-white/5 rounded-sm mb-4">
                    <Clock className="w-4 h-4 text-neutral-400" />
                    <span className="text-xs text-neutral-400 font-bold uppercase tracking-wider">
                      Month Target: <strong className="text-white normal-case font-semibold">{monthData.focus}</strong>
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-6">
                    {monthData.weeks.map(week => {
                      const isCompleted = !!completedWeeks[week.week];
                      return (
                        <div 
                          key={week.week}
                          className={stitch(
                            "border p-6 transition-all duration-300 relative overflow-hidden bg-black rounded-sm",
                            panelVariants,
                            { style: isCompleted ? "glow" : "card" }
                          )}
                        >
                          <div className="flex items-start gap-4 justify-between">
                            
                            <div className="flex gap-4">
                              {/* Checkbox tracker */}
                              <button 
                                onClick={() => toggleWeekCompleted(week.week)}
                                className={`w-5 h-5 shrink-0 rounded-none border flex items-center justify-center cursor-pointer transition-colors ${
                                  isCompleted 
                                    ? "bg-[#00E676] border-[#00E676] text-black" 
                                    : "border-white/15 hover:border-[#00E676]/40 bg-black"
                                }`}
                              >
                                {isCompleted && <CheckCircle2 className="w-3.5 h-3.5 text-black font-black" />}
                              </button>

                              <div>
                                <h4 className={`font-heading font-bold text-xs uppercase tracking-wide flex items-center gap-2 ${
                                  isCompleted ? "text-[#00E676] line-through" : "text-white"
                                }`}>
                                  Week {week.week}: {week.topic}
                                </h4>
                                
                                <p className="text-neutral-400 text-xs mt-1.5 leading-relaxed max-w-3xl font-semibold">
                                  {week.details}
                                </p>

                                {/* Project Box */}
                                <div className="mt-4 p-3 bg-neutral-900 border border-white/5 rounded-sm flex items-center gap-3">
                                  <Trophy className="w-4 h-4 text-[#00E676]" />
                                  <span className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider">
                                    Weekly Build: <strong className="text-white normal-case font-semibold ml-1">{week.project}</strong>
                                  </span>
                                </div>
                              </div>
                            </div>

                          </div>
                        </div>
                      );
                    })}
                  </div>

                </div>
              );
            })}

          </div>

        </div>
      )}
    </div>
  );
}
