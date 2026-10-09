import React, { useState } from "react";
import { HelpCircle, Info, X, Sparkles } from "lucide-react";
import * as PopoverPrimitive from "@radix-ui/react-popover";
import { triggerHapticSelection } from "../../lib/haptics";
import { cn } from "./ui/utils";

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

  const handleOpenChange = (nextOpen: boolean) => {
    if (nextOpen) {
      triggerHapticSelection();
    }
    setOpen(nextOpen);
  };

  const IconComp = icon === "info" ? Info : HelpCircle;

  return (
    <PopoverPrimitive.Root open={open} onOpenChange={handleOpenChange} modal={false}>
      {/* Botón Disparador Táctil / Clic */}
      <PopoverPrimitive.Trigger asChild>
        {children ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
            }}
            className={cn(
              "cursor-pointer inline-flex items-center bg-transparent border-0 p-0 text-inherit focus:outline-none",
              className
            )}
            aria-label={title || "Abrir guía de ayuda"}
          >
            {children}
          </button>
        ) : (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
            }}
            className={cn(
              "inline-flex items-center gap-1.5 p-1 rounded-full transition-all focus:outline-none shrink-0",
              open
                ? "text-[#52b788] bg-[#52b788]/20 ring-2 ring-[#52b788]/40 scale-110"
                : "text-[#5a7a68] dark:text-[#8fcc9e] hover:text-[#2d7a4f] dark:hover:text-[#52b788] hover:bg-black/5 dark:hover:bg-white/5 active:scale-95",
              className
            )}
            aria-label={title || "Abrir guía de ayuda"}
          >
            <IconComp style={{ width: size, height: size }} />
            {label && <span className="text-[11px] font-semibold">{label}</span>}
          </button>
        )}
      </PopoverPrimitive.Trigger>

      {/* Burbuja / Guía Visual Flotante Teleportada a Body */}
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          side={position}
          align={align}
          sideOffset={8}
          collisionPadding={16}
          avoidCollisions={true}
          className={cn(
            "z-[9999] w-72 max-w-[calc(100vw-32px)] p-3.5 rounded-2xl",
            "bg-[#081a11]/95 dark:bg-[#0f2e1f]/95 text-white",
            "shadow-2xl border border-[#52b788]/40 backdrop-blur-xl",
            "text-left pointer-events-auto outline-none",
            "data-[state=open]:animate-in data-[state=closed]:animate-out",
            "data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
            "data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95",
            "data-[side=bottom]:slide-in-from-top-2 data-[side=top]:slide-in-from-bottom-2",
            "data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2",
            "duration-200"
          )}
        >
          {/* Cabecera del Tooltip */}
          <div className="flex items-start justify-between gap-2 mb-1.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#52b788]">
              <Sparkles className="w-3.5 h-3.5 text-[#ffd700] shrink-0" />
              <span>{title || "Guía BioCampus"}</span>
            </div>
            <PopoverPrimitive.Close
              type="button"
              onClick={(e) => e.stopPropagation()}
              className="text-white/60 hover:text-white p-1 -mr-1 -mt-1 rounded-full transition-all cursor-pointer hover:bg-white/10 active:scale-90"
              aria-label="Cerrar tooltip"
            >
              <X className="w-4 h-4" />
            </PopoverPrimitive.Close>
          </div>

          {/* Contenido */}
          <div className="text-[12px] leading-relaxed text-[#d8f3dc]/90 font-normal">
            {content}
          </div>

          {/* Flecha indicadora */}
          <PopoverPrimitive.Arrow
            className="fill-[#081a11] dark:fill-[#0f2e1f] drop-shadow-md"
            width={12}
            height={6}
          />
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}

