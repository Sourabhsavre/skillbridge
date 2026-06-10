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
    dashed: "border border-dashed border-white/10 bg-dark-card/50",
    glow: "border border-accent/20 bg-gradient-to-b from-dark-card to-accent/[0.02] shadow-[0_0_20px_rgba(0,230,118,0.02)]",
    card: "border border-white/5 bg-dark-card",
  }
};

const badgeVariants = {
  intent: {
    accent: "bg-accent/10 text-accent border-accent/20",
    red: "bg-red-500/10 text-red-400 border-red-500/20",
    orange: "bg-orange-500/10 text-orange-400 border-orange-500/20",
    grey: "bg-white/5 text-text-secondary border-white/5",
  },
  size: {
    sm: "px-2 py-0.5 text-[10px] rounded-md font-bold border uppercase tracking-wider",
    md: "px-3 py-1 text-xs rounded-lg font-semibold border",
  }
};

const buttonVariants = {
  intent: {
    primary: "bg-accent text-black hover:shadow-lg hover:shadow-accent/20 hover:scale-102",
    secondary: "bg-white/5 text-white hover:bg-white/10 border border-white/10",
  },
  size: {
    sm: "px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all duration-300 flex items-center justify-center gap-1.5",
    md: "px-6 py-3 text-sm font-bold rounded-xl transition-all duration-300 flex items-center justify-center gap-2",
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
        // Fast template fallback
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
    <div className="max-w-6xl mx-auto">
      {/* Dynamic Uploader Screen */}
      {!analysisResult && (
        <div className="flex flex-col items-center">
          
          {/* Main Upload Dropzone */}
          <div 
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            className={stitch(
              "w-full max-w-xl rounded-3xl p-12 text-center transition-all duration-300 flex flex-col items-center justify-center min-h-[350px] relative select-none",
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
                <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-center mb-6 text-text-secondary group-hover:text-white transition-colors">
                  <UploadCloud className="w-8 h-8 text-accent animate-pulse" />
                </div>
                
                <h3 className="font-heading font-black text-xl text-white tracking-tight mb-2">
                  Upload College Syllabus
                </h3>
                
                <p className="text-text-secondary text-sm mb-8 max-w-xs leading-relaxed">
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
                <div className="w-16 h-16 rounded-2xl bg-accent/15 border border-accent/20 flex items-center justify-center mb-6">
                  <FileText className="w-8 h-8 text-accent" />
                </div>
                
                <h3 className="font-heading font-black text-xl text-white tracking-tight mb-1 truncate max-w-sm">
                  {file.name}
                </h3>
                
                <span className="text-xs text-text-secondary mb-8">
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
                    {isPending ? "Analyzing..." : "Analyze Skill Gaps"}
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Loader Overlay */}
          {isPending && (
            <div className="w-full max-w-xl mt-6 p-6 bg-dark-card border border-white/5 rounded-3xl animate-pulse">
              <div className="flex items-center gap-3 mb-3">
                <Brain className="w-5 h-5 text-accent animate-spin" />
                <span className="text-xs text-white font-semibold">{loadingStep}</span>
              </div>
              <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-accent transition-all duration-300" style={{ width: `${progress}%` }} />
              </div>
              <span className="text-[10px] text-text-secondary mt-1.5 block text-right">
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
          <div className="bg-dark-card border border-white/5 rounded-3xl p-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-40 h-40 bg-accent/5 rounded-full blur-3xl pointer-events-none" />
            
            <div className="flex flex-col md:flex-row justify-between gap-6 items-start">
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <span className={stitch("", badgeVariants, { intent: "accent", size: "sm" })}>
                    AI Analysis Completed
                  </span>
                </div>
                <h2 className="font-heading font-black text-2xl sm:text-3xl text-white tracking-tight mb-3">
                  Curriculum Gap Breakdown
                </h2>
                <p className="text-text-secondary text-sm max-w-3xl leading-relaxed">
                  {analysisResult.gapAnalysisSummary}
                </p>
              </div>

              <button 
                onClick={handleReset}
                className={stitch("cursor-pointer shrink-0", buttonVariants, { intent: "secondary", size: "sm" })}
              >
                <RefreshCw className="w-3.5 h-3.5" /> Re-upload Syllabus
              </button>
            </div>
          </div>

          {/* Syllabus vs Industry Gaps grids */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Taught skills (Syllabus Coverage) */}
            <div className="bg-dark-card border border-white/5 rounded-3xl p-6 sm:p-8">
              <div className="flex items-center gap-2.5 mb-5 border-b border-white/5 pb-4">
                <div className="w-8 h-8 rounded-lg bg-green-500/10 border border-green-500/20 flex items-center justify-center text-green-400">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-heading font-bold text-white text-base">Syllabus Coverage</h3>
                  <span className="text-[10px] text-text-secondary">Skills covered in your college courses</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {analysisResult.skillsTaught.length === 0 ? (
                  <span className="text-xs text-text-secondary">No matching CS foundational skills detected.</span>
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
            <div className="bg-dark-card border border-white/5 rounded-3xl p-6 sm:p-8">
              <div className="flex items-center gap-2.5 mb-5 border-b border-white/5 pb-4">
                <div className="w-8 h-8 rounded-lg bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400">
                  <AlertTriangle className="w-4 h-4 animate-bounce" />
                </div>
                <div>
                  <h3 className="font-heading font-bold text-white text-base">Modern Industry Gap</h3>
                  <span className="text-[10px] text-text-secondary">Missing skills required for freelance gigs</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {analysisResult.skillsMissing.length === 0 ? (
                  <span className="text-xs text-text-secondary">Awesome! No major industry gaps found.</span>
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
          <div className="bg-dark-card border border-white/5 rounded-3xl p-6 sm:p-8">
            
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-white/5 pb-6 mb-8">
              <div className="flex items-center gap-3">
                <Compass className="w-6 h-6 text-accent" />
                <div>
                  <h3 className="font-heading font-black text-xl text-white tracking-tight">
                    Personalized 3-Month Learning Roadmap
                  </h3>
                  <p className="text-text-secondary text-xs mt-0.5">
                    Week-by-week checklist with custom capstone projects to build.
                  </p>
                </div>
              </div>

              {/* Month selectors */}
              <div className="flex gap-2">
                {analysisResult.roadmap.map(monthData => (
                  <button
                    key={monthData.month}
                    onClick={() => setActiveMonth(monthData.month)}
                    className={stitch(
                      "cursor-pointer font-bold text-xs px-4 py-2 rounded-xl transition-all duration-300",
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
                  <div className="flex items-center gap-2 p-4 bg-white/5 border border-white/5 rounded-2xl mb-4">
                    <Clock className="w-4 h-4 text-text-secondary" />
                    <span className="text-xs text-text-secondary">
                      Month Target: <strong className="text-white font-medium">{monthData.focus}</strong>
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-6">
                    {monthData.weeks.map(week => {
                      const isCompleted = !!completedWeeks[week.week];
                      return (
                        <div 
                          key={week.week}
                          className={stitch(
                            "border rounded-2xl p-6 transition-all duration-300 relative overflow-hidden",
                            panelVariants,
                            { style: isCompleted ? "glow" : "card" }
                          )}
                        >
                          <div className="flex items-start gap-4 justify-between">
                            
                            <div className="flex gap-4">
                              {/* Checkbox tracker */}
                              <button 
                                onClick={() => toggleWeekCompleted(week.week)}
                                className={`w-6 h-6 shrink-0 rounded-lg border flex items-center justify-center cursor-pointer transition-all duration-300 ${
                                  isCompleted 
                                    ? "bg-accent border-accent text-black" 
                                    : "border-white/10 hover:border-accent/40 bg-black/35"
                                }`}
                              >
                                {isCompleted && <CheckCircle2 className="w-4 h-4 text-black font-black" />}
                              </button>

                              <div>
                                <h4 className={`font-heading font-bold text-sm tracking-tight flex items-center gap-2 ${
                                  isCompleted ? "text-accent line-through" : "text-white"
                                }`}>
                                  Week {week.week}: {week.topic}
                                </h4>
                                
                                <p className="text-text-secondary text-xs mt-1.5 leading-relaxed max-w-3xl">
                                  {week.details}
                                </p>

                                {/* Project Box */}
                                <div className="mt-4 p-3.5 bg-black/40 border border-white/5 rounded-xl flex items-center gap-3">
                                  <Trophy className="w-4 h-4 text-accent" />
                                  <span className="text-xs text-text-secondary">
                                    Weekly Build: <strong className="text-white font-semibold">{week.project}</strong>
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
