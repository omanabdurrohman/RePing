"use client";

import React from "react";
import { cn } from "@/lib/utils";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hoverEffect?: boolean;
}

export const Card: React.FC<CardProps> = ({
  className,
  hoverEffect = false,
  children,
  ...props
}) => {
  return (
    <div
      className={cn(
        "bg-white border border-borderColor rounded-3xl p-6 shadow-soft-sm transition-all duration-200",
        hoverEffect && "hover:shadow-soft-md hover:-translate-y-0.5",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};

export interface StatCardProps {
  title: string;
  value: string | number;
  description: string;
  icon: React.ReactNode;
  trend?: string;
  trendType?: "up" | "down" | "neutral";
  bgAccent?: "pink" | "lavender" | "blue" | "yellow" | "mint" | "peach";
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  description,
  icon,
  trend,
  bgAccent = "pink",
}) => {
  const accentGradients = {
    pink: "bg-gradient-pink-lavender",
    lavender: "bg-gradient-lavender-blue",
    blue: "bg-softBlue/40",
    yellow: "bg-gradient-yellow-peach",
    mint: "bg-mint/40",
    peach: "bg-gradient-peach-pink",
  };

  return (
    <Card hoverEffect className="relative overflow-hidden flex flex-col justify-between">
      <div className="flex items-start justify-between">
        <div>
          <span className="text-xs font-bold text-text-secondary uppercase tracking-wide">
            {title}
          </span>
          <h3 className="text-3xl font-extrabold text-text-primary mt-1 tracking-tight">
            {value}
          </h3>
        </div>
        <div
          className={cn(
            "p-3.5 rounded-2xl text-text-primary shadow-soft-sm",
            accentGradients[bgAccent]
          )}
        >
          {icon}
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-borderColor/60 flex items-center justify-between text-xs text-text-secondary">
        <span>{description}</span>
        {trend && (
          <span className="font-semibold text-text-primary bg-background px-2 py-0.5 rounded-full border border-borderColor">
            {trend}
          </span>
        )}
      </div>
    </Card>
  );
};
