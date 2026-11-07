import React from "react";
import urbeLogoColor from "../../../assets/urbe_logo.png";
import { BioCampusLogo } from "../BioCampusLogo";
import { ShieldCheck, CheckCircle2, QrCode, FileText } from "lucide-react";
import { PdfMetadataItem } from "../../../lib/pdfReportGenerator";

export interface ReportDocumentSheetProps {
  title: string;
  subtitle?: string;
  institutionName?: string;
  metadata?: PdfMetadataItem[];
  reportCode: string;
  dateFormatted: string;
  timeFormatted: string;
  /**
   * HTML sanitizado extraído del elemento original a reportar
   */
  contentHtml?: string;
  /**
   * Contenido alternativo en formato React Node
   */
  children?: React.ReactNode;
  /**
   * Id del contenedor para html2canvas y print
   */
  id?: string;
}

export const ReportDocumentSheet = React.forwardRef<HTMLDivElement, ReportDocumentSheetProps>(
  (
    {
      title,
      subtitle = "Monitoreo y Trazabilidad Ambiental · BioCampus",
      institutionName = "UNIVERSIDAD PRIVADA DR. RAFAEL BELLOSO CHACÍN",
      metadata = [],
      reportCode,
      dateFormatted,
      timeFormatted,
      contentHtml,
      children,
      id = "biocampus-document-sheet",
    },
    ref
  ) => {
    return (
      <div
        ref={ref}
        id={id}
        className="w-[794px] min-h-[1123px] bg-white text-slate-800 p-10 font-sans shadow-2xl mx-auto flex flex-col justify-between box-border border border-slate-200 select-text"
        style={{
          colorScheme: "light",
          backgroundColor: "#ffffff",
          color: "#1e293b",
        }}
      >
        {/* ============================================================== */}
        {/* ENCABEZADO INSTITUCIONAL URBE / BIOCAMPUS                      */}
        {/* ============================================================== */}
        <div>
          {/* Barra superior de acento institucional */}
          <div className="w-full h-2.5 bg-gradient-to-r from-[#0f2e1f] via-[#2d7a4f] to-[#52b788] rounded-t-xs -mt-10 -mx-10 mb-6" style={{ width: "calc(100% + 80px)" }} />

          <header className="flex items-center justify-between pb-5 border-b border-slate-200 gap-4">
            {/* Logo URBE */}
            <div className="flex items-center gap-3 shrink-0">
              <div className="w-16 h-16 rounded-xl border border-slate-200 p-1.5 bg-white shadow-xs flex items-center justify-center">
                <img
                  src={urbeLogoColor}
                  alt="URBE Logo"
                  className="w-full h-full object-contain"
                />
              </div>
            </div>

            {/* Membrete Central */}
            <div className="text-center flex-1 min-w-0">
              <p className="text-[10px] tracking-widest text-slate-500 uppercase font-semibold">
                REPÚBLICA BOLIVARIANA DE VENEZUELA
              </p>
              <h1 className="text-xs font-bold text-[#0f2e1f] tracking-wide uppercase leading-tight mt-0.5">
                {institutionName}
              </h1>
              <p className="text-[10px] text-slate-600 font-medium">
                VICERRECTORADO ACADÉMICO · DECANATO DE INVESTIGACIÓN Y POSTGRADO
              </p>
              <div className="inline-flex items-center gap-1.5 mt-1 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200/80">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                <span className="text-[9.5px] font-bold text-[#1f5a38] tracking-wider uppercase">
                  SISTEMA DE GESTIÓN AMBIENTAL · BIOCAMPUS URBE
                </span>
              </div>
            </div>

            {/* Logo BioCampus + Sello UI GreenMetric */}
            <div className="flex flex-col items-end gap-1 shrink-0">
              <div className="flex items-center gap-1.5">
                <BioCampusLogo size={36} variant="full" seasonal={false} />
                <div className="text-right">
                  <span className="text-xs font-black tracking-tight text-[#0f2e1f] block leading-none">
                    Bio<span className="text-[#2d7a4f]">Campus</span>
                  </span>
                  <span className="text-[8px] font-bold text-slate-500 tracking-widest uppercase">
                    URBE 2026
                  </span>
                </div>
              </div>
              <span className="text-[8.5px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                UI GreenMetric Partner
              </span>
            </div>
          </header>

          {/* Fila de Control Documental */}
          <div className="flex items-center justify-between text-[11px] text-slate-600 py-2.5 px-3.5 bg-slate-50 rounded-lg mt-4 border border-slate-200">
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-700">DOCUMENTO OFICIAL:</span>
              <span className="font-mono font-bold text-[#1f5a38] tracking-wide">{reportCode}</span>
            </div>
            <div className="flex items-center gap-4">
              <div>
                <span className="font-semibold text-slate-500">Emisión: </span>
                <span className="text-slate-800">{dateFormatted} · {timeFormatted}</span>
              </div>
              <div className="flex items-center gap-1 text-emerald-700 font-bold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>VERIFICADO</span>
              </div>
            </div>
          </div>

          {/* ============================================================== */}
          {/* TÍTULO Y ALCANCE DEL REPORTE                                   */}
          {/* ============================================================== */}
          <section className="mt-5">
            <h2 className="text-lg font-black text-[#0f2e1f] tracking-tight uppercase leading-snug">
              {title}
            </h2>
            <p className="text-xs text-slate-600 mt-0.5 font-medium">
              {subtitle}
            </p>
          </section>

          {/* ============================================================== */}
          {/* FICHA TÉCNICA / METADATOS EN TABLA ESTRUCTURADA                 */}
          {/* ============================================================== */}
          {metadata && metadata.length > 0 && (
            <section className="mt-4">
              <div className="text-[10px] font-bold tracking-wider text-slate-500 uppercase mb-1 flex items-center gap-1">
                <FileText className="w-3 h-3 text-[#2d7a4f]" />
                <span>FICHA TÉCNICA DEL INFORME</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 border border-slate-200 rounded-lg p-2.5 bg-slate-50/60">
                {metadata.map((item, idx) => (
                  <div key={idx} className="bg-white p-2 rounded-md border border-slate-200/80">
                    <span className="block text-[9px] font-bold tracking-wider text-[#1f5a38] uppercase">
                      {item.label}
                    </span>
                    <span className="block text-xs font-bold text-slate-900 mt-0.5 truncate">
                      {item.value}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* ============================================================== */}
          {/* CONTENIDO PRINCIPAL / FIGURA DE ANÁLISIS                       */}
          {/* ============================================================== */}
          <section className="mt-5">
            <div className="text-[10px] font-bold tracking-wider text-slate-500 uppercase mb-1.5 flex items-center justify-between">
              <span>RESULTADOS Y REGISTRO GRÁFICO AUDITADO</span>
              <span className="text-[9px] font-normal text-slate-400">Fig. 1.0 · Análisis Consolidado</span>
            </div>

            <div className="border border-slate-200 rounded-xl p-4 bg-white shadow-2xs relative overflow-hidden">
              {contentHtml ? (
                <div
                  className="biocampus-report-content"
                  dangerouslySetInnerHTML={{ __html: contentHtml }}
                />
              ) : children ? (
                <div className="biocampus-report-content">{children}</div>
              ) : (
                <div className="text-center py-10 text-slate-400 text-xs italic">
                  Contenido consolidado del módulo
                </div>
              )}
            </div>
            <p className="text-[9.5px] text-slate-500 italic mt-1.5 text-center">
              Datos auditados en tiempo real correspondientes al registro ambiental de la plataforma BioCampus URBE.
            </p>
          </section>
        </div>

        {/* ============================================================== */}
        {/* SECCIÓN INFERIOR: DECLARACIÓN, SELLOS Y FIRMAS                 */}
        {/* ============================================================== */}
        <div className="mt-6 pt-4 border-t border-slate-200">
          {/* Declaración institucional */}
          <div className="bg-emerald-50/50 border border-emerald-100 rounded-lg p-2.5 text-[10px] text-slate-600 leading-relaxed mb-4">
            <p className="font-medium">
              <strong className="text-[#1f5a38]">Certificación Institucional: </strong>
              Se hace constar que los indicadores y registros contenidos en este informe corresponden a la actividad auditada por el sistema
              BioCampus bajo los estándares de sustentabilidad universitaria <strong>UI GreenMetric World University Rankings</strong> en el campus de la Universidad Dr. Rafael Belloso Chacín.
            </p>
          </div>

          {/* Bloque de Firmas y Validación Digital */}
          <div className="grid grid-cols-3 gap-4 items-end pb-3">
            {/* Sello QR y Hash */}
            <div className="flex items-center gap-2.5 p-2 bg-slate-50 rounded-lg border border-slate-200">
              <div className="w-11 h-11 bg-white border border-slate-300 rounded flex items-center justify-center text-slate-700 shrink-0">
                <QrCode className="w-9 h-9 text-slate-800" />
              </div>
              <div className="text-[9px] min-w-0">
                <span className="font-bold text-slate-700 block uppercase">Verificación Digital</span>
                <span className="text-slate-500 font-mono text-[8px] truncate block">
                  HASH: {reportCode.replace(/[^A-Za-z0-9]/g, "").slice(0, 16).toLowerCase()}...
                </span>
                <span className="text-[#2d7a4f] font-semibold text-[8px] block">
                  urbe.edu.ve/biocampus
                </span>
              </div>
            </div>

            {/* Sello de Auditoría */}
            <div className="text-center">
              <div className="inline-flex flex-col items-center justify-center p-2 rounded-full border-2 border-dashed border-[#2d7a4f]/40 w-24 h-24 mx-auto text-[#1f5a38]">
                <ShieldCheck className="w-6 h-6 text-[#2d7a4f] mb-0.5" />
                <span className="text-[7.5px] font-black uppercase tracking-wider leading-none">BIOCAMPUS</span>
                <span className="text-[6.5px] font-bold text-slate-600 uppercase mt-0.5">SELLO OFICIAL</span>
                <span className="text-[6px] text-slate-400 mt-0.5">URBE SUSTENTABLE</span>
              </div>
            </div>

            {/* Firma Responsable */}
            <div className="text-center">
              <div className="w-36 mx-auto border-b border-slate-400 pb-1 mb-1">
                <span className="font-serif italic text-xs text-slate-700 font-bold block">
                  BioCampus URBE
                </span>
              </div>
              <p className="text-[9px] font-bold text-slate-800 uppercase leading-none">
                Coordinación de Gestión Ambiental
              </p>
              <p className="text-[8px] text-slate-500 mt-0.5">
                URBE · Maracaibo, Venezuela
              </p>
            </div>
          </div>

          {/* Pie de Página Formal */}
          <footer className="pt-2.5 border-t border-slate-200 flex items-center justify-between text-[9px] text-slate-500">
            <span>
              BioCampus · Universidad Dr. Rafael Belloso Chacín · RIF J-07019770-5
            </span>
            <span className="font-medium">
              Página 1 de 1 · Copia Oficial de Auditoría
            </span>
          </footer>
        </div>
      </div>
    );
  }
);

ReportDocumentSheet.displayName = "ReportDocumentSheet";
