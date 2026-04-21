import React from "react";

interface CardProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  onClick?: () => void;
  hover?: boolean;
}

export function Card({
  children,
  className = "",
  style,
  onClick,
  hover = false,
}: CardProps) {
  return (
    <div
      onClick={onClick}
      className={`
        bg-white rounded-[var(--radius-lg)] border-[1.5px] border-[var(--gray-200)]
        ${hover ? "cursor-pointer transition-all duration-200 hover:border-[var(--blue)] hover:shadow-[var(--shadow-md)] hover:-translate-y-1" : ""}
        ${className}
      `}
      style={style}
    >
      {children}
    </div>
  );
}