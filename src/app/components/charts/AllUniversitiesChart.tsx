import React, { useState, useRef } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  CartesianGrid,
} from "recharts";
import { Globe, Trophy, Award, Users, Recycle, Sparkles, GraduationCap } from "lucide-react";
import { motion } from "motion/react";
import { UniversityAggregateStat } from "../../../lib/universityStats";
import { triggerHapticSelection } from "../../../lib/haptics";
import { PdfExportButton } from "../PdfExportButton";

interface AllUniversitiesChartProps {
  universities: UniversityAggregateStat[];
  accountUniversityCode?: string;
  onSelectUniversity?: (code: string) => void;
}

type MetricType = "xp" | "kg" | "students";

export function AllUniversitiesChart({
  universities,
  accountUniversityCode,
  onSelectUniversity,
}: AllUniversitiesChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [metric, setMetric] = useState<MetricType>("xp");

  // Preparar datos ordenados según la métrica elegida
  const sortedData = [...universities].sort((a, b) => {
    if (metric === "xp") return b.totalXp - a.totalXp;
    if (metric === "kg") return b.totalKg - a.totalKg;
    return b.studentCount - a.studentCount;
  });

  const chartData = sortedData.map((u, idx) => ({
    ...u,
    value: metric === "xp" ? u.totalXp : metric === "kg" ? u.totalKg : u.studentCount,
    dynamicRank: idx + 1,
  }));

  const maxValue = Math.max(...chartData.map((d) => d.value), 1);
  const totalAllXp = universities.reduce((sum, u) => sum + u.totalXp, 0);
  const totalAllKg = Math.round(universities.reduce((sum, u) => sum + u.totalKg, 0) * 10) / 10;
  const totalAllStudents = universities.reduce((sum, u) => sum + u.studentCount, 0);

  const myUni = universities.find((u) => u.code === accountUniversityCode || u.isUserUniversity);
  const leaderUni = chartData[0];

  const metricLabel = metric === "xp" ? "Puntos XP" : metric === "kg" ? "Kg Reciclados" : "Estudiantes";
  const unit = metric === "xp" ? "XP" : metric === "kg" ? "kg" : "alumnos";

  return (
    <div ref={containerRef} className="p-4 sm:p-5 rounded-2xl bg-white/70 dark:bg-white/5 border border-blue-500/25 shadow-sm space-y-4">
      {/* Encabezado con selector de métrica y Exportación PDF */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md shrink-0">
            <Globe className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="font-bold text-sm sm:text-base text-[#0f2e1f] dark:text-[#d8f3dc]">
                Gráfico de Todas las Universidades Juntas
              </h4>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-700 dark:text-blue-300 border border-blue-500/30">
                Maracaibo
              </span>
            </div>
            <p className="text-xs text-[#5a7a68] dark:text-[#8fcc9e]">
              Comparativa de impacto ecológico entre las 8 universidades de la ciudad
            </p>
          </div>
        </div>

        {/* Selector de Métrica y Botón PDF */}
        <div className="flex items-center gap-2 self-start sm:self-auto flex-wrap">
          <div className="flex bg-black/5 dark:bg-white/10 p-1 rounded-xl gap-1 text-xs font-semibold overflow-x-auto max-w-full">
            <button
              onClick={() => {
                triggerHapticSelection();
                setMetric("xp");
              }}
              className={`px-2.5 py-1 rounded-lg transition-all whitespace-nowrap flex items-center gap-1 ${
                metric === "xp"
                  ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-sm"
                  : "text-[#5a7a68] dark:text-[#8fcc9e] hover:bg-black/5 dark:hover:bg-white/5"
              }`}
            >
              <Sparkles className="w-3 h-3" />
              <span>Puntos XP</span>
            </button>
            <button
              onClick={() => {
                triggerHapticSelection();
                setMetric("kg");
              }}
              className={`px-2.5 py-1 rounded-lg transition-all whitespace-nowrap flex items-center gap-1 ${
                metric === "kg"
                  ? "bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-sm"
                  : "text-[#5a7a68] dark:text-[#8fcc9e] hover:bg-black/5 dark:hover:bg-white/5"
              }`}
            >
              <Recycle className="w-3 h-3" />
              <span>Kg Reciclaje</span>
            </button>
            <button
              onClick={() => {
                triggerHapticSelection();
                setMetric("students");
              }}
              className={`px-2.5 py-1 rounded-lg transition-all whitespace-nowrap flex items-center gap-1 ${
                metric === "students"
                  ? "bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-sm"
                  : "text-[#5a7a68] dark:text-[#8fcc9e] hover:bg-black/5 dark:hover:bg-white/5"
              }`}
            >
              <Users className="w-3 h-3" />
              <span>Alumnos</span>
            </button>
          </div>

          <PdfExportButton
            targetRef={containerRef}
            title="Reporte Comparativo Interuniversitario - Maracaibo Sostenible"
            subtitle={`Ranking de Universidades por ${metricLabel}`}
            fileName="Reporte_Interuniversitario_Maracaibo"
            metadata={[
              { label: "Total Ciudad XP", value: `${totalAllXp.toLocaleString()} XP` },
              { label: "Total Reciclado", value: `${totalAllKg} kg` },
              { label: "Líder Actual", value: leaderUni?.name || "URBE" },
            ]}
            variant="button"
            size="sm"
            label="PDF"
          />
        </div>
      </div>

      {/* Tarjetas de estado interuniversitario */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
        <div className="p-2.5 rounded-xl bg-amber-500/10 dark:bg-amber-500/15 border border-amber-500/25 flex flex-col justify-between">
          <span className="text-[10px] font-bold text-amber-700 dark:text-amber-300 flex items-center gap-1">
            <Trophy className="w-3 h-3" /> #1 Líder
          </span>
          <span className="font-extrabold text-[#0f2e1f] dark:text-[#d8f3dc] truncate mt-0.5">
            {leaderUni?.shortName || "URBE"}
          </span>
          <span className="text-[10px] text-[#5a7a68] dark:text-[#8fcc9e]">
            {leaderUni?.value.toLocaleString()} {unit}
          </span>
        </div>

        <div className="p-2.5 rounded-xl bg-blue-500/10 dark:bg-blue-500/15 border border-blue-500/25 flex flex-col justify-between">
          <span className="text-[10px] font-bold text-blue-700 dark:text-blue-300 flex items-center gap-1">
            <GraduationCap className="w-3 h-3" /> Tu Cuenta
          </span>
          <span className="font-extrabold text-[#0f2e1f] dark:text-[#d8f3dc] truncate mt-0.5">
            {myUni?.shortName || "URBE"}
          </span>
          <span className="text-[10px] text-[#5a7a68] dark:text-[#8fcc9e]">
            Puesto #{myUni?.rank || 1} en Maracaibo
          </span>
        </div>

        <div className="p-2.5 rounded-xl bg-emerald-500/10 dark:bg-emerald-500/15 border border-emerald-500/25 flex flex-col justify-between">
          <span className="text-[10px] font-bold text-[#2d7a4f] dark:text-[#52b788] flex items-center gap-1">
            <Recycle className="w-3 h-3" /> Total Reciclado
          </span>
          <span className="font-extrabold text-[#0f2e1f] dark:text-[#d8f3dc] mt-0.5">
            {totalAllKg.toLocaleString()} kg
          </span>
          <span className="text-[10px] text-[#5a7a68] dark:text-[#8fcc9e]">
            8 universidades
          </span>
        </div>

        <div className="p-2.5 rounded-xl bg-indigo-500/10 dark:bg-indigo-500/15 border border-indigo-500/25 flex flex-col justify-between">
          <span className="text-[10px] font-bold text-indigo-700 dark:text-indigo-300 flex items-center gap-1">
            <Users className="w-3 h-3" /> Comunidad Total
          </span>
          <span className="font-extrabold text-[#0f2e1f] dark:text-[#d8f3dc] mt-0.5">
            {totalAllStudents} estudiantes
          </span>
          <span className="text-[10px] text-[#5a7a68] dark:text-[#8fcc9e]">
            {totalAllXp.toLocaleString()} XP total
          </span>
        </div>
      </div>

      {/* Gráfica de Barras de Todas las Universidades */}
      <div className="w-full h-56 sm:h-64 my-1">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} barSize={26} margin={{ top: 15, right: 10, left: -15, bottom: 25 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(99,102,241,0.12)" />
            <XAxis
              dataKey="shortName"
              tick={(props) => {
                const { x, y, payload } = props;
                const item = chartData.find((d) => d.shortName === payload.value);
                const isMine = item?.isUserUniversity || item?.code === accountUniversityCode;
                return (
                  <g transform={`translate(${x},${y})`}>
                    <text
                      x={0}
                      y={0}
                      dy={14}
                      textAnchor="middle"
                      fill={isMine ? "#2d7a4f" : "#5a7a68"}
                      fontWeight={isMine ? "bold" : "normal"}
                      fontSize={11}
                    >
                      {payload.value}
                    </text>
                    {isMine && (
                      <text x={0} y={0} dy={26} textAnchor="middle" fill="#2d7a4f" fontSize={9} fontWeight="bold">
                        (Tú 🎓)
                      </text>
                    )}
                  </g>
                );
              }}
              axisLine={{ stroke: "rgba(99,102,241,0.2)" }}
              tickLine={false}
              interval={0}
            />
            <YAxis
              tick={{ fontSize: 10, fill: "#5a7a68" }}
              axisLine={false}
              tickLine={false}
              unit={metric === "xp" ? " XP" : metric === "kg" ? " kg" : ""}
            />
            <Tooltip
              cursor={{ fill: "rgba(99,102,241,0.06)", radius: 6 }}
              content={({ active, payload }) => {
                if (!active || !payload || !payload.length) return null;
                const d = payload[0].payload as typeof chartData[0];
                const isMine = d.isUserUniversity || d.code === accountUniversityCode;

                return (
                  <div className="bg-white/95 dark:bg-[#0f2e1f]/95 border border-[#52b788]/40 rounded-xl p-3 shadow-xl backdrop-blur-md text-xs z-50 min-w-[200px]">
                    <div className="flex items-center justify-between gap-2 border-b border-black/5 dark:border-white/10 pb-1.5 mb-1.5">
                      <div className="flex items-center gap-1.5 font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">
                        <span className="text-base">{d.emoji}</span>
                        <span className="truncate">{d.name}</span>
                      </div>
                      <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded-full bg-blue-500/20 text-blue-700 dark:text-blue-300">
                        #{d.dynamicRank}
                      </span>
                    </div>

                    {isMine && (
                      <div className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-500/15 px-2 py-0.5 rounded-md mb-2 flex items-center gap-1">
                        <span>🎓</span> Tu Universidad (según tu cuenta)
                      </div>
                    )}

                    <div className="space-y-1 text-[11px]">
                      <div className="flex justify-between text-[#5a7a68] dark:text-[#8fcc9e]">
                        <span>Puntos Totales:</span>
                        <strong className="text-[#0f2e1f] dark:text-[#d8f3dc]">{d.totalXp.toLocaleString()} XP</strong>
                      </div>
                      <div className="flex justify-between text-[#5a7a68] dark:text-[#8fcc9e]">
                        <span>Reciclaje Total:</span>
                        <strong className="text-[#2d7a4f] dark:text-[#52b788]">{d.totalKg} kg</strong>
                      </div>
                      <div className="flex justify-between text-[#5a7a68] dark:text-[#8fcc9e]">
                        <span>Estudiantes Activos:</span>
                        <strong className="text-indigo-600 dark:text-indigo-400">{d.studentCount}</strong>
                      </div>
                      <div className="text-[10px] text-[#5a7a68] dark:text-[#8fcc9e] pt-1 border-t border-black/5 dark:border-white/5 truncate">
                        📍 {d.campusName}
                      </div>
                    </div>
                  </div>
                );
              }}
            />
            <Bar dataKey="value" radius={[6, 6, 0, 0]}>
              {chartData.map((entry, index) => {
                const isMine = entry.isUserUniversity || entry.code === accountUniversityCode;
                return (
                  <Cell
                    key={`uni-cell-${index}`}
                    fill={isMine ? "#2d7a4f" : entry.color || "#6366f1"}
                    stroke={isMine ? "#ffd700" : undefined}
                    strokeWidth={isMine ? 2.5 : 0}
                    className="cursor-pointer transition-all hover:opacity-85"
                    onClick={() => onSelectUniversity?.(entry.code)}
                  />
                );
              })}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Podio / Lista de las mejores universidades */}
      <div className="pt-2 border-t border-black/5 dark:border-white/10">
        <p className="text-[11px] font-semibold text-[#5a7a68] dark:text-[#8fcc9e] mb-2 flex items-center justify-between">
          <span>🏆 Top Universidades de Maracaibo ({metricLabel})</span>
          <span className="text-[10px]">Toca cualquier universidad para ver sus estudiantes</span>
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {chartData.slice(0, 4).map((uni, idx) => {
            const isMine = uni.isUserUniversity || uni.code === accountUniversityCode;
            const medals = ["🥇", "🥈", "🥉", "4️⃣"];

            return (
              <motion.div
                key={uni.code}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onSelectUniversity?.(uni.code)}
                className={`p-2.5 rounded-xl border text-xs cursor-pointer transition-all ${
                  isMine
                    ? "bg-[#52b788]/15 border-[#2d7a4f] dark:border-[#52b788] shadow-sm ring-1 ring-[#52b788]/40"
                    : "bg-white/50 dark:bg-white/5 border-black/5 dark:border-white/10 hover:border-blue-500/30"
                }`}
              >
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span className="text-sm">{medals[idx]}</span>
                  <span className="font-extrabold text-[#0f2e1f] dark:text-[#d8f3dc] truncate">
                    {uni.shortName}
                  </span>
                  {isMine && (
                    <span className="text-[9px] font-bold px-1 rounded-sm bg-[#2d7a4f] text-white">
                      Tú
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between text-[11px] text-[#5a7a68] dark:text-[#8fcc9e]">
                  <span>{uni.value.toLocaleString()} {unit}</span>
                  <span className="text-[10px]">{uni.studentCount} alumnos</span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
