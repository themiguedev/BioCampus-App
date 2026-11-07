import { useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  X,
  Printer,
  FileDown,
  Loader2,
  ZoomIn,
  ZoomOut,
  Maximize2,
  ShieldCheck,
  CheckCircle,
} from "lucide-react";
import { ReportDocumentSheet } from "./ReportDocumentSheet";
import { PdfMetadataItem } from "../../../lib/pdfReportGenerator";
import html2canvas from "html2canvas-pro";
import jsPDF from "jspdf";
import { Capacitor } from "@capacitor/core";
import { Filesystem, Directory } from "@capacitor/filesystem";
import { Share } from "@capacitor/share";
import { LocalNotifications } from "@capacitor/local-notifications";
import { toast } from "sonner";
import { triggerHapticSuccess, triggerHapticSelection } from "../../../lib/haptics";

export interface ReportPreviewModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  institutionName?: string;
  fileName?: string;
  metadata?: PdfMetadataItem[];
  contentHtml?: string;
  children?: React.ReactNode;
}

export function ReportPreviewModal({
  open,
  onClose,
  title,
  subtitle,
  institutionName = "UNIVERSIDAD PRIVADA DR. RAFAEL BELLOSO CHACÍN",
  fileName,
  metadata = [],
  contentHtml,
  children,
}: ReportPreviewModalProps) {
  const [zoom, setZoom] = useState<number>(0.85); // 85% para visualización cómoda en pantallas
  const [isDownloading, setIsDownloading] = useState(false);
  const sheetRef = useRef<HTMLDivElement>(null);

  // Generar código de reporte y fecha consistente para la sesión de visualización
  const [reportState] = useState(() => {
    const today = new Date();
    const dateFormatted = today.toLocaleDateString("es-VE", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
    const timeFormatted = today.toLocaleTimeString("es-VE", {
      hour: "2-digit",
      minute: "2-digit",
    });
    const reportCode = `BC-URBE-${today.getFullYear()}${String(today.getMonth() + 1).padStart(2, "0")}${String(today.getDate()).padStart(2, "0")}-${Math.floor(1000 + Math.random() * 9000)}`;
    return { dateFormatted, timeFormatted, reportCode, today };
  });

  if (!open) return null;

  // Lógica de Descarga Oficial en PDF desde la Hoja A4
  const handleDownloadPdf = async () => {
    if (!sheetRef.current || isDownloading) return;
    triggerHapticSuccess();
    setIsDownloading(true);

    const toastId = toast.loading("Compilando documento oficial en PDF...", {
      description: "Generando hoja A4 con sello y membrete institucional URBE.",
    });

    try {
      const element = sheetRef.current;

      // Capturar la hoja física A4 en alta resolución (2x DPI)
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        logging: false,
        backgroundColor: "#ffffff",
        scrollX: 0,
        scrollY: 0,
      });

      // Crear documento jsPDF tamaño A4 vertical exacto (210mm x 297mm)
      const doc = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
        compress: true,
      });

      const imgData = canvas.toDataURL("image/jpeg", 0.95);
      // Inserta cubriendo la hoja completa A4 (0, 0, 210, 297)
      doc.addImage(imgData, "JPEG", 0, 0, 210, 297, undefined, "FAST");

      const safeBaseName = (fileName || title)
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "_")
        .replace(/_+/g, "_")
        .replace(/^_|_$/g, "");
      const dateStamp = reportState.today.toISOString().slice(0, 10);
      const finalFileName = `BioCampus_${safeBaseName}_${dateStamp}.pdf`;

      if (Capacitor.isNativePlatform()) {
        const dataUri = doc.output("datauristring");
        const base64Data = dataUri.includes(",") ? dataUri.split(",")[1] : dataUri;

        let fileUri: string | null = null;
        try {
          const cacheResult = await Filesystem.writeFile({
            path: finalFileName,
            data: base64Data,
            directory: Directory.Cache,
            recursive: true,
          });
          fileUri = cacheResult.uri;
        } catch {
          try {
            const docResult = await Filesystem.writeFile({
              path: finalFileName,
              data: base64Data,
              directory: Directory.Documents,
              recursive: true,
            });
            fileUri = docResult.uri;
          } catch (writeErr) {
            console.error("Error al escribir archivo nativo:", writeErr);
          }
        }

        try {
          await LocalNotifications.schedule({
            notifications: [
              {
                id: Math.floor(Math.random() * 10000) + 1000,
                title: "📄 Documento Oficial A4 Generado",
                body: `${finalFileName} está listo para consultar o compartir.`,
                schedule: { at: new Date(Date.now() + 150) },
              },
            ],
          });
        } catch {
          // Notificación opcional
        }

        toast.dismiss(toastId);
        toast.success("Documento generado con éxito", {
          description: `Archivo: ${finalFileName}`,
        });

        if (fileUri) {
          try {
            await Share.share({
              title: title,
              text: `Reporte Institucional BioCampus URBE (${title})`,
              url: fileUri,
              dialogTitle: "Abrir o Guardar Documento PDF",
            });
          } catch (shareErr) {
            console.log("Diálogo nativo de compartir finalizado:", shareErr);
          }
        }
      } else {
        // Navegador Web Estándar
        doc.save(finalFileName);
        toast.dismiss(toastId);
        toast.success("Documento descargado con éxito", {
          description: `Archivo: ${finalFileName}`,
        });
      }
    } catch (err) {
      console.error("Error al compilar documento:", err);
      toast.dismiss(toastId);
      toast.error("No se pudo generar el documento", {
        description: "Por favor intente nuevamente.",
      });
    } finally {
      setIsDownloading(false);
    }
  };

  // Impresión Directa Nativa (Lanza diálogo de impresión del navegador/SO)
  const handlePrint = () => {
    triggerHapticSelection();
    window.print();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex flex-col bg-slate-950/85 backdrop-blur-md">
        {/* ============================================================== */}
        {/* BARRA SUPERIOR DE ACCIONES (ESTILO VISOR PROFESIONAL)           */}
        {/* ============================================================== */}
        <header className="h-16 px-4 sm:px-6 bg-slate-900/90 border-b border-white/10 flex items-center justify-between gap-3 text-white shrink-0 z-10 shadow-lg">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-[#52b788] flex items-center justify-center shrink-0 border border-emerald-500/30">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-xs sm:text-sm text-slate-100 truncate flex items-center gap-2">
                <span>Vista Previa del Documento A4</span>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 shrink-0">
                  Formato Oficial URBE
                </span>
              </h3>
              <p className="text-[11px] text-slate-400 truncate">
                {title} · {reportState.reportCode}
              </p>
            </div>
          </div>

          {/* Controles y Botones */}
          <div className="flex items-center gap-2">
            {/* Controles de Zoom en Desktop */}
            <div className="hidden md:flex items-center bg-white/5 border border-white/10 rounded-xl p-0.5 mr-2">
              <button
                type="button"
                onClick={() => setZoom((prev) => Math.max(0.5, prev - 0.15))}
                className="p-1.5 hover:bg-white/10 rounded-lg text-slate-300 transition-colors"
                title="Reducir Zoom"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="text-[11px] font-mono px-2 text-slate-300">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoom((prev) => Math.min(1.2, prev + 0.15))}
                className="p-1.5 hover:bg-white/10 rounded-lg text-slate-300 transition-colors"
                title="Aumentar Zoom"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setZoom(0.85)}
                className="p-1.5 hover:bg-white/10 rounded-lg text-slate-300 transition-colors"
                title="Ajustar"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Botón Imprimir */}
            <button
              type="button"
              onClick={handlePrint}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-slate-200 text-xs font-semibold border border-white/10 transition-all cursor-pointer active:scale-95"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Imprimir</span>
            </button>

            {/* Botón Descargar PDF */}
            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={isDownloading}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#1f5a38] via-[#2d7a4f] to-[#52b788] hover:from-[#17462c] hover:to-[#2d7a4f] text-white text-xs font-bold shadow-md shadow-emerald-950/40 transition-all cursor-pointer active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isDownloading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Compilando...</span>
                </>
              ) : (
                <>
                  <FileDown className="w-3.5 h-3.5" />
                  <span>Descargar PDF</span>
                </>
              )}
            </button>

            {/* Botón Cerrar */}
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition-all cursor-pointer ml-1"
              title="Cerrar vista previa"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* ============================================================== */}
        {/* ÁREA DE VISUALIZACIÓN DE LA HOJA FÍSICA (TIPO ACROBAT/OFFICE)  */}
        {/* ============================================================== */}
        <div className="flex-1 overflow-auto p-4 sm:p-8 flex justify-center items-start">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            transition={{ duration: 0.2 }}
            style={{
              transform: `scale(${zoom})`,
              transformOrigin: "top center",
            }}
            className="transition-transform duration-150"
          >
            <ReportDocumentSheet
              ref={sheetRef}
              title={title}
              subtitle={subtitle}
              institutionName={institutionName}
              metadata={metadata}
              reportCode={reportState.reportCode}
              dateFormatted={reportState.dateFormatted}
              timeFormatted={reportState.timeFormatted}
              contentHtml={contentHtml}
            >
              {children}
            </ReportDocumentSheet>
          </motion.div>
        </div>

        {/* Barra inferior informativa */}
        <div className="h-9 px-4 bg-slate-900/90 border-t border-white/10 text-[11px] text-slate-400 flex items-center justify-between shrink-0">
          <span className="flex items-center gap-1.5">
            <CheckCircle className="w-3 h-3 text-emerald-400" />
            <span>Documento formateado según lineamientos de auditoría académica URBE</span>
          </span>
          <span className="font-mono text-slate-500">Hoja A4 · 210 × 297 mm</span>
        </div>
      </div>
    </AnimatePresence>
  );
}
