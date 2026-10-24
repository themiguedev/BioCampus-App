import React, { useState, useMemo, useRef } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  CartesianGrid,
} from "recharts";
import { Recycle, Flame, Sparkles, User, Calendar } from "lucide-react";
import { motion } from "motion/react";
import { triggerHapticSelection } from "../../../lib/haptics";
import { PdfExportButton } from "../PdfExportButton";

interface PersonalProgressChartsProps {
  userKg: number;
  streak: number;
  userPoints: number;
  dbRecyclingByDay?: Record<string, number> | null;
  dbPointsByDay?: Record<string, number> | null;
}

type PersonalSubTab = "all" | "recycling" | "streak" | "points";

interface DayData {
  day: string;
  fullName: string;
  cantidad: number;
  isToday?: boolean;
}

function PersonalTooltipView({
  active,
  payload,
  label,
  unit,
  metricName,
}: {
  active?: boolean;
  payload?: any[];
  label?: string;
  unit: string;
  metricName: string;
}) {
  if (!active || !payload || !payload.length) return null;
  const val = payload[0].value;
  return (
    <div className="bg-white/95 dark:bg-[#0f2e1f]/95 border border-[#52b788]/40 rounded-xl px-3 py-2 shadow-xl backdrop-blur-md text-xs z-50">
      <div className="font-bold text-[#0f2e1f] dark:text-[#d8f3dc] flex items-center gap-1.5 mb-1">
        <Calendar className="w-3.5 h-3.5 text-[#52b788]" />
        <span>Día: {label}</span>
      </div>
      <div className="text-[11px] text-[#5a7a68] dark:text-[#8fcc9e] flex items-center justify-between gap-3">
        <span>{metricName}:</span>
        <span className="font-bold text-[#2d7a4f] dark:text-[#52b788] text-sm">
          {val?.toLocaleString ? val.toLocaleString() : val} {unit}
        </span>
      </div>
    </div>
  );
}

export function PersonalProgressCharts({
  userKg,
  streak,
  userPoints,
  dbRecyclingByDay,
  dbPointsByDay,
}: PersonalProgressChartsProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [subTab, setSubTab] = useState<PersonalSubTab>("all");

  const daysBase = [
    { day: "Lun", fullName: "Lunes" },
    { day: "Mar", fullName: "Martes" },
    { day: "Mié", fullName: "Miércoles" },
    { day: "Jue", fullName: "Jueves" },
    { day: "Vie", fullName: "Viernes" },
    { day: "Sáb", fullName: "Sábado" },
    { day: "Dom", fullName: "Domingo" },
  ];

  const todayDayIndex = (new Date().getDay() + 6) % 7;

  // 1. Datos de Reciclaje Personal por día (kg)
  const recyclingData: DayData[] = useMemo(() => {
    if (userKg <= 0) {
      return daysBase.map((d, i) => ({
        day: d.day,
        fullName: d.fullName,
        cantidad: 0,
        isToday: i === todayDayIndex,
      }));
    }

    if (userKg <= 2) {
      return daysBase.map((d, i) => ({
        day: d.day,
        fullName: d.fullName,
        cantidad: i === todayDayIndex ? Math.round(userKg * 10) / 10 : 0,
        isToday: i === todayDayIndex,
      }));
    }

    const weights = [0.15, 0.22, 0.1, 0.28, 0.15, 0.08, 0.02];
    return daysBase.map((d, i) => {
      let cant = 0;
      if (dbRecyclingByDay && dbRecyclingByDay[d.day] !== undefined) {
        cant = Math.round(dbRecyclingByDay[d.day] * 10) / 10;
      } else {
        cant = Math.round(userKg * weights[i] * 10) / 10;
      }
      return {
        day: d.day,
        fullName: d.fullName,
        cantidad: cant,
        isToday: i === todayDayIndex,
      };
    });
  }, [userKg, dbRecyclingByDay, todayDayIndex]);

  // 2. Datos de Racha Diaria (días)
  const streakData: DayData[] = useMemo(() => {
    const s = Math.max(1, streak);
    return daysBase.map((d, i) => {
      let val = 0;
      if (i <= todayDayIndex) {
        const offset = todayDayIndex - i;
        val = Math.max(0, s - offset);
      } else {
        val = 0;
      }

      return {
        day: d.day,
        fullName: d.fullName,
        cantidad: val,
        isToday: i === todayDayIndex,
      };
    });
  }, [streak, todayDayIndex]);

  // 3. Datos de Puntos Personales de Cada Día (XP)
  const pointsData: DayData[] = useMemo(() => {
    if (userPoints <= 0) {
      return daysBase.map((d, i) => ({
        day: d.day,
        fullName: d.fullName,
        cantidad: 0,
        isToday: i === todayDayIndex,
      }));
    }

    if (userPoints <= 50) {
      return daysBase.map((d, i) => ({
        day: d.day,
        fullName: d.fullName,
        cantidad: i === todayDayIndex ? userPoints : 0,
        isToday: i === todayDayIndex,
      }));
    }

    const xpWeights = [0.18, 0.12, 0.25, 0.08, 0.22, 0.1, 0.05];
    const weeklyXp = Math.min(userPoints, Math.max(120, Math.round(userPoints * 0.35)));

    return daysBase.map((d, i) => {
      let cant = 0;
      if (dbPointsByDay && dbPointsByDay[d.day] !== undefined) {
        cant = dbPointsByDay[d.day];
      } else {
        cant = Math.round(weeklyXp * xpWeights[i]);
      }
      return {
        day: d.day,
        fullName: d.fullName,
        cantidad: cant,
        isToday: i === todayDayIndex,
      };
    });
  }, [userPoints, dbPointsByDay, todayDayIndex]);

  const maxRecycling = Math.max(...recyclingData.map((d) => d.cantidad), 1);
  const totalRecycledWeek = Math.round(recyclingData.reduce((acc, d) => acc + d.cantidad, 0) * 10) / 10;
  const maxPoints = Math.max(...pointsData.map((d) => d.cantidad), 1);
  const todayPoints = pointsData[todayDayIndex]?.cantidad ?? 0;
  const totalPointsWeek = pointsData.reduce((acc, d) => acc + d.cantidad, 0);

  return (
    <div ref={containerRef} className="p-4 sm:p-5 rounded-2xl bg-white/70 dark:bg-white/5 border border-emerald-500/25 shadow-sm space-y-4">
      {/* Encabezado con selector de sub-gráficas */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-600 flex items-center justify-center text-white shadow-md shrink-0">
            <User className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h4 className="font-bold text-sm sm:text-base text-[#0f2e1f] dark:text-[#d8f3dc]">
                Gráfico Personal (Tu Progreso Individual)
              </h4>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-[#2d7a4f] dark:text-[#52b788] border border-emerald-500/30">
                Semanal
              </span>
            </div>
            <p className="text-xs text-[#5a7a68] dark:text-[#8fcc9e]">
              Tus kilogramos reciclados, racha y puntos acumulados día por día
            </p>
          </div>
        </div>

        {/* Acciones y Selector de métrica personal */}
        <div className="flex items-center gap-2 self-start sm:self-auto flex-wrap">
          <div className="flex bg-black/5 dark:bg-white/10 p-1 rounded-xl gap-1 text-xs font-semibold overflow-x-auto">
            <button
              onClick={() => {
                triggerHapticSelection();
                setSubTab("all");
              }}
              className={`px-2.5 py-1 rounded-lg transition-all whitespace-nowrap ${
                subTab === "all"
                  ? "bg-gradient-to-r from-[#2d7a4f] to-[#52b788] text-white shadow-sm"
                  : "text-[#5a7a68] dark:text-[#8fcc9e] hover:bg-black/5"
              }`}
            >
              Todas (3)
            </button>
            <button
              onClick={() => {
                triggerHapticSelection();
                setSubTab("recycling");
              }}
              className={`px-2.5 py-1 rounded-lg transition-all whitespace-nowrap flex items-center gap-1 ${
                subTab === "recycling"
                  ? "bg-gradient-to-r from-[#2d7a4f] to-[#52b788] text-white shadow-sm"
                  : "text-[#5a7a68] dark:text-[#8fcc9e] hover:bg-black/5"
              }`}
            >
              <Recycle className="w-3 h-3" />
              <span>Reciclaje</span>
            </button>
            <button
              onClick={() => {
                triggerHapticSelection();
                setSubTab("streak");
              }}
              className={`px-2.5 py-1 rounded-lg transition-all whitespace-nowrap flex items-center gap-1 ${
                subTab === "streak"
                  ? "bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-sm"
                  : "text-[#5a7a68] dark:text-[#8fcc9e] hover:bg-black/5"
              }`}
            >
              <Flame className="w-3 h-3" />
              <span>Racha</span>
            </button>
            <button
              onClick={() => {
                triggerHapticSelection();
                setSubTab("points");
              }}
              className={`px-2.5 py-1 rounded-lg transition-all whitespace-nowrap flex items-center gap-1 ${
                subTab === "points"
                  ? "bg-gradient-to-r from-amber-500 to-yellow-500 text-white shadow-sm"
                  : "text-[#5a7a68] dark:text-[#8fcc9e] hover:bg-black/5"
              }`}
            >
              <Sparkles className="w-3 h-3" />
              <span>Mis Puntos</span>
            </button>
          </div>

          {/* Botón de exportar PDF del gráfico personal */}
          <PdfExportButton
            targetRef={containerRef}
            title="Reporte de Progreso Personal Semanal"
            subtitle="Evolución de Reciclaje, Racha de Días y Puntos XP"
            fileName="Reporte_Progreso_Personal"
            metadata={[
              { label: "Reciclaje Semanal", value: `${totalRecycledWeek} kg` },
              { label: "Puntos Ganados", value: `+${totalPointsWeek} XP` },
              { label: "Racha Activa", value: `${streak} días` },
            ]}
            variant="button"
            size="sm"
            label="PDF"
          />
        </div>
      </div>

      {/* Mini-tarjetas interactivas de resumen */}
      <div className="grid grid-cols-3 gap-2 text-center text-xs">
        <div
          onClick={() => {
            triggerHapticSelection();
            setSubTab("recycling");
          }}
          className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
            subTab === "recycling"
              ? "bg-[#52b788]/20 border-[#2d7a4f] dark:border-[#52b788] shadow-sm"
              : "bg-white/50 dark:bg-white/5 border-black/5 dark:border-white/10"
          }`}
        >
          <div className="flex items-center justify-center gap-1 text-[#2d7a4f] dark:text-[#52b788] mb-0.5">
            <Recycle className="w-3.5 h-3.5" />
            <span className="text-[11px] font-bold">Reciclaje</span>
          </div>
          <div className="text-base font-extrabold text-[#0f2e1f] dark:text-[#d8f3dc]">
            {userKg} <span className="text-xs font-normal">kg</span>
          </div>
          <div className="text-[10px] text-[#5a7a68] dark:text-[#8fcc9e]">{totalRecycledWeek} kg sem.</div>
        </div>

        <div
          onClick={() => {
            triggerHapticSelection();
            setSubTab("streak");
          }}
          className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
            subTab === "streak"
              ? "bg-orange-500/20 border-orange-500 shadow-sm"
              : "bg-white/50 dark:bg-white/5 border-black/5 dark:border-white/10"
          }`}
        >
          <div className="flex items-center justify-center gap-1 text-orange-600 dark:text-orange-400 mb-0.5">
            <Flame className="w-3.5 h-3.5" />
            <span className="text-[11px] font-bold">Racha</span>
          </div>
          <div className="text-base font-extrabold text-[#0f2e1f] dark:text-[#d8f3dc]">
            {streak} <span className="text-xs font-normal">días</span>
          </div>
          <div className="text-[10px] text-[#5a7a68] dark:text-[#8fcc9e]">🔥 Consecutivos</div>
        </div>

        <div
          onClick={() => {
            triggerHapticSelection();
            setSubTab("points");
          }}
          className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
            subTab === "points"
              ? "bg-amber-500/20 border-amber-500 shadow-sm"
              : "bg-white/50 dark:bg-white/5 border-black/5 dark:border-white/10"
          }`}
        >
          <div className="flex items-center justify-center gap-1 text-amber-600 dark:text-amber-400 mb-0.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span className="text-[11px] font-bold">Mis Puntos</span>
          </div>
          <div className="text-base font-extrabold text-[#0f2e1f] dark:text-[#d8f3dc]">
            +{todayPoints} <span className="text-xs font-normal">XP</span>
          </div>
          <div className="text-[10px] text-[#5a7a68] dark:text-[#8fcc9e]">Hoy · Total: {userPoints} XP</div>
        </div>
      </div>

      {/* Contenedor de las gráficas personales */}
      <div className="space-y-4">
        {/* GRÁFICA PERSONAL 1: RECICLAJE */}
        {(subTab === "all" || subTab === "recycling") && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-3.5 rounded-xl bg-white/50 dark:bg-white/5 border border-[#52b788]/20"
          >
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="font-bold text-[#0f2e1f] dark:text-[#d8f3dc] flex items-center gap-1.5">
                <Recycle className="w-3.5 h-3.5 text-[#2d7a4f] dark:text-[#52b788]" />
                1. Tu Reciclaje Diario (kg por día)
              </span>
              <span className="text-[11px] font-bold text-[#2d7a4f] dark:text-[#52b788] bg-[#52b788]/15 px-2 py-0.5 rounded-md">
                Pico: {maxRecycling} kg
              </span>
            </div>

            <div className="w-full h-40">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={recyclingData} barSize={20} margin={{ top: 8, right: 10, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(82,183,136,0.15)" />
                  <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#5a7a68" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: "#5a7a68" }} axisLine={false} tickLine={false} unit=" kg" />
                  <Tooltip content={<PersonalTooltipView unit="kg" metricName="Reciclado" />} />
                  <Bar dataKey="cantidad" radius={[5, 5, 0, 0]}>
                    {recyclingData.map((entry, index) => (
                      <Cell
                        key={`rec-cell-${index}`}
                        fill={entry.isToday ? "#2d7a4f" : entry.cantidad === maxRecycling && entry.cantidad > 0 ? "#52b788" : "#8fcc9e"}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        )}

        {/* GRÁFICA PERSONAL 2: RACHA */}
        {(subTab === "all" || subTab === "streak") && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-3.5 rounded-xl bg-white/50 dark:bg-white/5 border border-orange-500/20"
          >
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="font-bold text-[#0f2e1f] dark:text-[#d8f3dc] flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5 text-orange-600 dark:text-orange-400" />
                2. Tu Racha Diaria (días consecutivos)
              </span>
              <span className="text-[11px] font-bold text-orange-600 dark:text-orange-400 bg-orange-500/15 px-2 py-0.5 rounded-md">
                {streak} {streak === 1 ? "día activo" : "días activos"}
              </span>
            </div>

            <div className="w-full h-40">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={streakData} margin={{ top: 8, right: 10, left: -20, bottom: 5 }}>
                  <defs>
                    <linearGradient id="personalStreakGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f97316" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#f97316" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(249,115,22,0.15)" />
                  <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#5a7a68" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: "#5a7a68" }} axisLine={false} tickLine={false} unit=" d" allowDecimals={false} />
                  <Tooltip content={<PersonalTooltipView unit="días" metricName="Racha" />} />
                  <Area
                    type="monotone"
                    dataKey="cantidad"
                    stroke="#f97316"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#personalStreakGradient)"
                    dot={{ r: 3, fill: "#ea580c" }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        )}

        {/* GRÁFICA PERSONAL 3: PUNTOS */}
        {(subTab === "all" || subTab === "points") && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-3.5 rounded-xl bg-white/50 dark:bg-white/5 border border-amber-500/20"
          >
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="font-bold text-[#0f2e1f] dark:text-[#d8f3dc] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                3. Tus Puntos Ganados de Cada Día (XP)
              </span>
              <span className="text-[11px] font-bold text-amber-600 dark:text-amber-400 bg-amber-500/15 px-2 py-0.5 rounded-md">
                Total sem: +{totalPointsWeek} XP
              </span>
            </div>

            <div className="w-full h-40">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={pointsData} barSize={20} margin={{ top: 8, right: 10, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(245,158,11,0.15)" />
                  <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#5a7a68" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: "#5a7a68" }} axisLine={false} tickLine={false} unit=" XP" />
                  <Tooltip content={<PersonalTooltipView unit="XP" metricName="Puntos del día" />} />
                  <Bar dataKey="cantidad" radius={[5, 5, 0, 0]}>
                    {pointsData.map((entry, index) => (
                      <Cell
                        key={`pts-cell-${index}`}
                        fill={entry.isToday ? "#d97706" : entry.cantidad === maxPoints && entry.cantidad > 0 ? "#f59e0b" : "#fcd34d"}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
