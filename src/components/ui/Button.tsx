"use client";
import React from "react";

type Variant = "primary" | "outline" | "ghost" | "orange" | "danger";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  icon?: React.ReactNode;
}

const variantClasses: Record<Variant, string> = {
  primary:
    "bg-[var(--blue)] text-white border-[var(--blue)] hover:bg-[var(--blue-dark)] hover:border-[var(--blue-dark)]",
  outline:
    "border-[1.5px] border-[var(--gray-300)] bg-transparent text-[var(--gray-700)] hover:border-[var(--blue)] hover:text-[var(--blue)]",
  ghost: "bg-transparent text-[var(--blue)] hover:bg-[var(--blue-light)]",
  orange: "bg-[var(--orange)] text-white border-[var(--orange)] hover:bg-[var(--orange-dark)]",
  danger: "bg-red-500 text-white border-red-500 hover:bg-red-600",
};

const sizeClasses = {
  sm: "px-3 py-1.5 text-xs",
  md: "px-5 py-2.5 text-sm",
  lg: "px-8 py-3.5 text-base",
};

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  icon,
  children,
  className = "",
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      disabled={disabled || loading}
      className={`
        inline-flex items-center justify-center gap-2
        rounded-[8px] font-semibold font-body
        border-[1.5px] transition-all duration-200
        ${variantClasses[variant]}
        ${sizeClasses[size]}
        ${disabled || loading ? "opacity-50 cursor-not-allowed" : "hover:-translate-y-[1px] hover:shadow-md"}
        ${className}
      `}
      {...props}
    >
      {loading ? (
        <>
          <span className="spinner" />
          Processing...
        </>
      ) : (
        <>
          {icon}
          {children}
        </>
      )}
    </button>
  );
}