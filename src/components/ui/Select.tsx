"use client";
import React, { forwardRef } from "react";

interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  placeholder?: string;
  options: SelectOption[] | string[];
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, placeholder, options, className = "", value, ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label className="text-[13px] font-semibold text-[var(--gray-700)]">
            {label}
          </label>
        )}
        <select
          ref={ref}
          value={value}
          className={`
            w-full px-4 py-3 rounded-[10px]
            border-[1.5px] border-[var(--gray-200)]
            text-[14px] text-[var(--gray-800)]
            bg-white transition-all duration-200
            font-[var(--font-body)]
            focus:outline-none focus:border-[var(--blue)]
            focus:shadow-[0_0_0_3px_rgba(26,110,252,0.1)]
            appearance-none
            bg-[url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%2394A3B8' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")]
            bg-no-repeat bg-[right_12px_center]
            ${error ? "border-red-400" : ""}
            ${className}
          `}
          {...props}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((opt, idx) => {
            const option = typeof opt === "string" ? { value: opt, label: opt } : opt;
            return (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            );
          })}
        </select>
        {error && <span className="text-xs text-red-500">{error}</span>}
      </div>
    );
  }
);

Select.displayName = "Select";