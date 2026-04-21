"use client";
import React from "react";

interface ProgressBarProps {
  value: number; // 0-100
  color?: "blue" | "orange" | "green" | "purple";
  size?: "sm" | "md";
  className?: string;
}

const colorClasses = {
  blue: "bg-[var(--blue)]",
  orange: "bg-[var(--orange)]",
  green: "bg-[var(--green)]",
  purple: "bg-[var(--purple)]",
};

export function ProgressBar({
  value,
  color = "blue",
  size = "md",
  className = "",
}: ProgressBarProps) {
  const heightClass = size === "sm" ? "h-1.5" : "h-2";
  return (
    <div
      className={`w-full bg-[var(--gray-200)] rounded-full overflow-hidden ${heightClass} ${className}`}
    >
      <div
        className={`h-full rounded-full transition-all duration-500 ${colorClasses[color]}`}
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  );
}