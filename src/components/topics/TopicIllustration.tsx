import React from "react";

export function TopicIllustration({
  slug,
  category,
}: {
  slug: string;
  category: "data_structure" | "algorithm";
}) {
  const stroke = category === "data_structure" ? "#456454" : "#B77B57";
  const accent = category === "data_structure" ? "#263F34" : "#B77B57";

  if (slug === "arrays" || slug === "strings") {
    return (
      <svg viewBox="0 0 120 44" className="h-10 w-28 shrink-0" aria-hidden="true">
        {[0, 1, 2, 3, 4].map((i) => (
          <rect
            key={i}
            x={4 + i * 22}
            y={10}
            width={18}
            height={22}
            rx={3}
            fill={i === 1 || i === 3 ? "#EDF1EC" : "#F4F3EE"}
            stroke={i === 1 || i === 3 ? accent : "#E3E1D8"}
            strokeWidth={1.5}
          />
        ))}
      </svg>
    );
  }

  if (slug === "linked-lists") {
    return (
      <svg viewBox="0 0 120 44" className="h-10 w-28 shrink-0" aria-hidden="true">
        {[12, 48, 84].map((x, idx) => (
          <g key={x}>
            <circle cx={x} cy={22} r={8} fill="#EDF1EC" stroke={stroke} strokeWidth={1.5} />
            {idx < 2 ? (
              <line x1={x + 9} y1={22} x2={x + 27} y2={22} stroke={accent} strokeWidth={1.5} />
            ) : null}
          </g>
        ))}
      </svg>
    );
  }

  if (slug === "stacks" || slug === "queues") {
    return (
      <svg viewBox="0 0 120 44" className="h-10 w-28 shrink-0" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <rect
            key={i}
            x={26}
            y={30 - i * 10}
            width={68}
            height={7}
            rx={2}
            fill={i === 2 ? "#EDF1EC" : "#F4F3EE"}
            stroke={i === 2 ? accent : "#E3E1D8"}
            strokeWidth={1.5}
          />
        ))}
      </svg>
    );
  }

  if (slug === "trees" || slug === "binary-search-trees" || slug === "tries") {
    return (
      <svg viewBox="0 0 120 44" className="h-10 w-28 shrink-0" aria-hidden="true">
        <line x1={60} y1={10} x2={36} y2={30} stroke="#E3E1D8" strokeWidth={1.5} />
        <line x1={60} y1={10} x2={84} y2={30} stroke="#E3E1D8" strokeWidth={1.5} />
        <circle cx={60} cy={10} r={6} fill={accent} />
        <circle cx={36} cy={30} r={5.5} fill="#EDF1EC" stroke={stroke} strokeWidth={1.5} />
        <circle cx={84} cy={30} r={5.5} fill="#EDF1EC" stroke={stroke} strokeWidth={1.5} />
      </svg>
    );
  }

  if (slug === "graphs" || slug === "disjoint-set-union") {
    return (
      <svg viewBox="0 0 120 44" className="h-10 w-28 shrink-0" aria-hidden="true">
        <line x1={26} y1={14} x2={60} y2={32} stroke="#E3E1D8" strokeWidth={1.5} />
        <line x1={60} y1={32} x2={94} y2={14} stroke="#E3E1D8" strokeWidth={1.5} />
        <line x1={26} y1={14} x2={94} y2={14} stroke={accent} strokeWidth={1.2} strokeDasharray="3 2" />
        <circle cx={26} cy={14} r={5.5} fill={accent} />
        <circle cx={60} cy={32} r={5.5} fill="#EDF1EC" stroke={stroke} strokeWidth={1.5} />
        <circle cx={94} cy={14} r={5.5} fill="#EDF1EC" stroke={stroke} strokeWidth={1.5} />
      </svg>
    );
  }

  if (category === "algorithm") {
    return (
      <svg viewBox="0 0 120 44" className="h-10 w-28 shrink-0" aria-hidden="true">
        {[14, 24, 32, 18, 28].map((h, i) => (
          <rect
            key={i}
            x={14 + i * 19}
            y={38 - h}
            width={12}
            height={h}
            rx={2}
            fill={i === 2 ? "#F7EDE6" : "#F4F3EE"}
            stroke={i === 2 ? "#B77B57" : "#E3E1D8"}
            strokeWidth={1.5}
          />
        ))}
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 120 44" className="h-10 w-28 shrink-0" aria-hidden="true">
      <rect x={16} y={10} width={88} height={24} rx={4} fill="#F4F3EE" stroke="#E3E1D8" strokeWidth={1.5} />
      <circle cx={34} cy={22} r={4} fill={accent} />
      <line x1={46} y1={22} x2={90} y2={22} stroke={stroke} strokeWidth={1.5} />
    </svg>
  );
}
