import React from "react";
import { SeasonalLogoAccessory } from "./SeasonalLogoAccessory";

interface BioCampusLogoProps {
  /** Size in pixels (applies to width and height) */
  size?: number;
  /** Custom className for the container */
  className?: string;
  /** Whether to render with squircle background ("card") or just the plant mark ("icon-only") */
  variant?: "full" | "icon-only" | "glow";
  /** Unique id prefix for SVG gradients to prevent DOM id collisions */
  idPrefix?: string;
  /** Whether to show the monthly seasonal accessory (defaults to true for 'full' and 'glow') */
  seasonal?: boolean;
  /** Optional month override (0 to 11) for testing or preview */
  forcedMonth?: number;
}

export function BioCampusLogo({
  size = 64,
  className = "",
  variant = "full",
  idPrefix = "bc-logo",
  seasonal = true,
  forcedMonth,
}: BioCampusLogoProps) {
  const bgId = `${idPrefix}-bg`;
  const leftLeafId = `${idPrefix}-lL`;
  const rightLeafId = `${idPrefix}-lR`;
  const stemId = `${idPrefix}-stem`;
  const showAccessory = seasonal && variant !== "icon-only";
  const accessorySize = Math.max(16, Math.round(size * 0.46));

  if (variant === "icon-only") {
    return (
      <svg
        viewBox="40 40 120 120"
        width={size}
        height={size}
        className={className}
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
      >
        <defs>
          <linearGradient id={leftLeafId} x1="1" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#40a070" />
            <stop offset="100%" stopColor="#c8eedd" />
          </linearGradient>
          <linearGradient id={rightLeafId} x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#48b07a" />
            <stop offset="100%" stopColor="#ddf5e8" />
          </linearGradient>
          <linearGradient id={stemId} x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#7fc9a0" />
            <stop offset="100%" stopColor="#ffffff" />
          </linearGradient>
        </defs>

        {/* Hexagon wireframe accent */}
        <path
          d="M100 48 L143 73 L143 123 L100 148 L57 123 L57 73 Z"
          fill="rgba(82,183,136,0.1)"
          stroke="#52b788"
          strokeWidth="1.5"
          opacity="0.6"
        />

        {/* Left leaf */}
        <path
          d="M99 106 C88 102, 63 90, 65 75 C67 65, 91 84, 99 106Z"
          fill={`url(#${leftLeafId})`}
          opacity="0.95"
        />

        {/* Right leaf */}
        <path
          d="M101 88 C112 83, 137 72, 131 58 C127 49, 105 70, 101 88Z"
          fill={`url(#${rightLeafId})`}
          opacity="0.98"
        />

        {/* Stem */}
        <path
          d="M100 131 C100 122, 99.5 114, 100 105 C100.5 95, 100 87, 100 57"
          stroke={`url(#${stemId})`}
          strokeWidth="3.5"
          strokeLinecap="round"
        />

        {/* Golden sparkle star */}
        <path
          d="M136 54 L137.5 58.5 L142 58.5 L138.5 61 L139.7 65.5 L136 63 L132.3 65.5 L133.5 61 L130 58.5 L134.5 58.5 Z"
          fill="#ffd700"
        />
      </svg>
    );
  }

  return (
    <div className={`relative inline-flex items-center justify-center ${className}`}>
      {variant === "glow" && (
        <div
          className="absolute inset-0 rounded-3xl bg-[#52b788] opacity-30 blur-xl pointer-events-none scale-110"
          style={{ width: size, height: size }}
        />
      )}
      <svg
        viewBox="0 0 200 200"
        width={size}
        height={size}
        className="relative shadow-2xl rounded-3xl overflow-hidden"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
      >
        <defs>
          <linearGradient id={bgId} x1="0.1" y1="0.95" x2="0.9" y2="0.05">
            <stop offset="0%" stopColor="#081a11" />
            <stop offset="60%" stopColor="#163f28" />
            <stop offset="100%" stopColor="#2d7a4f" />
          </linearGradient>
          <linearGradient id={leftLeafId} x1="1" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#40a070" />
            <stop offset="100%" stopColor="#c8eedd" />
          </linearGradient>
          <linearGradient id={rightLeafId} x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#48b07a" />
            <stop offset="100%" stopColor="#ddf5e8" />
          </linearGradient>
          <linearGradient id={stemId} x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#7fc9a0" />
            <stop offset="100%" stopColor="rgba(255,255,255,0.92)" />
          </linearGradient>
        </defs>

        {/* Squircle container background */}
        <rect width="200" height="200" rx="43" fill={`url(#${bgId})`} />

        {/* Hexagon wireframe accent */}
        <path
          d="M100 48 L143 73 L143 123 L100 148 L57 123 L57 73 Z"
          fill="rgba(255,255,255,0.04)"
          stroke="rgba(255,255,255,0.22)"
          strokeWidth="1.4"
        />

        {/* Left leaf */}
        <path
          d="M99 106 C88 102, 63 90, 65 75 C67 65, 91 84, 99 106Z"
          fill={`url(#${leftLeafId})`}
          opacity="0.94"
        />

        {/* Right leaf */}
        <path
          d="M101 88 C112 83, 137 72, 131 58 C127 49, 105 70, 101 88Z"
          fill={`url(#${rightLeafId})`}
          opacity="0.97"
        />

        {/* Stem */}
        <path
          d="M100 131 C100 122, 99.5 114, 100 105 C100.5 95, 100 87, 100 57"
          stroke={`url(#${stemId})`}
          strokeWidth="3.5"
          strokeLinecap="round"
        />

        {/* Golden sparkle star */}
        <path
          d="M136 54 L137.5 58.5 L142 58.5 L138.5 61 L139.7 65.5 L136 63 L132.3 65.5 L133.5 61 L130 58.5 L134.5 58.5 Z"
          fill="rgba(255,215,80,0.92)"
        />
      </svg>

      {/* Accesorio Mensual Temático Animado */}
      {showAccessory && (
        <div
          className="absolute z-20 pointer-events-none"
          style={{
            top: -Math.round(size * 0.12),
            right: -Math.round(size * 0.12),
          }}
        >
          <SeasonalLogoAccessory size={accessorySize} month={forcedMonth} />
        </div>
      )}
    </div>
  );
}
