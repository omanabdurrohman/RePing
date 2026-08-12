"use client";

import React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold tracking-wide transition-all duration-200",
  {
    variants: {
      variant: {
        default: "bg-surface text-text-primary border border-borderColor",
        primary: "bg-primary/20 text-primary-dark border border-primary/40",
        mint: "bg-mint/30 text-[#2B734C]",
        blue: "bg-softBlue/30 text-[#1E56A0]",
        lavender: "bg-lavender/30 text-[#5438AC]",
        yellow: "bg-softYellow/40 text-[#8C6400]",
        peach: "bg-peach/30 text-[#B84E12]",
        danger: "bg-status-danger/20 text-status-danger",
        gray: "bg-gray-100 text-text-secondary border border-gray-200",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {
  dot?: boolean;
  pulseDot?: boolean;
}

export const Badge: React.FC<BadgeProps> = ({
  className,
  variant,
  dot = false,
  pulseDot = false,
  children,
  ...props
}) => {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props}>
      {pulseDot && (
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-current opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-current"></span>
        </span>
      )}
      {dot && !pulseDot && (
        <span className="h-2 w-2 rounded-full bg-current"></span>
      )}
      <span>{children}</span>
    </div>
  );
};
