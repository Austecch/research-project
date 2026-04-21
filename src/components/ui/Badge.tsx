import React from "react";

interface BadgeProps {
  variant?: "blue" | "orange" | "green" | "purple" | "gray";
  children: React.ReactNode;
  className?: string;
}

const variantClasses = {
  blue: "bg-[var(--blue-light)] text-[var(--blue)]",
  orange: "bg-[#FFF0EB] text-[var(--orange)]",
  green: "bg-[#DCFCE7] text-[#16A34A]",
  purple: "bg-[var(--purple-light)] text-[var(--purple)]",
  gray: "bg-[var(--gray-100)] text-[var(--gray-600)]",
};

export function Badge({ variant = "blue", children, className = "" }: BadgeProps) {
  return (
    <span
      className={`
        inline-flex items-center px-2.5 py-1 rounded-full
        text-[11px] font-semibold
        ${variantClasses[variant]}
        ${className}
      `}
    >
      {children}
    </span>
  );
}