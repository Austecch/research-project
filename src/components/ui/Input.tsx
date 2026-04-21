"use client";
import React, { forwardRef } from "react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, icon, className = "", ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label className="text-[13px] font-semibold text-[var(--gray-700)]">
            {label}
          </label>
        )}
        <div className="relative">
          {icon && (
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-base">
              {icon}
            </span>
          )}
          <input
            ref={ref}
            className={`
              w-full px-4 py-3 rounded-[10px]
              border-[1.5px] border-[var(--gray-200)]
              text-[14px] text-[var(--gray-800)]
              bg-white transition-all duration-200
              font-[var(--font-body)]
              focus:outline-none focus:border-[var(--blue)]
              focus:shadow-[0_0_0_3px_rgba(26,110,252,0.1)]
              ${icon ? "pl-11" : ""}
              ${error ? "border-red-400" : ""}
              ${className}
            `}
            {...props}
          />
        </div>
        {error && <span className="text-xs text-red-500">{error}</span>}
      </div>
    );
  }
);

Input.displayName = "Input";