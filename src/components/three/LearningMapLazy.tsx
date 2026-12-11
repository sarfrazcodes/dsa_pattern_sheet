"use client";

import React, { Component, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
    <div className="flex h-full w-full animate-pulse items-center justify-center bg-[var(--surface-2)]">
      <div className="h-32 w-32 rounded-full border border-[var(--border)] bg-[var(--surface)]/60" />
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
  const router = useRouter();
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
  const [hoveredNode, setHoveredNode] = useState<LearningMapNode | null>(null);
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
      onHoverNode={setHoveredNode}
      theme={resolvedTheme}
    />
  );

  const activeNode = hoveredNode ?? selectedNode;

  return (
    <div
      ref={containerRef}
      className={
        isFullscreen
          ? "fixed inset-0 z-[100] flex h-[100dvh] w-screen flex-col bg-[var(--surface)] transition-colors"
          : "overflow-hidden rounded-[12px] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-subtle)] transition-colors"
      }
    >
      {/* Top Legend & Controls Bar */}
      <div className="flex flex-col gap-2 border-b border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-xs text-[var(--text)] sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-3 sm:px-4">
        <div className="flex items-center gap-2 font-mono text-[11px] text-[var(--accent)]">
          <Layers className="h-3.5 w-3.5 shrink-0" />
          <span className="leading-snug">
            3D DSA Pattern Network ({topicCount} Main Areas · {patternCount} Patterns)
          </span>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--text-secondary)] sm:justify-end sm:gap-4">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[var(--accent)]" />
              Topics
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[var(--accent-secondary)]" />
              Patterns
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setSelectedNode(graph.nodes[0] ?? LEARNING_MAP_NODES[0]);
                setResetTick((t) => t + 1);
              }}
              title="Reset camera focus"
              className="inline-flex min-h-[30px] items-center gap-1 rounded-[5px] border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1 text-[11px] text-[var(--text-secondary)] hover:text-[var(--text)] sm:min-h-0 sm:px-2 sm:py-0.5"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reset</span>
            </button>
            <button
              type="button"
              onClick={() => setIsFullscreen((prev) => !prev)}
              title={isFullscreen ? "Exit full screen (Esc)" : "Open full screen"}
              aria-label={isFullscreen ? "Exit full screen" : "Open full screen"}
              className="inline-flex min-h-[30px] items-center gap-1 rounded-[5px] border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1 text-[11px] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text)] sm:min-h-0 sm:px-2 sm:py-0.5"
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
      </div>

      {/* 3D Canvas with ErrorBoundary + SVG Fallback */}
      <div
        tabIndex={0}
        role="region"
        aria-label="Interactive DSA pattern map. Use Left and Right arrow keys to step through topics and patterns, and Enter to open."
        onKeyDown={(e) => {
          if (graph.nodes.length === 0) return;
          const idx = graph.nodes.findIndex((n) => n.id === selectedNode.id);
          if (e.key === "ArrowRight" || e.key === "ArrowDown") {
            e.preventDefault();
            const next = graph.nodes[(idx + 1) % graph.nodes.length];
            setSelectedNode(next);
          } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
            e.preventDefault();
            const prev = graph.nodes[(idx - 1 + graph.nodes.length) % graph.nodes.length];
            setSelectedNode(prev);
          } else if (e.key === "Enter") {
            e.preventDefault();
            if (selectedNode.external) {
              window.open(selectedNode.href, "_blank", "noopener,noreferrer");
            } else {
              router.push(selectedNode.href);
            }
          }
        }}
        className={`relative w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
          isFullscreen ? "min-h-0 flex-1" : heightClass
        }`}
      >
        <div className="sr-only" aria-live="polite">
          {`${kindLabel}: ${activeNode.label}. ${activeNode.description}`}
        </div>
        <div className="pointer-events-none absolute left-3 top-3 z-10 hidden rounded-full border border-[var(--border)] bg-[var(--surface)]/85 px-3 py-1 font-mono text-xs text-[var(--text-secondary)] backdrop-blur-xs sm:block">
          Drag to rotate · Arrow keys to cycle · Enter to open
        </div>

        {reducedMotion || webglSupported === false || contextFailed ? (
          svgFallback
        ) : webglSupported === true ? (
          <MapErrorBoundary fallback={svgFallback}>
            <LearningMapCanvas
              nodes={graph.nodes}
              edges={graph.edges}
              selectedId={selectedNode.id}
              onSelect={(node) => setSelectedNode(node)}
              onHoverNode={setHoveredNode}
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
          <div className="flex h-full w-full animate-pulse items-center justify-center bg-[var(--surface-2)]">
            <div className="h-32 w-32 rounded-full border border-[var(--border)] bg-[var(--surface)]/60" />
          </div>
        )}

        {/* Hover Description Card */}
        {hoveredNode ? (
          <div className="pointer-events-none absolute bottom-3 left-3 right-3 z-10 max-w-md rounded-[10px] border border-[var(--border)] bg-[var(--surface)]/95 p-3.5 shadow-[var(--shadow-lift)] backdrop-blur-sm sm:right-auto">
            <div className="flex items-center gap-2">
              <span className="rounded bg-[var(--accent-soft)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--accent)]">
                {hoveredNode.kind === "topic"
                  ? "Topic"
                  : hoveredNode.isSharedPattern
                  ? "Shared Pattern"
                  : "Pattern"}
              </span>
              <span className="font-serif text-base font-medium text-[var(--text)]">
                {hoveredNode.label}
              </span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
              {hoveredNode.description}
            </p>
            {hoveredNode.connections.length > 0 ? (
              <div className="mt-2 flex flex-wrap items-center gap-1">
                <span className="mr-1 font-mono text-[10px] text-[var(--text-secondary)]">
                  {hoveredNode.kind === "topic" ? "Patterns:" : "Topics:"}
                </span>
                {hoveredNode.connections.slice(0, 6).map((c) => (
                  <span
                    key={c}
                    className="rounded border border-[var(--border)] bg-[var(--surface-2)] px-1.5 py-0.5 text-[10px] text-[var(--text)]"
                  >
                    {c}
                  </span>
                ))}
                {hoveredNode.connections.length > 6 ? (
                  <span className="font-mono text-[10px] text-[var(--text-secondary)]">
                    +{hoveredNode.connections.length - 6} more
                  </span>
                ) : null}
              </div>
            ) : null}
          </div>
        ) : null}
      </div>

      {/* Selected / Active Node Inspector */}
      <div className="flex flex-col gap-3 border-t border-[var(--border)] bg-[var(--surface-2)] px-3.5 py-3 text-[var(--text)] sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-3.5">
        <div className="min-w-0 sm:flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="shrink-0 rounded border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 font-mono text-[11px] text-[var(--accent)]">
              {activeNode.kind === "topic" ? "Topic" : "Pattern"}
            </span>
            <span className="font-serif text-base leading-snug sm:text-lg">{activeNode.label}</span>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)] sm:mt-0.5">
            {activeNode.description || activeNode.subtitle}
          </p>
        </div>

        {selectedNode.external ? (
          <a
            href={selectedNode.href}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-3d btn-3d-primary min-h-[42px] w-full shrink-0 justify-center px-4 py-2 text-xs sm:min-h-0 sm:w-auto"
          >
            <span>Open Problem</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        ) : (
          <Link
            href={selectedNode.href}
            className="btn-3d btn-3d-primary min-h-[42px] w-full shrink-0 justify-center px-4 py-2 text-xs sm:min-h-0 sm:w-auto"
          >
            <span>Open {kindLabel}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>
    </div>
  );
}
