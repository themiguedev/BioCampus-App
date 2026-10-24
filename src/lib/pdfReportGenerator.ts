import html2canvas from "html2canvas-pro";
import jsPDF from "jspdf";
import { Capacitor } from "@capacitor/core";
import { Filesystem, Directory } from "@capacitor/filesystem";
import { Share } from "@capacitor/share";
import { LocalNotifications } from "@capacitor/local-notifications";
import { toast } from "sonner";

export interface PdfMetadataItem {
  label: string;
  value: string;
}

export interface GeneratePdfOptions {
  /**
   * Elemento DOM o contenedor que se desea capturar en el reporte.
   */
  element?: HTMLElement | null;
  /**
   * ID del elemento DOM si no se pasa la referencia directa.
   */
  elementId?: string;
  /**
   * Título principal del reporte.
   */
  title: string;
  /**
   * Subtítulo o descripción breve del módulo.
   */
  subtitle?: string;
  /**
   * Nombre de archivo sugerido (sin extensión .pdf requerida).
   */
  fileName?: string;
  /**
   * Nombre de la institución académica.
   */
  institutionName?: string;
  /**
   * Metadatos opcionales para desplegar en el encabezado (ej. Usuario, Nivel, Fecha, Métrica).
   */
  metadata?: PdfMetadataItem[];
  /**
   * Orientación del documento: vertical ("portrait") u horizontal ("landscape").
   */
  orientation?: "portrait" | "landscape";
}

/**
 * Generador universal y optimizado de reportes en PDF para cualquier gráfico o módulo de BioCampus.
 * Utiliza html2canvas para captura de alta resolución (2x DPI) y jsPDF para renderizado A4
 * con encabezado y pie institucional URBE / UI GreenMetric.
 *
 * Compatible de forma nativa con Capacitor en Android (Filesystem + Share + Notificaciones)
 * y con navegadores Web estándar (descarga directa).
 */
export async function exportModuleToPdf(options: GeneratePdfOptions): Promise<boolean> {
  const {
    element: propElement,
    elementId,
    title,
    subtitle = "Monitoreo y Trazabilidad Ambiental · BioCampus",
    fileName,
    institutionName = "UNIVERSIDAD PRIVADA DR. RAFAEL BELLOSO CHACÍN",
    metadata = [],
    orientation = "portrait",
  } = options;

  const targetElement = propElement || (elementId ? document.getElementById(elementId) : null);

  if (!targetElement) {
    console.error("exportModuleToPdf: No se encontró el elemento a capturar.");
    toast.error("No se pudo localizar el gráfico o módulo para generar el reporte");
    return false;
  }

  const toastId = toast.loading("Generando reporte en PDF...", {
    description: `Compilando módulo: "${title}"`,
  });

  try {
    // 1. Detectar tema oscuro/claro para preservar el contraste del módulo
    const isDarkMode =
      typeof document !== "undefined" &&
      (document.documentElement.classList.contains("dark") ||
        document.body.classList.contains("dark"));
    const canvasBgColor = isDarkMode ? "#0f2e1f" : "#ffffff";

    // 2. Capturar el elemento visual usando html2canvas-pro optimizado (soporta colores oklch de Tailwind v4)
    const canvas = await html2canvas(targetElement, {
      scale: 2, // 2x para nitidez equivalente a impresión de 300 DPI
      useCORS: true,
      allowTaint: true,
      logging: false,
      backgroundColor: canvasBgColor,
      scrollX: 0,
      scrollY: 0,
      ignoreElements: (el) => {
        // Ignora botones de descarga o elementos marcados expresamente
        return (
          el.getAttribute("data-pdf-ignore") === "true" ||
          el.classList.contains("pdf-ignore")
        );
      },
    });

    // 3. Configurar el documento jsPDF en tamaño A4
    const isLandscape = orientation === "landscape";
    const pageWidth = isLandscape ? 297 : 210;
    const pageHeight = isLandscape ? 210 : 297;
    const marginX = 14;
    const contentWidth = pageWidth - marginX * 2; // 182mm en vertical

    const doc = new jsPDF({
      orientation: isLandscape ? "landscape" : "portrait",
      unit: "mm",
      format: "a4",
      compress: true,
    });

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
    const reportCode = `BC-${today.getFullYear()}${String(today.getMonth() + 1).padStart(2, "0")}${String(today.getDate()).padStart(2, "0")}-${Math.floor(1000 + Math.random() * 9000)}`;

    // =========================================================
    // ENCABEZADO INSTITUCIONAL BIOCAMPUS / URBE GREENMETRIC
    // =========================================================
    const headerHeight = 25;
    doc.setFillColor(15, 46, 31); // #0f2e1f - Verde URBE institucional
    doc.rect(0, 0, pageWidth, headerHeight, "F");

    // Acento verde esmeralda
    doc.setFillColor(82, 183, 136); // #52b788
    doc.rect(0, headerHeight, pageWidth, 2.5, "F");

    // Título institucional superior
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(255, 255, 255);
    doc.text(institutionName.toUpperCase(), marginX, 10.5);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(216, 243, 220); // #d8f3dc
    doc.text("BioCampus · Sistema de Gestión Ambiental y Monitoreo UI GreenMetric", marginX, 16.5);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    doc.setTextColor(255, 255, 255);
    doc.text(`CÓDIGO: ${reportCode}`, pageWidth - marginX, 16.5, { align: "right" });

    // =========================================================
    // TÍTULO DEL REPORTE Y FECHA
    // =========================================================
    let currentY = 34;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.setTextColor(15, 46, 31);
    doc.text(title.toUpperCase(), marginX, currentY);

    currentY += 4.5;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(90, 122, 104);
    doc.text(`${subtitle} · Generado el ${dateFormatted} a las ${timeFormatted}`, marginX, currentY);

    // =========================================================
    // BLOQUE DE METADATOS (SI APLICAN)
    // =========================================================
    if (metadata.length > 0) {
      currentY += 4;
      const metaBoxHeight = 10;
      doc.setFillColor(245, 249, 246);
      doc.setDrawColor(210, 230, 218);
      doc.roundedRect(marginX, currentY, contentWidth, metaBoxHeight, 2, 2, "FD");

      const colWidth = contentWidth / metadata.length;
      metadata.forEach((item, idx) => {
        const itemX = marginX + idx * colWidth + 4;
        doc.setFont("helvetica", "bold");
        doc.setFontSize(7);
        doc.setTextColor(45, 122, 79);
        doc.text(item.label.toUpperCase(), itemX, currentY + 4);

        doc.setFont("helvetica", "normal");
        doc.setFontSize(7.5);
        doc.setTextColor(30, 41, 59);
        doc.text(item.value, itemX, currentY + 8);
      });

      currentY += metaBoxHeight + 4;
    } else {
      currentY += 4;
    }

    // =========================================================
    // INSERCIÓN DE LA IMAGEN DEL GRÁFICO O MÓDULO CAPTURADO
    // =========================================================
    const imgData = canvas.toDataURL("image/png");
    const imgWidth = contentWidth;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;

    const availablePageHeight = pageHeight - currentY - 14; // Dejando 14mm para el pie de página

    if (imgHeight <= availablePageHeight) {
      // El contenido cabe perfectamente en la página actual
      doc.addImage(imgData, "PNG", marginX, currentY, imgWidth, imgHeight);
      drawInstitutionalFooter(doc, 1, 1, reportCode, pageWidth, pageHeight, marginX);
    } else {
      // Si el módulo es muy extenso (por ejemplo un dashboard completo),
      // se ajusta de forma proporcional para que entre en una sola página compacta
      const scaledHeight = Math.min(imgHeight, availablePageHeight);
      const scaledWidth = (canvas.width * scaledHeight) / canvas.height;
      const centeredX = marginX + (contentWidth - scaledWidth) / 2;

      doc.addImage(imgData, "PNG", centeredX, currentY, scaledWidth, scaledHeight);
      drawInstitutionalFooter(doc, 1, 1, reportCode, pageWidth, pageHeight, marginX);
    }

    // =========================================================
    // DESCARGA Y GUARDADO MULTIPLATAFORMA
    // =========================================================
    const safeBaseName = (fileName || title)
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "_")
      .replace(/_+/g, "_")
      .replace(/^_|_$/g, "");
    const dateStamp = today.toISOString().slice(0, 10);
    const finalFileName = `BioCampus_${safeBaseName}_${dateStamp}.pdf`;

    if (Capacitor.isNativePlatform()) {
      // Entorno Móvil (Android / iOS con Capacitor)
      const dataUri = doc.output("datauristring");
      const base64Data = dataUri.includes(",") ? dataUri.split(",")[1] : dataUri;

      let fileUri: string | null = null;

      // 1. Intentar escribir primero en Directory.Cache (100% compatible con FileProvider y sin permisos especiales)
      try {
        const cacheResult = await Filesystem.writeFile({
          path: finalFileName,
          data: base64Data,
          directory: Directory.Cache,
          recursive: true,
        });
        fileUri = cacheResult.uri;
      } catch (cacheErr) {
        console.warn("Fallo guardando en Cache, probando Documents:", cacheErr);
        try {
          const docResult = await Filesystem.writeFile({
            path: finalFileName,
            data: base64Data,
            directory: Directory.Documents,
            recursive: true,
          });
          fileUri = docResult.uri;
        } catch (docErr) {
          console.warn("Fallo guardando en Documents, probando Data:", docErr);
          try {
            const dataResult = await Filesystem.writeFile({
              path: finalFileName,
              data: base64Data,
              directory: Directory.Data,
              recursive: true,
            });
            fileUri = dataResult.uri;
          } catch (dataErr) {
            console.error("No se pudo escribir en el almacenamiento nativo:", dataErr);
          }
        }
      }

      // Notificación local (opcional)
      try {
        await LocalNotifications.schedule({
          notifications: [
            {
              id: Math.floor(Math.random() * 10000) + 1000,
              title: "📄 Reporte PDF Generado",
              body: `${finalFileName} está listo para consultar o compartir.`,
              schedule: { at: new Date(Date.now() + 150) },
            },
          ],
        });
      } catch (notifErr) {
        console.warn("Notificación local omitida:", notifErr);
      }

      toast.dismiss(toastId);
      toast.success("Reporte generado con éxito", {
        description: `Archivo: ${finalFileName}`,
      });

      // Compartir o abrir con la hoja nativa de Android
      if (fileUri) {
        try {
          await Share.share({
            title: title,
            text: `Reporte de sostenibilidad BioCampus (${title})`,
            url: fileUri,
            dialogTitle: "Abrir o Guardar Reporte PDF",
          });
        } catch (shareErr) {
          console.log("Diálogo nativo de compartir finalizado o cancelado:", shareErr);
        }
      } else {
        // Fallback en navegador móvil si el almacenamiento nativo falló
        doc.save(finalFileName);
      }
    } else {
      // Entorno Web Estándar (Descarga directa en navegador)
      doc.save(finalFileName);
      toast.dismiss(toastId);
      toast.success("Reporte descargado exitosamente", {
        description: `Archivo: ${finalFileName}`,
      });
    }

    return true;
  } catch (error) {
    const errorDetails = error instanceof Error ? error.message : String(error);
    console.error("Error al exportar reporte a PDF:", errorDetails, error);
    toast.dismiss(toastId);
    toast.error("Ocurrió un error al generar el PDF", {
      description: errorDetails.includes("oklch")
        ? "Error de formato de color en los estilos."
        : "Por favor intenta nuevamente en unos momentos.",
    });
    return false;
  }
}

function drawInstitutionalFooter(
  doc: jsPDF,
  pageNum: number,
  totalPages: number,
  reportCode: string,
  pageWidth: number,
  pageHeight: number,
  marginX: number
) {
  doc.setDrawColor(210, 230, 218);
  doc.line(marginX, pageHeight - 11, pageWidth - marginX, pageHeight - 11);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(6.8);
  doc.setTextColor(110, 130, 120);
  doc.text(
    "BioCampus · Universidad Dr. Rafael Belloso Chacín · Campus Sustentable UI GreenMetric",
    marginX,
    pageHeight - 6.5
  );

  doc.text(
    `Pág. ${pageNum}/${totalPages} · Certificación Digital ${reportCode}`,
    pageWidth - marginX,
    pageHeight - 6.5,
    { align: "right" }
  );
}
