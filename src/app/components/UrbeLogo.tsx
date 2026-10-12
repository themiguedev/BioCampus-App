import React from "react";
import urbeLogoColor from "../../assets/urbe_logo.png";
import urbeLogoWhite from "../../assets/urbe_logo_white.png";

export interface UrbeLogoProps {
  /** Size in pixels (applies to width & height) */
  size?: number;
  /**
   * Visual variant:
   * - "badge": Container with green gradient border and crisp white inner background (official colors)
   * - "gradient-white": Green gradient container with white URBE isotype
   * - "color": Raw official full-color URBE isotype (blue & vinotinto)
   * - "white": Raw white URBE isotype
   */
  variant?: "badge" | "gradient-white" | "color" | "white";
  className?: string;
  alt?: string;
}

export function UrbeLogo({
  size = 44,
  variant = "badge",
  className = "",
  alt = "Logo Oficial URBE",
}: UrbeLogoProps) {
  if (variant === "badge") {
    return (
      <div
        className={`rounded-2xl bg-gradient-to-br from-[#163f28] via-[#2d7a4f] to-[#52b788] p-1 flex items-center justify-center shadow-md group-hover:scale-105 transition-transform shrink-0 ${className}`}
        style={{ width: size, height: size }}
      >
        <div className="w-full h-full rounded-[11px] bg-white flex items-center justify-center p-1 shadow-inner">
          <img
            src={urbeLogoColor}
            alt={alt}
            className="w-full h-full object-contain"
            loading="eager"
          />
        </div>
      </div>
    );
  }

  if (variant === "gradient-white") {
    return (
      <div
        className={`rounded-2xl bg-gradient-to-br from-[#163f28] via-[#2d7a4f] to-[#52b788] flex items-center justify-center p-2 text-white shadow-md group-hover:scale-105 transition-transform shrink-0 ${className}`}
        style={{ width: size, height: size }}
      >
        <img
          src={urbeLogoWhite}
          alt={alt}
          className="w-6 h-6 object-contain drop-shadow-sm"
          loading="eager"
        />
      </div>
    );
  }

  const src = variant === "white" ? urbeLogoWhite : urbeLogoColor;

  return (
    <img
      src={src}
      alt={alt}
      className={`inline-block object-contain ${className}`}
      style={{ width: size, height: size }}
      loading="eager"
    />
  );
}

export { urbeLogoColor, urbeLogoWhite };
