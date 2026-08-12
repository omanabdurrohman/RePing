"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface AvatarProps {
  src?: string;
  name: string;
  size?: "sm" | "md" | "lg" | "xl";
  status?: "online" | "offline" | "busy" | "away";
  className?: string;
}

export const Avatar: React.FC<AvatarProps> = ({
  src,
  name,
  size = "md",
  status,
  className,
}) => {
  const sizeClasses = {
    sm: "w-8 h-8 text-xs",
    md: "w-10 h-10 text-sm",
    lg: "w-12 h-12 text-base",
    xl: "w-14 h-14 text-lg",
  };

  const statusColors = {
    online: "bg-status-success",
    offline: "bg-gray-400",
    busy: "bg-status-danger",
    away: "bg-status-warning",
  };

  const getInitials = (n: string) => {
    return n
      .split(" ")
      .map((part) => part[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className={cn("relative inline-block select-none", className)}>
      <div
        className={cn(
          "rounded-full flex items-center justify-center font-bold text-text-primary bg-gradient-peach-pink shadow-soft-sm border-2 border-white overflow-hidden",
          sizeClasses[size]
        )}
      >
        {src ? (
          <img
            src={src}
            alt={name}
            className="w-full h-full object-cover rounded-full"
          />
        ) : (
          <span>{getInitials(name)}</span>
        )}
      </div>

      {status && (
        <span
          className={cn(
            "absolute bottom-0 right-0 rounded-full border-2 border-white w-3 h-3",
            statusColors[status]
          )}
        />
      )}
    </div>
  );
};

export const AvatarGroup: React.FC<{
  avatars: { name: string; src?: string }[];
  max?: number;
  size?: "sm" | "md" | "lg";
}> = ({ avatars, max = 3, size = "md" }) => {
  const visibleAvatars = avatars.slice(0, max);
  const remaining = avatars.length - max;

  return (
    <div className="flex items-center -space-x-2.5 overflow-hidden p-0.5">
      {visibleAvatars.map((av, idx) => (
        <Avatar key={idx} name={av.name} src={av.src} size={size} />
      ))}
      {remaining > 0 && (
        <div
          className={cn(
            "rounded-full flex items-center justify-center font-bold text-xs bg-lavender/40 text-text-primary border-2 border-white shadow-soft-sm",
            size === "sm" && "w-8 h-8",
            size === "md" && "w-10 h-10",
            size === "lg" && "w-12 h-12"
          )}
        >
          +{remaining}
        </div>
      )}
    </div>
  );
};
