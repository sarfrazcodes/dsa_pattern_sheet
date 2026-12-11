"use client";

import React from "react";
import type { ResolvedTheme } from "@/context/ThemeContext";
import {
  LEARNING_MAP_EDGES,
  LEARNING_MAP_NODES,
  type LearningMapEdge,
  type LearningMapNode,
} from "./learningMapData";

export function LearningMapFallback({
  nodes: propNodes,
  edges: propEdges,
  selectedId,
  onSelect,
  onHoverNode,
  theme = "dark",
}: {
  nodes?: LearningMapNode[];
  edges?: LearningMapEdge[];
  selectedId: string | null;
  onSelect: (node: LearningMapNode) => void;
  onHoverNode?: (node: LearningMapNode | null) => void;
  theme?: ResolvedTheme;
}) {
  const nodes = propNodes ?? LEARNING_MAP_NODES;
  const edges = propEdges ?? LEARNING_MAP_EDGES;
  const nodeById = new Map(nodes.map((n) => [n.id, n]));
  const isDark = theme === "dark";

  const bg = isDark ? "#141C18" : "#ECEFE8";
  const gridStroke = isDark ? "#27352E" : "#D9E0D7";
  const labelFill = isDark ? "#EAF0E9" : "#24352C";
  const activeEdge = isDark ? "#D19A72" : "#B9815C";
  const idleEdge = isDark ? "#4D6D5B" : "#7A9484";

  const project = (pos: [number, number, number]) => {
    const x = 350 + pos[0] * 48;
    const y = 185 - pos[1] * 56;
    return { x, y };
  };

  const topicNodes = nodes.filter((n) => n.kind === "topic");

  return (
    <div className="flex h-full w-full flex-col overflow-hidden" style={{ backgroundColor: bg }}>
      <svg
        viewBox="0 0 700 330"
        role="img"
        aria-label="Hierarchical DSA Topic and Pattern Network"
        className="min-h-0 flex-1 select-none"
      >
        <rect width="700" height="330" fill={bg} />

        <g>
          {edges.map((edge) => {
            const a = nodeById.get(edge.from);
            const b = nodeById.get(edge.to);
            if (!a || !b) return null;
            const p1 = project(a.position);
            const p2 = project(b.position);
            const active = selectedId === a.id || selectedId === b.id;
            return (
              <line
                key={`${edge.from}-${edge.to}`}
                x1={p1.x}
                y1={p1.y}
                x2={p2.x}
                y2={p2.y}
                stroke={active ? activeEdge : idleEdge}
                strokeWidth={active ? 2.2 : 1.1}
                strokeOpacity={active ? 0.95 : 0.45}
              />
            );
          })}
        </g>

        {nodes.map((node) => {
          const { x, y } = project(node.position);
          const isSelected = node.id === selectedId;
          const r = node.level === 1 ? 10 : node.level === 2 ? 7.5 : 5;
          const fill =
            node.level === 1
              ? isDark
                ? "#7EA88B"
                : "#315C4A"
              : node.level === 2
              ? isDark
                ? "#D19A72"
                : "#B9815C"
              : isDark
              ? "#9EB3A3"
              : "#6E8978";

          return (
            <g
              key={node.id}
              onClick={() => onSelect(node)}
              onMouseEnter={() => onHoverNode?.(node)}
              onMouseLeave={() => onHoverNode?.(null)}
              className="cursor-pointer"
            >
              {isSelected ? (
                <circle cx={x} cy={y} r={r + 5} fill="none" stroke={labelFill} strokeWidth={1.5} />
              ) : null}
              <circle cx={x} cy={y} r={r} fill={fill} stroke={bg} strokeWidth={1.5} />
              {node.level === 1 || isSelected ? (
                <text
                  x={x}
                  y={y + r + 14}
                  textAnchor="middle"
                  fill={labelFill}
                  fontSize={node.level === 1 ? 11 : 10}
                  fontWeight={600}
                  fontFamily="var(--font-body)"
                >
                  {node.label}
                </text>
              ) : null}
            </g>
          );
        })}
      </svg>

      {/* Static 2D area & pattern directory for reduced-motion / keyboard users */}
      <div className="flex max-h-[116px] flex-wrap gap-1.5 overflow-y-auto border-t border-[var(--border)] bg-[var(--surface)]/90 px-3 py-2">
        {topicNodes.map((t) => {
          const isSel = t.id === selectedId;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => onSelect(t)}
              className={`rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors ${
                isSel
                  ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
                  : "border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)] hover:border-[var(--accent)]"
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
