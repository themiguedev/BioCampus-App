import React, { useState } from "react";
import { FileDown, Loader2 } from "lucide-react";
import { PdfMetadataItem } from "../../lib/pdfReportGenerator";
import { triggerHapticSelection } from "../../lib/haptics";
import { ReportPreviewModal } from "./report/ReportPreviewModal";

export interface PdfExportButtonProps {
  /**
   * Ref al contenedor DOM del módulo o gráfico.
   */
  targetRef?: React.RefObject<HTMLElement | null>;
  /**
   * ID del elemento DOM si no se utiliza ref.
   */
  targetId?: string;
  /**
   * Título principal que aparecerá en el encabezado del PDF.
   */
  title: string;
  /**
   * Subtítulo descriptivo del reporte.
   */
  subtitle?: string;
  /**
   * Nombre de archivo sugerido (sin extensión).
   */
  fileName?: string;
  /**
   * Metadatos clave-valor para incluir en el encabezado del documento.
   */
  metadata?: PdfMetadataItem[];
  /**
   * Variante visual del botón.
   * - "button": Botón tipo píldora con icono y texto.
   * - "icon": Icono compacto redondo/cuadrado con tooltip, ideal para cabeceras densas.
   * - "badge": Etiqueta sutil clickable.
   * - "subtle": Botón minimalista semi-transparente.
   */
  variant?: "button" | "icon" | "badge" | "subtle";
  /**
   * Tamaño del botón.
   */
  size?: "sm" | "md";
  /**
   * Texto a desplegar (en variantes con texto).
   */
  label?: string;
  /**
   * Clases adicionales de Tailwind.
   */
  className?: string;
  /**
   * Callback opcional a ejecutar antes de iniciar la exportación.
   */
  onBeforeExport?: () => Promise<void> | void;
  /**
   * Si es true, abre el modal de vista previa en hoja A4 oficial (Opción 2).
   * Por defecto true.
   */
  openPreview?: boolean;
}

export function PdfExportButton({
  targetRef,
  targetId,
  title,
  subtitle,
  fileName,
  metadata,
  variant = "button",
  size = "sm",
  label = "Reporte PDF",
  className = "",
  onBeforeExport,
  openPreview = true,
}: PdfExportButtonProps) {
  const [loading, setLoading] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [extractedHtml, setExtractedHtml] = useState<string>("");

  const handleOpenReport = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (loading) return;

    triggerHapticSelection();

    if (onBeforeExport) {
      try {
        await onBeforeExport();
      } catch (err) {
        console.warn("onBeforeExport error:", err);
      }
    }

    setLoading(true);

    try {
      const targetElem =
        targetRef?.current || (targetId ? document.getElementById(targetId) : null);

      if (targetElem) {
        // Clonar y sanitizar para la hoja A4 oficial
        const clone = targetElem.cloneNode(true) as HTMLElement;

        // Remover botones y elementos de UI interactivos o marcados como ignorar
        const toRemove = clone.querySelectorAll(
          "button, [data-pdf-ignore='true'], .pdf-ignore, [role='tablist']"
        );
        toRemove.forEach((el) => el.remove());

        // Asegurar que elementos con texto blanco o fondos oscuros hereden contraste limpio
        clone.querySelectorAll("*").forEach((el) => {
          const htmlEl = el as HTMLElement;
          // Si tiene clases oscuras fijas, permitimos que se estilice limpiamente en la hoja A4
          if (htmlEl.classList) {
            htmlEl.classList.remove("shadow-2xl", "shadow-xl");
          }
        });

        setExtractedHtml(clone.innerHTML);
      } else {
        setExtractedHtml("");
      }

      setPreviewOpen(true);
    } finally {
      setLoading(false);
    }
  };

  const baseIgnoreAttr = { "data-pdf-ignore": "true" };

  const renderButtonContent = () => {
    if (variant === "icon") {
      return (
        <button
          {...baseIgnoreAttr}
          type="button"
          onClick={handleOpenReport}
          disabled={loading}
          title={label || "Descargar Reporte en PDF"}
          className={`p-1.5 rounded-xl transition-all cursor-pointer flex items-center justify-center shrink-0
            bg-emerald-500/10 hover:bg-emerald-500/20 active:scale-95 text-[#2d7a4f] dark:text-[#52b788]
            border border-emerald-500/20 hover:border-emerald-500/40 shadow-xs disabled:opacity-60 disabled:cursor-not-allowed ${className}`}
        >
          {loading ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin text-[#2d7a4f] dark:text-[#52b788]" />
          ) : (
            <FileDown className="w-3.5 h-3.5" />
          )}
        </button>
      );
    }

    if (variant === "badge") {
      return (
        <button
          {...baseIgnoreAttr}
          type="button"
          onClick={handleOpenReport}
          disabled={loading}
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wide transition-all cursor-pointer
            bg-emerald-500/15 hover:bg-emerald-500/25 active:scale-95 text-[#2d7a4f] dark:text-[#8fcc9e]
            border border-emerald-500/30 shadow-2xs disabled:opacity-60 disabled:cursor-not-allowed ${className}`}
        >
          {loading ? (
            <Loader2 className="w-3 h-3 animate-spin" />
          ) : (
            <FileDown className="w-3 h-3" />
          )}
          <span>{loading ? "Preparando..." : label}</span>
        </button>
      );
    }

    if (variant === "subtle") {
      return (
        <button
          {...baseIgnoreAttr}
          type="button"
          onClick={handleOpenReport}
          disabled={loading}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-semibold transition-all cursor-pointer
            bg-black/5 hover:bg-black/10 dark:bg-white/5 dark:hover:bg-white/10 active:scale-95
            text-[#0f2e1f] dark:text-[#d8f3dc] border border-black/10 dark:border-white/10 shadow-2xs disabled:opacity-60 ${className}`}
        >
          {loading ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <FileDown className="w-3.5 h-3.5 text-[#2d7a4f] dark:text-[#52b788]" />
          )}
          <span>{loading ? "Preparando..." : label}</span>
        </button>
      );
    }

    // Variante "button" predeterminada (píldora institucional BioCampus)
    const isSm = size === "sm";

    return (
      <button
        {...baseIgnoreAttr}
        type="button"
        onClick={handleOpenReport}
        disabled={loading}
        className={`inline-flex items-center gap-1.5 rounded-xl font-bold tracking-wide transition-all cursor-pointer shadow-xs active:scale-95
          bg-gradient-to-r from-[#2d7a4f] to-[#52b788] hover:from-[#24623f] hover:to-[#439e72]
          text-white disabled:opacity-60 disabled:cursor-not-allowed
          ${isSm ? "px-2.5 py-1 text-[11px]" : "px-3.5 py-1.5 text-xs"}
          ${className}`}
      >
        {loading ? (
          <Loader2 className={`${isSm ? "w-3 h-3" : "w-3.5 h-3.5"} animate-spin`} />
        ) : (
          <FileDown className={`${isSm ? "w-3 h-3" : "w-3.5 h-3.5"}`} />
        )}
        <span>{loading ? "Preparando..." : label}</span>
      </button>
    );
  };

  return (
    <>
      {renderButtonContent()}

      {/* Modal de Vista Previa A4 Oficial */}
      <ReportPreviewModal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        title={title}
        subtitle={subtitle}
        fileName={fileName}
        metadata={metadata}
        contentHtml={extractedHtml}
      />
    </>
  );
}
