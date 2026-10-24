import { useState, useRef } from "react";
import { GlassCard } from "./GlassCard";
import { Globe, Award, ChevronRight, X, Sparkles, ExternalLink } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { triggerHapticSelection } from "../../lib/haptics";
import { UrbeLogo } from "./UrbeLogo";
import { PdfExportButton } from "./PdfExportButton";

export function GreenMetricCard() {
  const cardRef = useRef<HTMLDivElement>(null);
  const detailRef = useRef<HTMLDivElement>(null);
  const [showDetail, setShowDetail] = useState(false);

  const pillars = [
    { label: "Gestión de Residuos (WS)", score: 1550, icon: "♻️", highlight: true },
    { label: "Transporte y Movilidad (TR)", score: 1150, icon: "🚲", highlight: true },
    { label: "Energía y Cambio Climático (EC)", score: 1010, icon: "⚡", highlight: true },
    { label: "Gobernanza y Dirección (GD)", score: 912.5, icon: "🏛️", highlight: false },
    { label: "Educación e Investigación (ED)", score: 800, icon: "📚", highlight: false },
    { label: "Uso y Conservación del Agua (WR)", score: 485, icon: "💧", highlight: false },
    { label: "Entorno e Infraestructura (SI)", score: 410, icon: "🌳", highlight: false },
  ];

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.18 }}
      >
        <GlassCard
          ref={cardRef}
          onClick={() => {
            triggerHapticSelection();
            setShowDetail(true);
          }}
          className="p-4 cursor-pointer hover:border-[#52b788]/50 transition-all relative overflow-hidden group"
        >
          {/* Fondo sutil con brillo */}
          <div className="absolute -top-12 -right-12 w-32 h-32 bg-[#52b788]/15 rounded-full blur-2xl pointer-events-none" />

          {/* Encabezado */}
          <div className="flex items-center justify-between gap-2.5 mb-3">
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              <UrbeLogo size={44} variant="badge" className="shrink-0" />
              <div className="min-w-0">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#2d7a4f] dark:text-[#52b788] block truncate">
                  Sostenibilidad Global
                </span>
                <h4 className="text-sm font-black text-[#0f2e1f] dark:text-[#d8f3dc] truncate">
                  Campus URBE en el Mundo
                </h4>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <span className="text-[10px] bg-[#52b788]/15 text-[#2d7a4f] dark:text-[#8fcc9e] px-2 py-0.5 rounded-full font-bold whitespace-nowrap border border-[#52b788]/20">
                UI GreenMetric
              </span>
              <PdfExportButton
                targetRef={cardRef}
                title="Reporte UI GreenMetric - Campus URBE"
                subtitle="Monitoreo de Criterios Internacionales de Sostenibilidad"
                fileName="Reporte_GreenMetric_URBE"
                metadata={[
                  { label: "Puesto Mundial", value: "#756" },
                  { label: "Puntaje Total", value: "6.317 pts" },
                  { label: "Criterio Máximo", value: "Gestión Residuos WS" },
                ]}
                variant="icon"
                label="PDF"
              />
              <span className="text-xs font-semibold text-[#2d7a4f] dark:text-[#52b788] flex items-center gap-0.5 group-hover:translate-x-0.5 transition-transform whitespace-nowrap">
                Detalle <ChevronRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>

          {/* Resumen de impacto en 3 bloques compactos */}
          <div className="grid grid-cols-3 gap-2 bg-black/[0.03] dark:bg-white/[0.03] p-2.5 rounded-xl border border-black/5 dark:border-white/5">
            <div className="text-center">
              <p className="text-[10px] text-[#5a7a68] dark:text-[#8fcc9e] font-medium">Puesto Mundial</p>
              <p className="text-base font-black text-[#0f2e1f] dark:text-[#d8f3dc] flex items-center justify-center gap-0.5">
                <Award className="w-3.5 h-3.5 text-amber-500" /> #756
              </p>
            </div>
            <div className="text-center border-x border-black/5 dark:border-white/5">
              <p className="text-[10px] text-[#5a7a68] dark:text-[#8fcc9e] font-medium">Puntaje Total</p>
              <p className="text-base font-black text-[#2d7a4f] dark:text-[#52b788]">
                6.317 pts
              </p>
            </div>
            <div className="text-center">
              <p className="text-[10px] text-[#5a7a68] dark:text-[#8fcc9e] font-medium">En Venezuela</p>
              <p className="text-base font-black text-[#0f2e1f] dark:text-[#d8f3dc]">
                Top 3 🇻🇪
              </p>
            </div>
          </div>

          {/* Mini pill destacada */}
          <div className="mt-2.5 flex items-center justify-between gap-2 text-[11px] text-[#5a7a68] dark:text-[#8fcc9e]">
            <span className="flex items-center gap-1 font-medium min-w-0 truncate">
              <span className="shrink-0">♻️</span> <span className="truncate">Mayor fortaleza: <strong className="text-[#0f2e1f] dark:text-[#d8f3dc]">Residuos (1.550 pts)</strong></span>
            </span>
            <span className="text-[10px] text-amber-700 dark:text-amber-400 font-bold bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20 whitespace-nowrap shrink-0">
              Líder Occidente
            </span>
          </div>
        </GlassCard>
      </motion.div>

      {/* Modal con desglose oficial de indicadores */}
      <AnimatePresence>
        {showDetail && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              className="w-full max-w-sm"
            >
              <GlassCard ref={detailRef} className="p-5 border-[#52b788]/40 shadow-2xl bg-white/95 dark:bg-[#112a1c]/95">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2.5">
                    <UrbeLogo size={34} variant="badge" />
                    <div>
                      <h3 className="font-bold text-[#0f2e1f] dark:text-[#d8f3dc] text-sm">
                        URBE en UI GreenMetric
                      </h3>
                      <p className="text-[10px] text-[#5a7a68] dark:text-[#8fcc9e]">
                        World University Rankings
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowDetail(false)}
                    className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-gray-500 dark:text-gray-400 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="bg-[#52b788]/10 border border-[#52b788]/20 rounded-xl p-3 mb-3.5">
                  <div className="flex items-center justify-between text-xs font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">
                    <span>Posición Global: #756</span>
                    <span className="text-[#2d7a4f] dark:text-[#52b788]">6.317,5 Puntos</span>
                  </div>
                  <p className="text-[11px] text-[#5a7a68] dark:text-[#8fcc9e] mt-1">
                    Evaluación internacional que mide el compromiso ambiental y sustentabilidad de los campus universitarios.
                  </p>
                </div>

                <p className="text-xs font-semibold text-[#0f2e1f] dark:text-[#d8f3dc] mb-2">
                  Desglose por Áreas Evaluadas:
                </p>

                <div className="space-y-1.5 mb-4 max-h-[220px] overflow-y-auto pr-0.5">
                  {pillars.map((p) => (
                    <div
                      key={p.label}
                      className={`flex items-center justify-between p-2 rounded-xl text-xs ${
                        p.highlight
                          ? "bg-[#52b788]/15 border border-[#52b788]/25 font-bold"
                          : "bg-black/[0.03] dark:bg-white/[0.04] border border-black/5 dark:border-white/5"
                      }`}
                    >
                      <span className="flex items-center gap-2 text-[#0f2e1f] dark:text-[#d8f3dc]">
                        <span className="text-sm">{p.icon}</span> {p.label}
                      </span>
                      <span className="text-[#2d7a4f] dark:text-[#52b788] font-bold">
                        {p.score} pts
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex gap-2">
                  <PdfExportButton
                    targetRef={detailRef}
                    title="Reporte Detallado UI GreenMetric - URBE"
                    subtitle="Puntuación y Desglose de Criterios de Evaluación"
                    fileName="Reporte_Detallado_GreenMetric"
                    metadata={[
                      { label: "Puntaje Total", value: "6.317,5 pts" },
                      { label: "Criterios Evaluados", value: "7 Áreas" },
                    ]}
                    variant="button"
                    size="md"
                    label="Exportar PDF"
                    className="flex-1 justify-center"
                  />
                  <button
                    onClick={() => setShowDetail(false)}
                    className="flex-1 py-2.5 bg-black/5 dark:bg-white/10 hover:bg-black/10 text-[#0f2e1f] dark:text-[#d8f3dc] rounded-xl text-xs font-bold transition-colors cursor-pointer"
                  >
                    Cerrar
                  </button>
                </div>
              </GlassCard>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
