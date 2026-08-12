"use client";

import React from "react";
import Link from "next/link";
import { RePingLogo } from "@/components/branding/reping-logo";

interface LogoProps {
  size?: "sm" | "md" | "lg" | "xl";
  showTagline?: boolean;
  className?: string;
  href?: string;
  variant?: "full" | "compact" | "icon";
}

export const Logo: React.FC<LogoProps> = ({
  size = "md",
  showTagline = true,
  className = "",
  href = "/dashboard",
  variant = "full",
}) => {
  const content = (
    <RePingLogo
      variant={variant}
      size={size}
      showTagline={showTagline}
      className={className}
    />
  );

  if (href) {
    return <Link href={href}>{content}</Link>;
  }

  return content;
};
