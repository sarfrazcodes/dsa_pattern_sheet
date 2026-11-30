"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowRight, ExternalLink, Layers, RotateCcw } from "lucide-react";
import { LEARNING_MAP_NODES, type LearningMapNode } from "./learningMapData";
import { LearningMapFallback } from "./LearningMapFallback";

const LearningMapCanvas = dynamic(() => import("./LearningMapCanvas"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-[#181E1A] text-xs text-[#A6B4A2]">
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
  heightClass = "h-[520px]",
  compact = false,
}: {
  heightClass?: string;
  compact?: boolean;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglSupported, setWebglSupported] = useState<boolean | null>(null);
  const [isVisible, setIsVisible] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [resetTick, setResetTick] = useState(0);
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
      className="overflow-hidden rounded-[12px] border border-[#263F34] bg-[#181E1A] shadow-[0_10px_30px_rgba(32,41,34,0.14)]"
    >
      {/* Top Legend & Navigation Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#263F34] px-4 py-2.5 text-xs text-[#F4F3EE]/90">
        <div className="flex items-center gap-2 font-mono text-[11px] text-[#A6B4A2]">
          <Layers className="h-3.5 w-3.5" />
          <span>3-Tier DSA Network (Topic → Pattern → Problem)</span>
        </div>
        <div className="flex items-center gap-4 text-[11px]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#456454]" />
            Topics
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#B77B57]" />
            Patterns
          </span>
          {!compact ? (
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#A6B4A2]" />
              Problems
            </span>
          ) : null}
          <button
            type="button"
            onClick={() => {
              setSelectedNode(LEARNING_MAP_NODES[0]);
              setResetTick((t) => t + 1);
            }}
            title="Reset camera focus"
            className="inline-flex items-center gap-1 rounded border border-[#263F34] bg-[#212A24] px-2 py-0.5 text-[11px] text-[#A6B4A2] hover:text-[#F4F3EE]"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset</span>
          </button>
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
            resetTick={resetTick}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[#181E1A] text-xs text-[#A6B4A2]">
            Preparing interactive map...
          </div>
        )}
      </div>

      {/* Selected Node Information Panel */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#263F34] bg-[#212A24] px-5 py-3.5 text-[#F4F3EE]">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded bg-[#181E1A] px-2 py-0.5 font-mono text-[11px] text-[#A6B4A2]">
              {kindLabel}
            </span>
            <span className="font-serif text-lg">{selectedNode.label}</span>
          </div>
          <p className="mt-0.5 text-xs text-[#F4F3EE]/75">{selectedNode.subtitle}</p>
        </div>

        {selectedNode.external ? (
          <a
            href={selectedNode.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-[8px] bg-[#B77B57] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#9f6847]"
          >
            <span>Open Problem</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        ) : (
          <Link
            href={selectedNode.href}
            className="inline-flex items-center gap-1.5 rounded-[8px] bg-[#456454] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#263F34]"
          >
            <span>Open {kindLabel}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>
    </div>
  );
}
