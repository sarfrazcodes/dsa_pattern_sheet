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

  const project = (pos: [number, number, number]) => {
    const x = 350 + pos[0] * 62;
    const y = 185 - pos[1] * 66;
    return { x, y };
  };

  return (
    <svg
      viewBox="0 0 700 370"
      role="img"
      aria-label="Hierarchical DSA Topic, Pattern, and Question Network"
      className="h-full w-full select-none"
    >
      <rect width="700" height="370" fill="#181E1A" />
      {/* Tier guide lines */}
      <line x1="24" y1="62" x2="676" y2="62" stroke="#263F34" strokeDasharray="3 4" strokeWidth={1} />
      <line x1="24" y1="182" x2="676" y2="182" stroke="#263F34" strokeDasharray="3 4" strokeWidth={1} />
      <line x1="24" y1="295" x2="676" y2="295" stroke="#263F34" strokeDasharray="3 4" strokeWidth={1} />

      <g>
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
              stroke={active ? "#B77B57" : "#456454"}
              strokeWidth={active ? 2 : 1.1}
              strokeOpacity={active ? 0.95 : 0.45}
            />
          );
        })}
      </g>

      {LEARNING_MAP_NODES.map((node) => {
        const { x, y } = project(node.position);
        const isSelected = node.id === selectedId;
        const r = node.level === 1 ? 10 : node.level === 2 ? 7.5 : 5;
        const fill =
          node.level === 1 ? "#456454" : node.level === 2 ? "#B77B57" : "#A6B4A2";

        return (
          <g key={node.id} onClick={() => onSelect(node)} className="cursor-pointer">
            {isSelected ? (
              <circle cx={x} cy={y} r={r + 5} fill="none" stroke="#F4F3EE" strokeWidth={1.5} />
            ) : null}
            <circle cx={x} cy={y} r={r} fill={fill} stroke="#181E1A" strokeWidth={1.5} />
            {node.level === 1 || isSelected ? (
              <text
                x={x}
                y={y + r + 13}
                textAnchor="middle"
                fill="#F4F3EE"
                fontSize={node.level === 1 ? 10 : 8.5}
                fontFamily="var(--font-body)"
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
