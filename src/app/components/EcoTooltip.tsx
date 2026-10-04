import React, { useState, useRef, useEffect } from "react";
import { HelpCircle, Info, X, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { triggerHapticSelection } from "../../lib/haptics";

export interface EcoTooltipProps {
  /** Texto del título en la guía flotante */
  title?: string;
  /** Contenido o explicación que se muestra en el tooltip */
  content: React.ReactNode;
  /** Posición preferida de la burbuja */
  position?: "top" | "bottom" | "left" | "right";
  /** Alineación horizontal ('center' | 'start' | 'end') para evitar desbordes */
  align?: "center" | "start" | "end";
  /** Icono personalizado para el botón disparador ('help' | 'info') */
  icon?: "help" | "info";
  /** Tamaño del botón disparador en px */
  size?: number;
  /** Estilos adicionales del contenedor */
  className?: string;
  /** Etiqueta opcional al lado del icono */
  label?: string;
  /** Elemento hijo opcional para usar como disparador personalizado */
  children?: React.ReactNode;
}

export function EcoTooltip({
  title,
  content,
  position = "top",
  align = "center",
  icon = "help",
  size = 18,
  className = "",
  label,
  children,
}: EcoTooltipProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Cerrar al tocar fuera del tooltip o presionar Escape
  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent | TouchEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const toggleTooltip = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!open) {
      triggerHapticSelection();
    }
    setOpen((prev) => !prev);
  };

  const IconComp = icon === "info" ? Info : HelpCircle;

  // Clases de posicionamiento para la tarjeta flotante
  const getPositionClasses = () => {
    if (position === "bottom") {
      if (align === "end") return "top-full mt-2 right-0 translate-x-0";
      if (align === "start") return "top-full mt-2 left-0 translate-x-0";
      return "top-full mt-2 left-1/2 -translate-x-1/2";
    }
    if (position === "left") {
      return "right-full mr-2 top-1/2 -translate-y-1/2";
    }
    if (position === "right") {
      return "left-full ml-2 top-1/2 -translate-y-1/2";
    }
    // "top"
    if (align === "end") return "bottom-full mb-2 right-0 translate-x-0";
    if (align === "start") return "bottom-full mb-2 left-0 translate-x-0";
    return "bottom-full mb-2 left-1/2 -translate-x-1/2";
  };

  const getArrowClasses = () => {
    if (position === "bottom") {
      const horizontal =
        align === "end" ? "right-3 translate-x-0" : align === "start" ? "left-3 translate-x-0" : "left-1/2 -translate-x-1/2";
      return `-top-1.5 ${horizontal} -rotate-135 border-r border-b`;
    }
    if (position === "left") {
      return "-right-1.5 top-1/2 -translate-y-1/2 rotate-[-45deg] border-r border-b";
    }
    if (position === "right") {
      return "-left-1.5 top-1/2 -translate-y-1/2 rotate-[135deg] border-r border-b";
    }
    // "top"
    const horizontal =
      align === "end" ? "right-3 translate-x-0" : align === "start" ? "left-3 translate-x-0" : "left-1/2 -translate-x-1/2";
    return `-bottom-1.5 ${horizontal} rotate-45 border-r border-b`;
  };

  return (
    <div ref={containerRef} className={`relative inline-flex items-center ${className}`}>
      {/* Botón Disparador Táctil / Clic */}
      {children ? (
        <div
          role="button"
          tabIndex={0}
          onClick={toggleTooltip}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              toggleTooltip(e as any);
            }
          }}
          aria-expanded={open}
          aria-haspopup="dialog"
          className="cursor-pointer inline-flex items-center"
        >
          {children}
        </div>
      ) : (
        <button
          type="button"
          onClick={toggleTooltip}
          aria-expanded={open}
          aria-haspopup="dialog"
          className={`inline-flex items-center gap-1.5 p-1 rounded-full transition-all focus:outline-none ${
            open
              ? "text-[#52b788] bg-[#52b788]/20 ring-2 ring-[#52b788]/40 scale-110"
              : "text-[#5a7a68] dark:text-[#8fcc9e] hover:text-[#2d7a4f] dark:hover:text-[#52b788] hover:bg-black/5 dark:hover:bg-white/5 active:scale-95"
          }`}
          aria-label="Abrir guía de ayuda"
        >
          <IconComp style={{ width: size, height: size }} />
          {label && <span className="text-[11px] font-semibold">{label}</span>}
        </button>
      )}

      {/* Burbuja / Guía Visual Flotante */}
      <AnimatePresence>
        {open && (
          <motion.div
            role="tooltip"
            initial={{ opacity: 0, scale: 0.88, y: position === "top" ? 6 : -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.88, y: position === "top" ? 6 : -6 }}
            transition={{ type: "spring", stiffness: 450, damping: 26 }}
            className={`absolute z-[100] w-64 max-w-[85vw] p-3.5 rounded-2xl bg-[#081a11]/95 dark:bg-[#0f2e1f]/95 text-white shadow-2xl border border-[#52b788]/40 backdrop-blur-xl text-left pointer-events-auto ${getPositionClasses()}`}
          >
            {/* Cabecera del Tooltip */}
            <div className="flex items-start justify-between gap-2 mb-1.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#52b788]">
                <Sparkles className="w-3.5 h-3.5 text-[#ffd700] shrink-0" />
                <span>{title || "Guía BioCampus"}</span>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setOpen(false);
                }}
                className="text-white/60 hover:text-white p-0.5 rounded-full transition-colors"
                aria-label="Cerrar tooltip"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Contenido */}
            <div className="text-[11.5px] leading-relaxed text-[#d8f3dc]/90 font-normal">
              {content}
            </div>

            {/* Flecha indicadora */}
            <div
              className={`absolute w-2.5 h-2.5 bg-[#081a11] dark:bg-[#0f2e1f] border-[#52b788]/40 ${getArrowClasses()}`}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
