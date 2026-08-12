"use client";

import React from "react";

export interface RePingLogoProps {
  variant?: "full" | "compact" | "icon";
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
  showTagline?: boolean;
}

export const RePingLogo: React.FC<RePingLogoProps> = ({
  variant = "full",
  size = "md",
  className = "",
}) => {
  const iconDimensions: Record<string, { width: string; height: string }> = {
    sm: { width: "32px", height: "32px" },
    md: { width: "40px", height: "40px" },
    lg: { width: "44px", height: "44px" },
    xl: { width: "48px", height: "48px" },
  };

  const textSizes: Record<string, string> = {
    sm: "text-lg",
    md: "text-xl",
    lg: "text-2xl",
    xl: "text-3xl",
  };

  const dim = iconDimensions[size] || iconDimensions.md;
  const textSize = textSizes[size] || textSizes.md;

  return (
    <div
      className={`inline-flex items-center gap-[10px] select-none ${className}`}
      style={{ display: "inline-flex", alignItems: "center" }}
    >
      {/* 1. ICON LOGO (Exact asset, 40px default, object-fit contain, shrink-0) */}
      <img
        src="/Untitled-1.png"
        alt="Re:PING"
        className="shrink-0 block object-contain"
        style={{
          width: dim.width,
          height: dim.height,
          objectFit: "contain",
          display: "block",
          flexShrink: 0,
        }}
      />

      {/* 2. WORDMARK (Re:Ping side-by-side, single line, vertical-center) */}
      {variant !== "icon" && (
        <span
          className={`font-black tracking-tight leading-none whitespace-nowrap flex items-center ${textSize}`}
          style={{ whiteSpace: "nowrap", lineHeight: 1 }}
        >
          <span className="text-[#AA0003] font-black">Re:</span>
          <span className="text-[#FFA1C2] font-black">Ping</span>
        </span>
      )}
    </div>
  );
};


