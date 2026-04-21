"use client";
import React, { useEffect, useState } from "react";

interface ToastProps {
  show: boolean;
  title: string;
  subtitle?: string;
  icon?: string;
  onClose: () => void;
  duration?: number;
}

export function Toast({
  show,
  title,
  subtitle,
  icon = "⚡",
  onClose,
  duration = 3500,
}: ToastProps) {
  useEffect(() => {
    if (show) {
      const timer = setTimeout(onClose, duration);
      return () => clearTimeout(timer);
    }
  }, [show, duration, onClose]);

  if (!show) return null;

  return (
    <div
      className="fixed bottom-6 right-6 z-[999] bg-white border border-[var(--gray-200)] rounded-[var(--radius)] p-4 shadow-[0_8px_32px_rgba(0,0,0,0.12)] flex items-start gap-3 max-w-[320px]"
      style={{
        transform: "translateY(0)",
        opacity: 1,
        transition: "all 0.4s cubic-bezier(.34,1.56,.64,1)",
      }}
    >
      <div
        className="w-9 h-9 rounded-[10px] bg-[var(--blue-light)] flex items-center justify-center text-lg flex-shrink-0"
      >
        {icon}
      </div>
      <div>
        <div className="text-[14px] font-semibold text-[var(--gray-900)]">{title}</div>
        {subtitle && (
          <div className="text-[12px] text-[var(--gray-500)] mt-0.5">{subtitle}</div>
        )}
      </div>
    </div>
  );
}