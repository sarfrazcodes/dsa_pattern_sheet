"use client";

import React from "react";
import { LEARNING_MAP_EDGES, LEARNING_MAP_NODES, type LearningMapNode } from "./learningMapData";

export function LearningMapFallback({
  selectedId,
  onSelect,
}: {
  selectedId: string | null;
  onSelect: (node: LearningMapNode) => void;
}) {
  const nodeById = new Map(LEARNING_MAP_NODES.map((n) => [n.id, n]));

  // Project 3D coordinates into a clean 640x360 2D SVG plane
  const project = (pos: [number, number, number]) => {
    const x = 320 + pos[0] * 68;
    const y = 185 - pos[1] * 54;
    return { x, y };
  };

  return (
    <svg
      viewBox="0 0 640 370"
      role="img"
      aria-label="Interactive DSA Topic, Pattern, and Question Network"
      className="h-full w-full select-none"
    >
      <rect width="640" height="370" fill="#141B27" />
      <g opacity="0.35">
        {LEARNING_MAP_EDGES.map((edge) => {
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
              stroke={active ? "#B8795B" : "#54718B"}
              strokeWidth={active ? 1.8 : 1}
              strokeOpacity={active ? 0.95 : 0.45}
            />
          );
        })}
      </g>

      {LEARNING_MAP_NODES.map((node) => {
        const { x, y } = project(node.position);
        const isSelected = node.id === selectedId;
        const r = node.kind === "topic" ? 10 : node.kind === "pattern" ? 7.5 : 5;
        const fill =
          node.kind === "topic"
            ? "#54718B"
            : node.kind === "pattern"
            ? "#B8795B"
            : "#A5B2A0";

        return (
          <g
            key={node.id}
            onClick={() => onSelect(node)}
            className="cursor-pointer"
          >
            {isSelected ? (
              <circle cx={x} cy={y} r={r + 5} fill="none" stroke="#F2EFE7" strokeWidth={1.5} />
            ) : null}
            <circle cx={x} cy={y} r={r} fill={fill} stroke="#141B27" strokeWidth={1.5} />
            {node.kind !== "question" || isSelected ? (
              <text
                x={x}
                y={y + r + 12}
                textAnchor="middle"
                fill="#F2EFE7"
                fontSize={node.kind === "topic" ? 10 : 8.5}
                fontFamily="var(--font-sans)"
              >
                {node.label}
              </text>
            ) : null}
          </g>
        );
      })}
    </svg>
  );
}
