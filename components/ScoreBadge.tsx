"use client";

import React from "react";

interface ScoreBadgeProps {
  score: number;
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
}

export function ScoreBadge({
  score,
  size = "md",
  showLabel = true,
}: ScoreBadgeProps) {
  let colorClasses = "";
  let badgeLabel = "";

  if (score >= 75) {
    colorClasses = "bg-emerald-50 text-emerald-700 border-emerald-300 ring-emerald-500/20";
    badgeLabel = "High Match";
  } else if (score >= 45) {
    colorClasses = "bg-amber-50 text-amber-700 border-amber-300 ring-amber-500/20";
    badgeLabel = "Medium Match";
  } else {
    colorClasses = "bg-slate-100 text-slate-600 border-slate-300 ring-slate-500/10";
    badgeLabel = "Low Match";
  }

  const sizeClasses = {
    sm: "px-2 py-0.5 text-xs font-semibold",
    md: "px-2.5 py-1 text-sm font-bold",
    lg: "px-3.5 py-1.5 text-base font-extrabold",
  }[size];

  return (
    <div className="inline-flex items-center gap-1.5">
      <span
        className={`inline-flex items-center rounded-full border ring-1 ${colorClasses} ${sizeClasses}`}
      >
        <span className="tabular-nums">{score}%</span>
        {showLabel && (
          <span className="text-[11px] font-medium opacity-85 ml-0.5">
            ({badgeLabel})
          </span>
        )}
      </span>
    </div>
  );
}
