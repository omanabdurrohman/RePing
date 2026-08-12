"use client";

import React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center font-semibold rounded-2xl transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-dark/40 disabled:pointer-events-none disabled:opacity-50 min-touch-target active:scale-[0.98]",
  {
    variants: {
      variant: {
        primary:
          "bg-gradient-pink-lavender text-text-primary shadow-soft-sm hover:shadow-pink-glow hover:-translate-y-0.5 active:translate-y-0",
        secondary:
          "bg-white text-text-primary border border-borderColor hover:bg-background hover:border-text-secondary/20 shadow-soft-sm",
        ghost:
          "bg-transparent text-text-primary hover:bg-primary/15 hover:text-text-primary",
        icon:
          "bg-white text-text-primary border border-borderColor hover:bg-background rounded-full p-2.5 shadow-soft-sm",
        fab:
          "bg-gradient-pink-lavender text-text-primary shadow-soft-md hover:shadow-pink-glow hover:scale-105 active:scale-95 rounded-full p-4",
        danger:
          "bg-status-danger text-white hover:bg-status-danger/90 shadow-soft-sm",
      },
      size: {
        sm: "h-9 px-3.5 text-xs rounded-xl gap-1.5",
        md: "h-11 px-5 text-sm rounded-2xl gap-2",
        lg: "h-13 px-7 text-base rounded-2xl gap-2.5",
        icon: "h-10 w-10 p-0 rounded-full",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  isLoading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, isLoading, children, disabled, ...props }, ref) => {
    return (
      <button
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin text-current mr-2" />
            <span>Memuat...</span>
          </>
        ) : (
          children
        )}
      </button>
    );
  }
);

Button.displayName = "Button";
