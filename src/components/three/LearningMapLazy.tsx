"use client";

import React, { Component, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  ArrowRight,
  ExternalLink,
  Layers,
  Maximize2,
  Minimize2,
  RotateCcw,
} from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { useDsa } from "@/context/DsaContext";
import {
  buildLearningMapGraph,
  LEARNING_MAP_NODES,
  type LearningMapNode,
} from "./learningMapData";
import { LearningMapFallback } from "./LearningMapFallback";

const LearningMapCanvas = dynamic(() => import("./LearningMapCanvas"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-[var(--surface-2)] text-xs text-[var(--text-secondary)]">
      Initializing 3D learning network...
    </div>
  ),
});

class MapErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function detectWebGL(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    const ctx =
      canvas.getContext("webgl2") ||
      canvas.getContext("webgl") ||
      canvas.getContext("experimental-webgl");
    return Boolean(ctx);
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
  const { resolvedTheme } = useTheme();
  const { snapshot } = useDsa();
  const graph = useMemo(() => buildLearningMapGraph(snapshot), [snapshot]);
  const topicCount = useMemo(
    () => graph.nodes.filter((n) => n.kind === "topic").length,
    [graph.nodes]
  );
  const patternCount = useMemo(
    () => graph.nodes.filter((n) => n.kind === "pattern").length,
    [graph.nodes]
  );
  const [webglSupported, setWebglSupported] = useState<boolean | null>(null);
  const [contextFailed, setContextFailed] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [resetTick, setResetTick] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [selectedNode, setSelectedNode] = useState<LearningMapNode>(
    graph.nodes.find((n) => n.id === "pat-two-pointers") ??
      LEARNING_MAP_NODES.find((n) => n.id === "pat-two-pointers") ??
      graph.nodes[0]
  );

  useEffect(() => {
    if (!isFullscreen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsFullscreen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isFullscreen]);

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

  const svgFallback = (
    <LearningMapFallback
      nodes={graph.nodes}
      edges={graph.edges}
      selectedId={selectedNode.id}
      onSelect={(node) => setSelectedNode(node)}
      theme={resolvedTheme}
    />
  );

  const mapCard = (
    <div
      ref={containerRef}
      className={
        isFullscreen
          ? "fixed inset-0 z-[100] flex h-[100dvh] w-screen flex-col bg-[var(--surface)] transition-colors"
          : "overflow-hidden rounded-[12px] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-subtle)] transition-colors"
      }
    >
      {/* Top Legend & Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-xs text-[var(--text)]">
        <div className="flex items-center gap-2 font-mono text-[11px] text-[var(--accent)]">
          <Layers className="h-3.5 w-3.5" />
          <span>
            3-Tier DSA Network ({topicCount} Topics · {patternCount} Patterns)
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-[11px] text-[var(--text-secondary)] sm:gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--accent)]" />
            Topics
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[var(--accent-secondary)]" />
            Patterns
          </span>
          {!compact ? (
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#8FA796]" />
              Problems
            </span>
          ) : null}
          <button
            type="button"
            onClick={() => {
              setSelectedNode(graph.nodes[0] ?? LEARNING_MAP_NODES[0]);
              setResetTick((t) => t + 1);
            }}
            title="Reset camera focus"
            className="inline-flex items-center gap-1 rounded-[5px] border border-[var(--border)] bg-[var(--surface-2)] px-2 py-0.5 text-[11px] text-[var(--text-secondary)] hover:text-[var(--text)]"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset</span>
          </button>
          <button
            type="button"
            onClick={() => setIsFullscreen((prev) => !prev)}
            title={isFullscreen ? "Exit full screen (Esc)" : "Open full screen"}
            aria-label={isFullscreen ? "Exit full screen" : "Open full screen"}
            className="inline-flex items-center gap-1 rounded-[5px] border border-[var(--border)] bg-[var(--surface-2)] px-2 py-0.5 text-[11px] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text)]"
          >
            {isFullscreen ? (
              <>
                <Minimize2 className="h-3 w-3" />
                <span>Exit Full Screen</span>
              </>
            ) : (
              <>
                <Maximize2 className="h-3 w-3" />
                <span>Full Screen</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* 3D Canvas with ErrorBoundary + SVG Fallback */}
      <div className={`relative w-full ${isFullscreen ? "min-h-0 flex-1" : heightClass}`}>
        {webglSupported === false || contextFailed ? (
          svgFallback
        ) : webglSupported === true ? (
          <MapErrorBoundary fallback={svgFallback}>
            <LearningMapCanvas
              nodes={graph.nodes}
              edges={graph.edges}
              selectedId={selectedNode.id}
              onSelect={(node) => setSelectedNode(node)}
              isVisible={isVisible}
              reducedMotion={reducedMotion}
              theme={resolvedTheme}
              compact={compact}
              isFullscreen={isFullscreen}
              resetTick={resetTick}
              onContextLost={() => setContextFailed(true)}
            />
          </MapErrorBoundary>
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[var(--surface-2)] text-xs text-[var(--text-secondary)]">
            Preparing interactive map...
          </div>
        )}
      </div>

      {/* Selected Node Inspector */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] bg-[var(--surface-2)] px-5 py-3.5 text-[var(--text)]">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 font-mono text-[11px] text-[var(--accent)]">
              {kindLabel}
            </span>
            <span className="font-serif text-lg">{selectedNode.label}</span>
          </div>
          <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{selectedNode.subtitle}</p>
        </div>

        {selectedNode.external ? (
          <a
            href={selectedNode.href}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-3d btn-3d-primary px-4 py-2 text-xs"
          >
            <span>Open Problem</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        ) : (
          <Link href={selectedNode.href} className="btn-3d btn-3d-primary px-4 py-2 text-xs">
            <span>Open {kindLabel}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>
    </div>
  );

  if (isFullscreen && typeof document !== "undefined") {
    return createPortal(mapCard, document.body);
  }

  return mapCard;
}
