"use client";

import React from "react";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, label, error, icon, ...props }, ref) => {
    return (
      <div className="w-full flex flex-col gap-1.5">
        {label && (
          <label className="text-xs font-bold tracking-wide text-text-secondary uppercase">
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          {icon && (
            <div className="absolute left-3.5 text-text-secondary pointer-events-none">
              {icon}
            </div>
          )}
          <input
            type={type}
            className={cn(
              "w-full h-11 bg-white border border-borderColor rounded-2xl px-4 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-primary-dark/30 focus:border-primary-dark transition-all duration-200 shadow-soft-sm min-touch-target",
              icon && "pl-10",
              error && "border-status-danger focus:ring-status-danger/30",
              className
            )}
            ref={ref}
            {...props}
          />
        </div>
        {error && <span className="text-xs text-status-danger">{error}</span>}
      </div>
    );
  }
);
Input.displayName = "Input";

export const SearchInput: React.FC<InputProps> = (props) => {
  return (
    <Input
      icon={<Search className="w-4 h-4 text-text-secondary" />}
      placeholder="Cari jadwal, admin, atau pengingat..."
      {...props}
    />
  );
};
