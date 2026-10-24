import jsPDF from "jspdf";
import { Capacitor } from "@capacitor/core";
import { Filesystem, Directory } from "@capacitor/filesystem";
import { Share } from "@capacitor/share";
import { LocalNotifications } from "@capacitor/local-notifications";

export interface RecyclingDayData {
  day: string;
  fullName: string;
  cantidad: number;
  xp: number;
  isToday?: boolean;
}

export interface MaterialTotalData {
  type: string;
  label: string;
  emoji: string;
  containerColor: string;
  count: number;
  xp: number;
  colorHex: string;
}

export interface RecyclingReportParams {
  userName?: string;
  userEmail?: string;
  level?: number;
  dailyData: RecyclingDayData[];
  materialTotals: MaterialTotalData[];
  totalCount: number;
  totalXp: number;
  streak?: number;
}

/**
 * Genera un reporte oficial en PDF con:
 * 1. Gráficas diarias (X = Día, Y = Cantidad de residuos y XP)
 * 2. Gráficas totales acumuladas (Distribución de cantidad y XP por material)
 * 3. Tabla de auditoría por material e impacto ecológico
 * 4. Certificación institucional BioCampus URBE (UI GreenMetric)
 */
export async function generateRecyclingPdfReport(params: RecyclingReportParams): Promise<void> {
  const {
    userName = "Estudiante BioCampus",
    userEmail = "usuario@urbe.edu.ve",
    level = 1,
    dailyData,
    materialTotals,
    totalCount,
    totalXp,
    streak = 1,
  } = params;

  // Formato A4 vertical: 210mm x 297mm
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
    compress: true,
  });

  const pageWidth = 210;
  const pageHeight = 297;
  const marginX = 14;
  const contentWidth = pageWidth - marginX * 2; // 182mm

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
  const reportCode = `URBE-GM-${today.getFullYear()}${(today.getMonth() + 1).toString().padStart(2, "0")}-${Math.floor(1000 + Math.random() * 9000)}`;

  // ==========================================
  // PÁGINA 1: ENCABEZADO, KPIS Y GRÁFICAS POR DÍA
  // ==========================================

  // Banner superior institucional
  doc.setFillColor(15, 46, 31); // #0f2e1f - Verde URBE profundo
  doc.rect(0, 0, pageWidth, 26, "F");

  // Acento dorado/verde
  doc.setFillColor(82, 183, 136); // #52b788
  doc.rect(0, 26, pageWidth, 2.5, "F");

  // Título institucional superior
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(255, 255, 255);
  doc.text("UNIVERSIDAD PRIVADA DR. RAFAEL BELLOSO CHACÍN", marginX, 11);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(216, 243, 220); // #d8f3dc
  doc.text("BioCampus URBE · Eje UI GreenMetric (Gestión de Residuos WS)", marginX, 17);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(255, 255, 255);
  doc.text(`CÓDIGO: ${reportCode}`, pageWidth - marginX, 17, { align: "right" });

  // Título del Documento
  let currentY = 36;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.setTextColor(15, 46, 31);
  doc.text("REPORTE OFICIAL DE GESTIÓN DE RECICLAJE", marginX, currentY);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(90, 122, 104);
  currentY += 5;
  doc.text(`Generado el ${dateFormatted} a las ${timeFormatted} · Monitoreo y Trazabilidad Ambiental`, marginX, currentY);

  // Tarjeta de Metadatos del Usuario
  currentY += 5;
  doc.setFillColor(245, 249, 246);
  doc.setDrawColor(210, 230, 218);
  doc.roundedRect(marginX, currentY, contentWidth, 20, 2.5, 2.5, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(45, 122, 79);
  doc.text("DATOS DEL PARTICIPANTE", marginX + 4, currentY + 5.5);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(30, 41, 59);
  doc.text(`Estudiante: `, marginX + 4, currentY + 11);
  doc.setFont("helvetica", "normal");
  doc.text(userName, marginX + 22, currentY + 11);

  doc.setFont("helvetica", "bold");
  doc.text(`Correo / ID: `, marginX + 4, currentY + 16);
  doc.setFont("helvetica", "normal");
  doc.text(userEmail, marginX + 22, currentY + 16);

  doc.setFont("helvetica", "bold");
  doc.text(`Nivel Ecológico: `, marginX + 95, currentY + 11);
  doc.setFont("helvetica", "normal");
  doc.text(`Nivel ${level}`, marginX + 120, currentY + 11);

  doc.setFont("helvetica", "bold");
  doc.text(`Racha Activa: `, marginX + 95, currentY + 16);
  doc.setFont("helvetica", "normal");
  doc.text(`${streak} días seguidos`, marginX + 120, currentY + 16);

  // Tarjetas Resumen KPIs (4 columnas)
  currentY += 24;
  const kpiWidth = (contentWidth - 9) / 4;
  const kpiData = [
    { label: "CANTIDAD TOTAL", val: `${totalCount} unid.`, sub: "Residuos clasificados", color: [45, 122, 79] },
    { label: "XP TOTAL", val: `+${totalXp} XP`, sub: "Puntos obtenidos", color: [37, 99, 235] },
    { label: "PROMEDIO DIARIO", val: `${(totalCount / 7).toFixed(1)} / día`, sub: "Tasa semanal", color: [217, 119, 6] },
    { label: "ESTADO AMBIENTAL", val: "Activo", sub: "Compromiso GreenMetric", color: [16, 185, 129] },
  ];

  kpiData.forEach((kpi, idx) => {
    const kpiX = marginX + idx * (kpiWidth + 3);
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(220, 235, 226);
    doc.roundedRect(kpiX, currentY, kpiWidth, 18, 2, 2, "FD");

    // Barra superior de color
    doc.setFillColor(kpi.color[0], kpi.color[1], kpi.color[2]);
    doc.rect(kpiX, currentY, kpiWidth, 1.5, "F");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(6.5);
    doc.setTextColor(100, 116, 139);
    doc.text(kpi.label, kpiX + 3, currentY + 5.5);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(10.5);
    doc.setTextColor(kpi.color[0], kpi.color[1], kpi.color[2]);
    doc.text(kpi.val, kpiX + 3, currentY + 11.5);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(6);
    doc.setTextColor(120, 135, 125);
    doc.text(kpi.sub, kpiX + 3, currentY + 15.5);
  });

  // ==========================================
  // SECCIÓN 1: GRÁFICAS POR DÍA Y CANTIDAD (2 GRÁFICAS)
  // ==========================================
  currentY += 23;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(15, 46, 31);
  doc.text("1. GRÁFICAS POR DÍA Y CANTIDAD (EVOLUCIÓN SEMANAL)", marginX, currentY);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(90, 122, 104);
  currentY += 4.5;
  doc.text("Ambas gráficas representan el eje horizontal X: Día de la semana, y el eje vertical Y: Cantidad.", marginX, currentY);

  // GRÁFICA 1: Cantidad Reciclada por Día
  currentY += 4;
  const chartHeight = 72;
  const chartWidth = contentWidth;

  drawDailyBarChart({
    doc,
    x: marginX,
    y: currentY,
    width: chartWidth,
    height: chartHeight,
    title: "GRÁFICA 1: CANTIDAD DE RESIDUOS RECICLADOS POR DÍA",
    yAxisLabel: "Cantidad (unidades)",
    data: dailyData.map((d) => ({ label: d.day, val: d.cantidad, fullName: d.fullName, isToday: d.isToday })),
    barColor: [45, 122, 79],
    accentColor: [82, 183, 136],
    metricSuffix: " unid.",
  });

  // GRÁFICA 2: Cantidad de XP por Día
  currentY += chartHeight + 7;

  drawDailyBarChart({
    doc,
    x: marginX,
    y: currentY,
    width: chartWidth,
    height: chartHeight,
    title: "GRÁFICA 2: CANTIDAD DE PUNTOS XP OBTENIDOS POR DÍA",
    yAxisLabel: "Cantidad (XP)",
    data: dailyData.map((d) => ({ label: d.day, val: d.xp, fullName: d.fullName, isToday: d.isToday })),
    barColor: [37, 99, 235],
    accentColor: [96, 165, 250],
    metricSuffix: " XP",
  });

  // Pie de página 1
  drawFooter(doc, 1, 2, reportCode);

  // ==========================================
  // PÁGINA 2: GRÁFICAS TOTALES Y TABLA DE AUDITORÍA
  // ==========================================
  doc.addPage();

  // Header simplificado página 2
  doc.setFillColor(15, 46, 31);
  doc.rect(0, 0, pageWidth, 16, "F");
  doc.setFillColor(82, 183, 136);
  doc.rect(0, 16, pageWidth, 1.5, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.setTextColor(255, 255, 255);
  doc.text("BioCampus URBE · Reporte de Reciclaje", marginX, 10.5);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(216, 243, 220);
  doc.text(`Análisis de Totales y Desglose por Categoría · ${dateFormatted}`, pageWidth - marginX, 10.5, { align: "right" });

  let p2Y = 25;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(15, 46, 31);
  doc.text("2. GRÁFICAS TOTALES POR CATEGORÍA DE RESIDUO", marginX, p2Y);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(90, 122, 104);
  p2Y += 4.5;
  doc.text("Distribución consolidada de todos los materiales depositados en los contenedores del campus.", marginX, p2Y);

  p2Y += 4;
  const halfChartWidth = (contentWidth - 6) / 2;
  const totalChartHeight = 62;

  // Gráfica Total 1: Cantidad Total por Material (Barras horizontales comparativas)
  drawTotalHorizontalChart({
    doc,
    x: marginX,
    y: p2Y,
    width: halfChartWidth,
    height: totalChartHeight,
    title: "TOTAL CANTIDAD POR MATERIAL",
    yAxisLabel: "Residuos",
    materials: materialTotals.map((m) => ({
      label: m.label,
      val: m.count,
      color: hexToRgb(m.colorHex),
      suffix: " unid.",
    })),
    totalBase: totalCount || 1,
  });

  // Gráfica Total 2: XP Total por Material
  drawTotalHorizontalChart({
    doc,
    x: marginX + halfChartWidth + 6,
    y: p2Y,
    width: halfChartWidth,
    height: totalChartHeight,
    title: "TOTAL PUNTOS XP POR MATERIAL",
    yAxisLabel: "Puntos XP",
    materials: materialTotals.map((m) => ({
      label: m.label,
      val: m.xp,
      color: hexToRgb(m.colorHex),
      suffix: " XP",
    })),
    totalBase: totalXp || 1,
  });

  // SECCIÓN 3: TABLA DE TOTALES Y AUDITORÍA
  p2Y += totalChartHeight + 9;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(15, 46, 31);
  doc.text("3. TABLA CONSOLIDADA DE TOTALES Y EQUIVALENCIA ECOLÓGICA", marginX, p2Y);

  p2Y += 5;

  // Encabezado de la tabla
  const colWidths = [38, 38, 26, 28, 22, 30];
  const tableHeaders = [
    "Material",
    "Contenedor / Ubicación",
    "Cantidad Total",
    "XP Generado",
    "% Aporte",
    "Impacto Ecológico",
  ];

  doc.setFillColor(30, 80, 50);
  doc.rect(marginX, p2Y, contentWidth, 7, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(255, 255, 255);

  let currentTableX = marginX;
  tableHeaders.forEach((th, i) => {
    doc.text(th, currentTableX + 2, p2Y + 4.8);
    currentTableX += colWidths[i];
  });

  p2Y += 7;

  // Filas de la tabla
  const impacts: Record<string, string> = {
    plastic: "Botellas PET evitadas",
    paper: "Hojas/árboles salvados",
    glass: "Envases reutilizables",
    organic: "Compost universitario",
  };

  materialTotals.forEach((mat, idx) => {
    const isEven = idx % 2 === 0;
    doc.setFillColor(isEven ? 255 : 247, isEven ? 255 : 250, isEven ? 255 : 248);
    doc.setDrawColor(230, 240, 235);
    doc.rect(marginX, p2Y, contentWidth, 9, "FD");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    doc.setTextColor(20, 30, 25);

    let cellX = marginX;
    // Material
    doc.text(`${mat.label}`, cellX + 2, p2Y + 5.8);
    cellX += colWidths[0];

    // Contenedor
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);
    doc.setTextColor(70, 85, 75);
    doc.text(mat.containerColor, cellX + 2, p2Y + 5.8);
    cellX += colWidths[1];

    // Cantidad Total
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(15, 46, 31);
    doc.text(`${mat.count} unid.`, cellX + 2, p2Y + 5.8);
    cellX += colWidths[2];

    // XP
    doc.setTextColor(37, 99, 235);
    doc.text(`+${mat.xp} XP`, cellX + 2, p2Y + 5.8);
    cellX += colWidths[3];

    // %
    const pct = totalCount > 0 ? ((mat.count / totalCount) * 100).toFixed(1) : "0.0";
    doc.setTextColor(217, 119, 6);
    doc.text(`${pct}%`, cellX + 2, p2Y + 5.8);
    cellX += colWidths[4];

    // Impacto
    doc.setFont("helvetica", "normal");
    doc.setTextColor(45, 122, 79);
    doc.text(impacts[mat.type] || "Gestión de residuos", cellX + 2, p2Y + 5.8);

    p2Y += 9;
  });

  // Fila Total Resumen
  doc.setFillColor(235, 247, 240);
  doc.setDrawColor(180, 220, 195);
  doc.rect(marginX, p2Y, contentWidth, 8, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(15, 46, 31);
  doc.text("TOTAL CONSOLIDADO", marginX + 2, p2Y + 5.5);

  let sumX = marginX + colWidths[0] + colWidths[1];
  doc.text(`${totalCount} unidades`, sumX + 2, p2Y + 5.5);
  sumX += colWidths[2];
  doc.setTextColor(37, 99, 235);
  doc.text(`+${totalXp} XP`, sumX + 2, p2Y + 5.5);
  sumX += colWidths[3];
  doc.setTextColor(217, 119, 6);
  doc.text("100%", sumX + 2, p2Y + 5.5);
  sumX += colWidths[4];
  doc.setTextColor(45, 122, 79);
  doc.text("Campus Sustentable", sumX + 2, p2Y + 5.5);

  p2Y += 13;

  // SECCIÓN 4: CERTIFICACIÓN Y SELLO OFICIAL GREENMETRIC
  doc.setFillColor(248, 252, 249);
  doc.setDrawColor(160, 210, 180);
  doc.roundedRect(marginX, p2Y, contentWidth, 38, 3, 3, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(15, 46, 31);
  doc.text("CERTIFICACIÓN INSTITUCIONAL DE COMPROMISO ECOLÓGICO", marginX + 5, p2Y + 6.5);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(60, 85, 70);
  const certText =
    "Este documento certifica la participación activa del estudiante en la segregación y reciclaje de residuos " +
    "dentro de las instalaciones de la Universidad Privada Dr. Rafael Belloso Chacín (URBE). Las acciones registradas " +
    "contribuyen directamente a la puntuación del campus en el ranking internacional UI GreenMetric (Criterio Waste WS), " +
    "fomentando la economía circular y la preservación ambiental.";
  
  const splitCert = doc.splitTextToSize(certText, contentWidth - 10);
  doc.text(splitCert, marginX + 5, p2Y + 12);

  // Sellos y firmas
  const stampY = p2Y + 23;
  doc.setDrawColor(45, 122, 79);
  doc.line(marginX + 10, stampY + 8, marginX + 65, stampY + 8);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  doc.setTextColor(45, 122, 79);
  doc.text("BioCampus URBE · Comité Ambiental", marginX + 13, stampY + 11);

  doc.setDrawColor(45, 122, 79);
  doc.line(marginX + contentWidth - 70, stampY + 8, marginX + contentWidth - 15, stampY + 8);
  doc.text("Validación Digital UI GreenMetric", marginX + contentWidth - 68, stampY + 11);

  // Pie de página 2
  drawFooter(doc, 2, 2, reportCode);

  // Descarga y almacenamiento del documento
  const fileName = `Reporte_Reciclaje_BioCampus_${today.toISOString().slice(0, 10)}.pdf`;

  // 1. Si se ejecuta en el teléfono móvil (Android / Capacitor nativo)
  if (Capacitor.isNativePlatform()) {
    try {
      // Extraer datos base64 puros del documento generado
      const dataUri = doc.output("datauristring");
      const base64Data = dataUri.includes(",") ? dataUri.split(",")[1] : dataUri;

      // Guardar el archivo en el dispositivo móvil con fallback seguro de directorios
      let fileUri: string | null = null;
      try {
        const cacheResult = await Filesystem.writeFile({
          path: fileName,
          data: base64Data,
          directory: Directory.Cache,
          recursive: true,
        });
        fileUri = cacheResult.uri;
      } catch (cacheErr) {
        console.warn("Fallo guardando en Cache, probando Documents:", cacheErr);
        try {
          const docResult = await Filesystem.writeFile({
            path: fileName,
            data: base64Data,
            directory: Directory.Documents,
            recursive: true,
          });
          fileUri = docResult.uri;
        } catch (docErr) {
          console.warn("Fallo guardando en Documents, probando Data:", docErr);
          const dataResult = await Filesystem.writeFile({
            path: fileName,
            data: base64Data,
            directory: Directory.Data,
            recursive: true,
          });
          fileUri = dataResult.uri;
        }
      }

      console.log("PDF guardado con éxito en el teléfono:", fileUri);

      // Notificación nativa en la barra superior de Android
      try {
        await LocalNotifications.schedule({
          notifications: [
            {
              id: Math.floor(Math.random() * 10000) + 5000,
              title: "📄 Reporte de Reciclaje Descargado",
              body: `${fileName} se ha guardado y está listo para abrir.`,
              schedule: { at: new Date(Date.now() + 200) },
            },
          ],
        });
      } catch (notifErr) {
        console.log("Notificación local omitida:", notifErr);
      }

      // Desplegar diálogo del sistema Android para abrir con lector PDF o guardar en Descargas/Drive
      if (fileUri) {
        try {
          await Share.share({
            title: "Reporte de Reciclaje BioCampus URBE",
            text: `Reporte oficial de reciclaje UI GreenMetric (${fileName})`,
            url: fileUri,
            dialogTitle: "Descargar o Abrir Reporte PDF",
          });
        } catch (shareErr) {
          console.log("Diálogo nativo de compartir finalizado o cancelado:", shareErr);
        }
      }

      return;
    } catch (nativeErr) {
      console.warn("Fallo en guardado nativo, ejecutando fallback de navegador:", nativeErr);
    }
  }

  // 2. Fallback para navegador web (Desktop o navegador móvil)
  doc.save(fileName);

  try {
    const pdfBlob = doc.output("blob");
    const blobUrl = URL.createObjectURL(pdfBlob);
    const link = document.createElement("a");
    link.href = blobUrl;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    setTimeout(() => {
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
    }, 1500);
  } catch (blobErr) {
    console.warn("Fallback de enlace blob completado.");
  }
}

// -------------------------------------------------------------
// DIBUJADO VECTORIAL DE GRÁFICA DIARIA (X: Día, Y: Cantidad)
// -------------------------------------------------------------
function drawDailyBarChart(params: {
  doc: jsPDF;
  x: number;
  y: number;
  width: number;
  height: number;
  title: string;
  yAxisLabel: string;
  data: { label: string; val: number; fullName: string; isToday?: boolean }[];
  barColor: [number, number, number];
  accentColor: [number, number, number];
  metricSuffix: string;
}) {
  const { doc, x, y, width, height, title, yAxisLabel, data, barColor, accentColor, metricSuffix } = params;

  // Fondo del recuadro
  doc.setFillColor(252, 255, 253);
  doc.setDrawColor(215, 235, 222);
  doc.roundedRect(x, y, width, height, 3, 3, "FD");

  // Título de la gráfica
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(barColor[0], barColor[1], barColor[2]);
  doc.text(title, x + 4, y + 6);

  // Subtítulo con ejes explícitos
  doc.setFont("helvetica", "normal");
  doc.setFontSize(6.5);
  doc.setTextColor(100, 120, 110);
  doc.text(`Eje X: Días de la semana · Eje Y: ${yAxisLabel}`, x + 4, y + 10);

  // Área útil de dibujo de la gráfica
  const chartAreaX = x + 16;
  const chartAreaY = y + 14;
  const chartAreaW = width - 22;
  const chartAreaH = height - 25;

  const maxVal = Math.max(...data.map((d) => d.val), 1);
  const gridLines = 4;

  // Grilla horizontal y etiquetas del eje Y (Cantidad)
  for (let i = 0; i <= gridLines; i++) {
    const gridY = chartAreaY + (chartAreaH / gridLines) * i;
    const gridVal = Math.round(maxVal - (maxVal / gridLines) * i);

    doc.setDrawColor(230, 240, 235);
    doc.line(chartAreaX, gridY, chartAreaX + chartAreaW, gridY);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(6);
    doc.setTextColor(120, 140, 130);
    doc.text(String(gridVal), chartAreaX - 2, gridY + 1, { align: "right" });
  }

  // Eje X (Línea base horizontal)
  const baseY = chartAreaY + chartAreaH;
  doc.setDrawColor(45, 122, 79);
  doc.setLineWidth(0.3);
  doc.line(chartAreaX, baseY, chartAreaX + chartAreaW, baseY);

  // Eje Y (Línea vertical)
  doc.line(chartAreaX, chartAreaY, chartAreaX, baseY);

  // Barras para cada día
  const numBars = data.length;
  const slotWidth = chartAreaW / numBars;
  const barWidth = Math.min(13, slotWidth * 0.58);

  data.forEach((item, i) => {
    const barX = chartAreaX + i * slotWidth + (slotWidth - barWidth) / 2;
    const normalizedHeight = maxVal > 0 ? (item.val / maxVal) * (chartAreaH - 3) : 0;
    const barY = baseY - normalizedHeight;

    if (item.val > 0) {
      if (item.isToday) {
        doc.setFillColor(accentColor[0], accentColor[1], accentColor[2]);
      } else {
        doc.setFillColor(barColor[0], barColor[1], barColor[2]);
      }
      doc.roundedRect(barX, barY, barWidth, normalizedHeight, 1.2, 1.2, "F");

      // Valor encima de la barra
      doc.setFont("helvetica", "bold");
      doc.setFontSize(6.5);
      doc.setTextColor(barColor[0], barColor[1], barColor[2]);
      doc.text(`${item.val}`, barX + barWidth / 2, Math.max(chartAreaY + 3, barY - 1.5), {
        align: "center",
      });
    } else {
      // Línea indicadora de 0
      doc.setFillColor(200, 215, 205);
      doc.rect(barX, baseY - 0.8, barWidth, 0.8, "F");
    }

    // Etiqueta del Eje X (Día)
    doc.setFont("helvetica", item.isToday ? "bold" : "normal");
    doc.setFontSize(7);
    doc.setTextColor(item.isToday ? barColor[0] : 70, item.isToday ? barColor[1] : 85, item.isToday ? barColor[2] : 75);
    doc.text(item.label, barX + barWidth / 2, baseY + 4.5, { align: "center" });

    if (item.isToday) {
      doc.setFontSize(5);
      doc.setTextColor(accentColor[0], accentColor[1], accentColor[2]);
      doc.text("HOY", barX + barWidth / 2, baseY + 7.5, { align: "center" });
    }
  });

  // Leyenda de eje X e Y
  doc.setFont("helvetica", "bold");
  doc.setFontSize(6);
  doc.setTextColor(80, 100, 90);
  doc.text("EJE X (DÍA)", chartAreaX + chartAreaW / 2, height + y - 1.5, { align: "center" });
}

// -------------------------------------------------------------
// DIBUJADO DE GRÁFICAS TOTALES (Barras horizontales comparativas)
// -------------------------------------------------------------
function drawTotalHorizontalChart(params: {
  doc: jsPDF;
  x: number;
  y: number;
  width: number;
  height: number;
  title: string;
  yAxisLabel: string;
  materials: { label: string; val: number; color: [number, number, number]; suffix: string }[];
  totalBase: number;
}) {
  const { doc, x, y, width, height, title, materials, totalBase } = params;

  doc.setFillColor(252, 255, 253);
  doc.setDrawColor(215, 235, 222);
  doc.roundedRect(x, y, width, height, 3, 3, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(15, 46, 31);
  doc.text(title, x + 4, y + 6);

  const startY = y + 13;
  const barHeight = 6.5;
  const gap = 11.5;
  const maxBarWidth = width - 42;

  materials.forEach((mat, idx) => {
    const currentBarY = startY + idx * gap;
    const pct = totalBase > 0 ? (mat.val / totalBase) * 100 : 0;
    const computedW = totalBase > 0 ? (mat.val / totalBase) * maxBarWidth : 0;

    // Etiqueta del material
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7);
    doc.setTextColor(30, 41, 59);
    doc.text(mat.label, x + 4, currentBarY + 4.5);

    // Fondo gris claro de la barra (100%)
    doc.setFillColor(235, 242, 238);
    doc.roundedRect(x + 24, currentBarY, maxBarWidth, barHeight, 1.5, 1.5, "F");

    // Barra coloreada según el material
    if (computedW > 0) {
      doc.setFillColor(mat.color[0], mat.color[1], mat.color[2]);
      doc.roundedRect(x + 24, currentBarY, Math.max(3, computedW), barHeight, 1.5, 1.5, "F");
    }

    // Valor y porcentaje a la derecha
    doc.setFont("helvetica", "bold");
    doc.setFontSize(6.5);
    doc.setTextColor(mat.color[0], mat.color[1], mat.color[2]);
    doc.text(`${mat.val}${mat.suffix}`, x + 24 + maxBarWidth + 2, currentBarY + 3.5);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(5.5);
    doc.setTextColor(120, 135, 125);
    doc.text(`(${pct.toFixed(0)}%)`, x + 24 + maxBarWidth + 2, currentBarY + 6.2);
  });
}

// -------------------------------------------------------------
// PIE DE PÁGINA
// -------------------------------------------------------------
function drawFooter(doc: jsPDF, pageNum: number, totalPages: number, reportCode: string) {
  const pageWidth = 210;
  const pageHeight = 297;
  const marginX = 14;

  doc.setDrawColor(210, 230, 218);
  doc.line(marginX, pageHeight - 12, pageWidth - marginX, pageHeight - 12);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7);
  doc.setTextColor(110, 130, 120);
  doc.text("BioCampus · Universidad Dr. Rafael Belloso Chacín · Campus Sustentable UI GreenMetric", marginX, pageHeight - 7);

  doc.text(`Página ${pageNum} de ${totalPages} · ${reportCode}`, pageWidth - marginX, pageHeight - 7, {
    align: "right",
  });
}

function hexToRgb(hex: string): [number, number, number] {
  const cleanHex = hex.replace("#", "");
  if (cleanHex.length === 6) {
    const num = parseInt(cleanHex, 16);
    return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
  }
  return [45, 122, 79];
}
