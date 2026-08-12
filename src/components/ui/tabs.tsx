"use client";

import React from "react";
import { cn } from "@/lib/utils";

export interface TabOption {
  id: string;
  label: string;
  count?: number;
}

interface TabsProps {
  options: TabOption[];
  activeId: string;
  onChange: (id: string) => void;
  className?: string;
}

export const Tabs: React.FC<TabsProps> = ({
  options,
  activeId,
  onChange,
  className,
}) => {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-1.5 p-1.5 bg-white border border-borderColor rounded-2xl shadow-soft-sm overflow-x-auto max-w-full",
        className
      )}
    >
      {options.map((tab) => {
        const isActive = tab.id === activeId;
        return (
          <button
            key={tab.id}
            onClick={() => onChange(tab.id)}
            className={cn(
              "px-4 py-2 text-xs font-bold rounded-xl transition-all duration-200 min-touch-target flex items-center gap-2 whitespace-nowrap",
              isActive
                ? "bg-gradient-pink-lavender text-text-primary shadow-soft-sm"
                : "text-text-secondary hover:text-text-primary hover:bg-background"
            )}
          >
            <span>{tab.label}</span>
            {tab.count !== undefined && (
              <span
                className={cn(
                  "px-1.5 py-0.5 rounded-full text-[10px] font-extrabold",
                  isActive
                    ? "bg-white/70 text-text-primary"
                    : "bg-background text-text-secondary border border-borderColor"
                )}
              >
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};
