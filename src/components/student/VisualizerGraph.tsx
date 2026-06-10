"use client";

import React, { useState, useRef } from "react";
import { ZoomIn, ZoomOut, RotateCcw, Activity, ShieldAlert, Cpu } from "lucide-react";

export type GraphNode = {
  id: string;
  label: string;
  type: "ui" | "action" | "db" | "config";
  description: string;
  details: string;
  fileSize?: string;
  tech?: string;
  codeSnippet?: string;
  juniorExplain: string;
  architectExplain: string;
  pmExplain: string;
  x: number;
  y: number;
};

export type GraphLink = {
  source: string;
  target: string;
  label?: string;
};

interface VisualizerGraphProps {
  nodes: GraphNode[];
  links: GraphLink[];
  selectedNode: GraphNode | null;
  onSelectNode: (node: GraphNode) => void;
}

export function VisualizerGraph({
  nodes,
  links,
  selectedNode,
  onSelectNode,
}: VisualizerGraphProps) {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMouseDown = (e: React.MouseEvent) => {
    // Only drag if clicking on the background canvas, not a node/button
    if ((e.target as HTMLElement).tagName === "svg" || (e.target as HTMLElement).id === "canvas-bg") {
      setIsDragging(true);
      dragStart.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setPan({
      x: e.clientX - dragStart.current.x,
      y: e.clientY - dragStart.current.y,
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const resetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  // Helper to determine node category styling
  const getNodeStyles = (type: string, isSelected: boolean, isHighlighted: boolean) => {
    let base = "transition-all duration-300 cursor-pointer ";
    let stroke = "stroke-white/10";
    let fill = "fill-dark-card";
    let glowColor = "rgba(255,255,255,0.1)";

    if (type === "ui") {
      fill = "fill-[#0F2D6B]/80"; // Deep Blue
      stroke = isSelected ? "stroke-accent" : "stroke-blue-400/50";
      glowColor = "rgba(59,130,246,0.3)";
    } else if (type === "action") {
      fill = "fill-purple-950/80";
      stroke = isSelected ? "stroke-accent" : "stroke-purple-400/50";
      glowColor = "rgba(168,85,247,0.3)";
    } else if (type === "db") {
      fill = "fill-[#0A1A0F]/80";
      stroke = isSelected ? "stroke-accent" : "stroke-green-400/50";
      glowColor = "rgba(0,230,118,0.3)";
    } else if (type === "config") {
      fill = "fill-neutral-900/80";
      stroke = isSelected ? "stroke-accent" : "stroke-yellow-400/50";
      glowColor = "rgba(234,179,8,0.3)";
    }

    if (isSelected) {
      base += "filter drop-shadow-[0_0_15px_" + glowColor + "]";
    } else if (isHighlighted) {
      base += "filter drop-shadow-[0_0_8px_" + glowColor + "] opacity-100";
    } else if (selectedNode) {
      base += "opacity-40 hover:opacity-80";
    }

    return { className: base, stroke, fill };
  };

  // Find linked node IDs for the selected node to highlight paths
  const getHighlightDetails = () => {
    if (!selectedNode) return { nodeIds: new Set<string>(), links: [] };
    const highlightedNodeIds = new Set<string>([selectedNode.id]);
    const highlightedLinks: GraphLink[] = [];

    links.forEach((link) => {
      if (link.source === selectedNode.id) {
        highlightedNodeIds.add(link.target);
        highlightedLinks.push(link);
      }
      if (link.target === selectedNode.id) {
        highlightedNodeIds.add(link.source);
        highlightedLinks.push(link);
      }
    });

    return { nodeIds: highlightedNodeIds, links: highlightedLinks };
  };

  const { nodeIds: highlightedNodes, links: highlightedLinks } = getHighlightDetails();

  return (
    <div 
      ref={containerRef}
      className="relative w-full h-[600px] bg-[#0A0A0F]/80 border border-white/10 rounded-3xl overflow-hidden backdrop-blur-md cursor-grab active:cursor-grabbing shadow-2xl select-none"
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      {/* Grid Pattern Background */}
      <div 
        id="canvas-bg"
        className="absolute inset-0 opacity-15"
        style={{
          backgroundImage: "radial-gradient(circle, #3b82f6 1px, transparent 1px)",
          backgroundSize: "24px 24px",
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
          transformOrigin: "0 0",
        }}
      />

      {/* Control Overlay */}
      <div className="absolute bottom-6 left-6 z-20 flex gap-2 p-1.5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
        <button 
          onClick={() => setZoom(prev => Math.min(prev + 0.15, 2.5))}
          className="w-10 h-10 rounded-xl hover:bg-white/10 flex items-center justify-center text-white transition-colors cursor-pointer"
          title="Zoom In"
        >
          <ZoomIn className="w-5 h-5" />
        </button>
        <button 
          onClick={() => setZoom(prev => Math.max(prev - 0.15, 0.4))}
          className="w-10 h-10 rounded-xl hover:bg-white/10 flex items-center justify-center text-white transition-colors cursor-pointer"
          title="Zoom Out"
        >
          <ZoomOut className="w-5 h-5" />
        </button>
        <button 
          onClick={resetView}
          className="w-10 h-10 rounded-xl hover:bg-white/10 flex items-center justify-center text-white transition-colors cursor-pointer"
          title="Reset View"
        >
          <RotateCcw className="w-5 h-5" />
        </button>
      </div>

      <div className="absolute top-6 left-6 z-20 flex items-center gap-2 px-4 py-2 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
        <Activity className="w-4 h-4 text-accent animate-pulse" />
        <span className="text-xs text-text-secondary font-semibold">Interactive Codebase Dependency Graph</span>
      </div>

      {/* SVG Canvas */}
      <svg 
        className="w-full h-full"
        style={{ cursor: isDragging ? "grabbing" : "grab" }}
      >
        <g 
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: "0 0",
          }}
          className="transition-transform duration-75"
        >
          {/* Arrowhead marker definition */}
          <defs>
            <marker
              id="arrow"
              viewBox="0 0 10 10"
              refX="18"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#8E8E93" className="opacity-40" />
            </marker>
            <marker
              id="arrow-highlight"
              viewBox="0 0 10 10"
              refX="18"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#00E676" />
            </marker>
          </defs>

          {/* Links / Edges */}
          {links.map((link, i) => {
            const sourceNode = nodes.find((n) => n.id === link.source);
            const targetNode = nodes.find((n) => n.id === link.target);
            if (!sourceNode || !targetNode) return null;

            const isLinkHighlighted = selectedNode && (
              (link.source === selectedNode.id) || (link.target === selectedNode.id)
            );

            // Draw curved path
            const dx = targetNode.x - sourceNode.x;
            const dy = targetNode.y - sourceNode.y;
            const dr = Math.sqrt(dx * dx + dy * dy);
            
            // Render line
            return (
              <g key={`link-${i}`}>
                <path
                  d={`M${sourceNode.x},${sourceNode.y}A${dr},${dr} 0 0,1 ${targetNode.x},${targetNode.y}`}
                  fill="none"
                  stroke={isLinkHighlighted ? "#00E676" : "rgba(255,255,255,0.08)"}
                  strokeWidth={isLinkHighlighted ? 2.5 : 1.2}
                  strokeDasharray={isLinkHighlighted ? "none" : "3,3"}
                  markerEnd={`url(#${isLinkHighlighted ? "arrow-highlight" : "arrow"})`}
                  className="transition-all duration-300"
                />
                {/* Optional mid-link labels */}
                {link.label && isLinkHighlighted && (
                  <text
                    x={(sourceNode.x + targetNode.x) / 2 + 10}
                    y={(sourceNode.y + targetNode.y) / 2 - 10}
                    fill="#00E676"
                    className="text-[9px] font-bold tracking-wider"
                  >
                    {link.label}
                  </text>
                )}
              </g>
            );
          })}

          {/* Nodes */}
          {nodes.map((node) => {
            const isSelected = selectedNode?.id === node.id;
            const isHighlighted = highlightedNodes.has(node.id);
            const { className, stroke, fill } = getNodeStyles(node.type, isSelected, isHighlighted);

            // Circle Radius
            const radius = isSelected ? 24 : 18;

            return (
              <g 
                key={node.id}
                transform={`translate(${node.x}, ${node.y})`}
                onClick={() => onSelectNode(node)}
                className={className}
              >
                {/* Node Glow (Backdrop) */}
                <circle 
                  r={radius + 4} 
                  fill="transparent" 
                  stroke={isSelected ? "rgba(0, 230, 118, 0.4)" : "transparent"} 
                  strokeWidth="3"
                  className="animate-pulse"
                />

                {/* Node Center */}
                <circle 
                  r={radius} 
                  className={`${fill} ${stroke} border`}
                  strokeWidth={isSelected ? 3 : 1.5}
                />

                {/* Layer Indicator Icon Label */}
                <text
                  textAnchor="middle"
                  dy=".3em"
                  fill={isSelected ? "#00E676" : "#F5F5F7"}
                  className="text-[9px] font-black pointer-events-none select-none tracking-tighter"
                >
                  {node.type.toUpperCase().substring(0, 2)}
                </text>

                {/* Node Title / Label */}
                <text
                  y={radius + 18}
                  textAnchor="middle"
                  fill={isSelected ? "#00E676" : isHighlighted ? "#F5F5F7" : "#8E8E93"}
                  className="text-[11px] font-bold pointer-events-none select-none tracking-tight bg-dark-bg"
                >
                  {node.label}
                </text>
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
}
