import React from "react";

export function TopicIllustration({
  slug,
  category,
}: {
  slug: string;
  category: "data_structure" | "algorithm";
}) {
  const accent = category === "data_structure" ? "var(--accent)" : "var(--accent-secondary)";
  const soft = category === "data_structure" ? "var(--accent-soft)" : "var(--accent-secondary-soft)";

  if (slug === "arrays") {
    return (
      <svg viewBox="0 0 128 46" className="h-11 w-28 shrink-0" aria-hidden="true">
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i}>
            <rect
              x={4 + i * 24}
              y={10}
              width={20}
              height={22}
              rx={3}
              fill={i === 1 || i === 3 ? soft : "var(--surface-2)"}
              stroke={i === 1 || i === 3 ? accent : "var(--border)"}
              strokeWidth={1.5}
            />
            <text
              x={14 + i * 24}
              y={42}
              textAnchor="middle"
              fontSize={7}
              fontFamily="var(--font-code)"
              fill="var(--text-secondary)"
            >
              {i}
            </text>
          </g>
        ))}
      </svg>
    );
  }

  if (slug === "strings") {
    return (
      <svg viewBox="0 0 128 46" className="h-11 w-28 shrink-0" aria-hidden="true">
        {["a", "b", "c", "b", "a"].map((ch, i) => (
          <g key={i}>
            <rect
              x={4 + i * 24}
              y={11}
              width={20}
              height={22}
              rx={3}
              fill={i === 0 || i === 4 ? soft : "var(--surface-2)"}
              stroke={i === 0 || i === 4 ? accent : "var(--border)"}
              strokeWidth={1.5}
            />
            <text
              x={14 + i * 24}
              y={25}
              textAnchor="middle"
              fontSize={10}
              fontFamily="var(--font-code)"
              fill="var(--text)"
            >
              {ch}
            </text>
          </g>
        ))}
      </svg>
    );
  }

  if (slug === "linked-lists") {
    return (
      <svg viewBox="0 0 128 46" className="h-11 w-28 shrink-0" aria-hidden="true">
        {[14, 52, 90].map((x, idx) => (
          <g key={x}>
            <rect
              x={x - 10}
              y={13}
              width={24}
              height={20}
              rx={4}
              fill={idx === 0 ? soft : "var(--surface-2)"}
              stroke={idx === 0 ? accent : "var(--border)"}
              strokeWidth={1.5}
            />
            <line x1={x + 6} y1={13} x2={x + 6} y2={33} stroke="var(--border)" strokeWidth={1} />
            {idx < 2 ? (
              <line x1={x + 14} y1={23} x2={x + 28} y2={23} stroke={accent} strokeWidth={1.5} />
            ) : null}
          </g>
        ))}
      </svg>
    );
  }

  if (slug === "stacks") {
    return (
      <svg viewBox="0 0 128 46" className="h-11 w-28 shrink-0" aria-hidden="true">
        <path d="M28 8 V38 H100 V8" fill="none" stroke="var(--border)" strokeWidth={1.5} />
        {[0, 1, 2].map((i) => (
          <rect
            key={i}
            x={34}
            y={29 - i * 9}
            width={60}
            height={7}
            rx={2}
            fill={i === 2 ? soft : "var(--surface-2)"}
            stroke={i === 2 ? accent : "var(--border)"}
            strokeWidth={1.4}
          />
        ))}
      </svg>
    );
  }

  if (slug === "queues" || slug === "heaps-and-priority-queues") {
    return (
      <svg viewBox="0 0 128 46" className="h-11 w-28 shrink-0" aria-hidden="true">
        <line x1={12} y1={11} x2={116} y2={11} stroke="var(--border)" strokeWidth={1.5} />
        <line x1={12} y1={35} x2={116} y2={35} stroke="var(--border)" strokeWidth={1.5} />
        {[0, 1, 2, 3].map((i) => (
          <rect
            key={i}
            x={18 + i * 24}
            y={15}
            width={18}
            height={16}
            rx={3}
            fill={i === 0 || i === 3 ? soft : "var(--surface-2)"}
            stroke={i === 0 || i === 3 ? accent : "var(--border)"}
            strokeWidth={1.4}
          />
        ))}
      </svg>
    );
  }

  if (slug === "trees" || slug === "binary-search-trees" || slug === "tries") {
    return (
      <svg viewBox="0 0 128 46" className="h-11 w-28 shrink-0" aria-hidden="true">
        <line x1={64} y1={10} x2={38} y2={28} stroke="var(--border)" strokeWidth={1.5} />
        <line x1={64} y1={10} x2={90} y2={28} stroke="var(--border)" strokeWidth={1.5} />
        <line x1={38} y1={28} x2={24} y2={40} stroke="var(--border)" strokeWidth={1.2} />
        <line x1={38} y1={28} x2={52} y2={40} stroke="var(--border)" strokeWidth={1.2} />
        <circle cx={64} cy={10} r={5.5} fill={accent} />
        <circle cx={38} cy={28} r={5} fill={soft} stroke={accent} strokeWidth={1.5} />
        <circle cx={90} cy={28} r={5} fill={soft} stroke={accent} strokeWidth={1.5} />
        <circle cx={24} cy={40} r={3.5} fill="var(--surface-2)" stroke="var(--border)" strokeWidth={1.2} />
        <circle cx={52} cy={40} r={3.5} fill="var(--surface-2)" stroke="var(--border)" strokeWidth={1.2} />
      </svg>
    );
  }

  if (slug === "graphs" || slug === "disjoint-set-union") {
    return (
      <svg viewBox="0 0 128 46" className="h-11 w-28 shrink-0" aria-hidden="true">
        <line x1={28} y1={14} x2={64} y2={34} stroke="var(--border)" strokeWidth={1.5} />
        <line x1={64} y1={34} x2={100} y2={14} stroke="var(--border)" strokeWidth={1.5} />
        <line x1={28} y1={14} x2={100} y2={14} stroke={accent} strokeWidth={1.3} strokeDasharray="3 2" />
        <circle cx={28} cy={14} r={5.5} fill={accent} />
        <circle cx={64} cy={34} r={5.5} fill={soft} stroke={accent} strokeWidth={1.5} />
        <circle cx={100} cy={14} r={5.5} fill={soft} stroke={accent} strokeWidth={1.5} />
      </svg>
    );
  }

  if (slug === "dynamic-programming") {
    return (
      <svg viewBox="0 0 128 46" className="h-11 w-28 shrink-0" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <rect
            key={i}
            x={10 + i * 28}
            y={14}
            width={22}
            height={18}
            rx={3}
            fill={i === 3 ? soft : "var(--surface-2)"}
            stroke={i === 3 ? accent : "var(--border)"}
            strokeWidth={1.5}
          />
        ))}
        <path d="M32 14 Q46 4 60 14" fill="none" stroke={accent} strokeWidth={1.2} />
        <path d="M60 14 Q74 4 88 14" fill="none" stroke={accent} strokeWidth={1.2} />
      </svg>
    );
  }

  if (category === "algorithm") {
    return (
      <svg viewBox="0 0 128 46" className="h-11 w-28 shrink-0" aria-hidden="true">
        {[14, 24, 34, 18, 28].map((h, i) => (
          <rect
            key={i}
            x={16 + i * 20}
            y={40 - h}
            width={13}
            height={h}
            rx={2}
            fill={i === 2 ? soft : "var(--surface-2)"}
            stroke={i === 2 ? accent : "var(--border)"}
            strokeWidth={1.5}
          />
        ))}
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 128 46" className="h-11 w-28 shrink-0" aria-hidden="true">
      <rect
        x={16}
        y={11}
        width={96}
        height={24}
        rx={5}
        fill="var(--surface-2)"
        stroke="var(--border)"
        strokeWidth={1.5}
      />
      <circle cx={34} cy={23} r={4.5} fill={accent} />
      <line x1={46} y1={23} x2={96} y2={23} stroke={accent} strokeWidth={1.5} />
    </svg>
  );
}
