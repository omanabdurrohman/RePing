"use client";

import React from "react";

export type MascotState =
  | "idle"
  | "email_focus"
  | "name_focus"
  | "username_focus"
  | "password_focus"
  | "confirm_password_focus"
  | "success"
  | "error";

interface MascotProps {
  state: MascotState;
  className?: string;
}

export const RePingMascot: React.FC<MascotProps> = ({ state, className = "" }) => {
  // Determine eye and hand positions based on state
  const isCoveringEyes =
    state === "password_focus" || state === "confirm_password_focus";
  const isTightlyCovered = state === "confirm_password_focus";
  const isEmailFocus = state === "email_focus" || state === "username_focus";
  const isSuccess = state === "success";
  const isError = state === "error";

  return (
    <div
      className={`relative w-28 h-28 mx-auto flex items-center justify-center transition-all duration-300 ${
        isCoveringEyes ? "scale-105" : "hover:scale-105"
      } ${className}`}
    >
      <svg
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full drop-shadow-md transition-transform duration-300"
      >
        {/* Soft Background Glow */}
        <circle cx="60" cy="60" r="54" fill="url(#mascotGlow)" opacity="0.4" />

        {/* Mascot Body (Friendly Pink-Lavender Ping Character) */}
        <path
          d="M60 18C36.804 18 18 36.804 18 60C18 83.196 36.804 102 60 102C83.196 102 102 83.196 102 60C102 36.804 83.196 18 60 18Z"
          fill="url(#mascotBody)"
        />

        {/* Cute Ears / Antennae Pings */}
        <path
          d="M36 24C32 16 24 14 22 20C20 26 28 30 32 32"
          fill="#F3A4D0"
          stroke="#D85C9D"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M84 24C88 16 96 14 98 20C100 26 92 30 88 32"
          fill="#B9A7F8"
          stroke="#8E71F3"
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        {/* Cheeks (Blush) */}
        <circle cx="36" cy="68" r="7" fill="#FF84B8" opacity="0.6" />
        <circle cx="84" cy="68" r="7" fill="#FF84B8" opacity="0.6" />

        {/* EYES LAYER */}
        {!isCoveringEyes ? (
          <>
            {isSuccess ? (
              // Happy Arc Eyes (^^)
              <>
                <path
                  d="M38 52C42 46 48 46 50 52"
                  stroke="#202124"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
                <path
                  d="M70 52C74 46 80 46 82 52"
                  stroke="#202124"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
              </>
            ) : isError ? (
              // Confused Eyes (o o with tilted brows)
              <>
                <path
                  d="M36 44L48 48"
                  stroke="#202124"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <path
                  d="M84 44L72 48"
                  stroke="#202124"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <circle cx="42" cy="54" r="5" fill="#202124" />
                <circle cx="78" cy="54" r="5" fill="#202124" />
              </>
            ) : (
              // Normal Open Eyes (with pupillary movement depending on email focus)
              <>
                <ellipse
                  cx="42"
                  cy={isEmailFocus ? "56" : "52"}
                  rx="6"
                  ry="8"
                  fill="#202124"
                  className="transition-all duration-300"
                />
                <ellipse
                  cx="78"
                  cy={isEmailFocus ? "56" : "52"}
                  rx="6"
                  ry="8"
                  fill="#202124"
                  className="transition-all duration-300"
                />
                {/* Eye Sparkles */}
                <circle cx="40" cy={isEmailFocus ? "54" : "50"} r="2.5" fill="white" />
                <circle cx="76" cy={isEmailFocus ? "54" : "50"} r="2.5" fill="white" />
              </>
            )}
          </>
        ) : (
          // Shy Closed Eyes under hands
          <>
            <path
              d="M36 54C40 58 44 58 48 54"
              stroke="#202124"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path
              d="M72 54C76 58 80 58 84 54"
              stroke="#202124"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </>
        )}

        {/* MOUTH LAYER */}
        {isSuccess ? (
          <path
            d="M48 72C48 80 72 80 72 72Z"
            fill="#202124"
          />
        ) : isError ? (
          <path
            d="M50 76C54 72 66 72 70 76"
            stroke="#202124"
            strokeWidth="3"
            strokeLinecap="round"
          />
        ) : (
          <path
            d="M50 72C54 76 66 76 70 72"
            stroke="#202124"
            strokeWidth="3"
            strokeLinecap="round"
          />
        )}

        {/* HANDS LAYER (Interactive Password Covering Eyes 🙈) */}
        <g className="transition-all duration-300 ease-out">
          {/* Left Hand */}
          <path
            d={
              isCoveringEyes
                ? isTightlyCovered
                  ? "M24 78C24 50 36 42 46 44C54 46 52 58 42 62Z"
                  : "M22 80C22 52 34 46 44 48C52 50 50 60 40 64Z"
                : "M20 84C18 80 24 74 30 76C34 78 30 86 24 86Z"
            }
            fill="#F3A4D0"
            stroke="#D85C9D"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="transition-all duration-300"
          />

          {/* Right Hand */}
          <path
            d={
              isCoveringEyes
                ? isTightlyCovered
                  ? "M96 78C96 50 84 42 74 44C66 46 68 58 78 62Z"
                  : "M98 80C98 52 86 46 76 48C68 50 70 60 80 64Z"
                : "M100 84C102 80 96 74 90 76C86 78 90 86 96 86Z"
            }
            fill="#B9A7F8"
            stroke="#8E71F3"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="transition-all duration-300"
          />
        </g>

        {/* Gradients */}
        <defs>
          <linearGradient id="mascotBody" x1="18" y1="18" x2="102" y2="102" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FAD4EA" />
            <stop offset="0.5" stopColor="#F3A4D0" />
            <stop offset="1" stopColor="#B9A7F8" />
          </linearGradient>
          <radialGradient id="mascotGlow" cx="60" cy="60" r="54" gradientUnits="userSpaceOnUse">
            <stop stopColor="#F3A4D0" stopOpacity="0.4" />
            <stop offset="1" stopColor="#B9A7F8" stopOpacity="0" />
          </radialGradient>
        </defs>
      </svg>
    </div>
  );
};
