"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowRight, ExternalLink, Layers } from "lucide-react";
import { LEARNING_MAP_NODES, type LearningMapNode } from "./learningMapData";
import { LearningMapFallback } from "./LearningMapFallback";

const LearningMapCanvas = dynamic(() => import("./LearningMapCanvas"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-[#141B27] text-xs text-[#A5B2A0]">
      Initializing 3D learning network...
    </div>
  ),
});

function detectWebGL(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl") || canvas.getContext("experimental-webgl"))
    );
  } catch {
    return false;
  }
}

export function LearningMapLazy({
  heightClass = "h-[430px]",
  compact = false,
}: {
  heightClass?: string;
  compact?: boolean;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglSupported, setWebglSupported] = useState<boolean | null>(null);
  const [isVisible, setIsVisible] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [selectedNode, setSelectedNode] = useState<LearningMapNode>(
    LEARNING_MAP_NODES.find((n) => n.id === "pat-two-pointers") ?? LEARNING_MAP_NODES[0]
  );

  useEffect(() => {
    setWebglSupported(detectWebGL());
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const obs = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { threshold: 0.05 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const kindLabel =
    selectedNode.kind === "topic"
      ? "Topic"
      : selectedNode.kind === "pattern"
      ? "Pattern"
      : "Problem";

  return (
    <div
      ref={containerRef}
      className="overflow-hidden rounded-[10px] border border-[#222D3B] bg-[#141B27] shadow-[0_8px_24px_rgba(20,27,39,0.12)]"
    >
      {/* Top Legend Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#222D3B] px-4 py-2.5 text-xs text-[#F2EFE7]/85">
        <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[#A5B2A0]">
          <Layers className="h-3.5 w-3.5" />
          <span>DSA Architecture Network</span>
        </div>
        <div className="flex items-center gap-4 text-[11px]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#54718B]" />
            Topics
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#B8795B]" />
            Patterns
          </span>
          {!compact ? (
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#A5B2A0]" />
              Problems
            </span>
          ) : null}
        </div>
      </div>

      {/* 3D Canvas or SVG Fallback */}
      <div className={`relative w-full ${heightClass}`}>
        {webglSupported === false ? (
          <LearningMapFallback
            selectedId={selectedNode.id}
            onSelect={(node) => setSelectedNode(node)}
          />
        ) : webglSupported === true ? (
          <LearningMapCanvas
            selectedId={selectedNode.id}
            onSelect={(node) => setSelectedNode(node)}
            isVisible={isVisible}
            reducedMotion={reducedMotion}
            compact={compact}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[#141B27] text-xs text-[#A5B2A0]">
            Preparing interactive map...
          </div>
        )}
      </div>

      {/* Selected Node Inspector & Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#222D3B] bg-[#222D3B]/60 px-4 py-3 text-[#F2EFE7]">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded bg-[#141B27] px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#A5B2A0]">
              {kindLabel}
            </span>
            <span className="font-serif text-base font-medium">{selectedNode.label}</span>
          </div>
          <p className="mt-0.5 text-xs text-[#F2EFE7]/70">{selectedNode.subtitle}</p>
        </div>

        {selectedNode.external ? (
          <a
            href={selectedNode.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-[6px] bg-[#B8795B] px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#a3684c]"
          >
            <span>Open Problem</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        ) : (
          <Link
            href={selectedNode.href}
            className="inline-flex items-center gap-1.5 rounded-[6px] bg-[#54718B] px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#425B72]"
          >
            <span>Open {kindLabel}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>
    </div>
  );
}
