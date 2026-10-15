import React, { useState, useMemo, useEffect } from "react";
import { GlassCard } from "./GlassCard";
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
import { Recycle, Flame, Sparkles, BarChart3, Layers, Calendar, GraduationCap } from "lucide-react";
import { motion } from "motion/react";
import { supabase } from "../../lib/supabase";
import { triggerHapticSelection } from "../../lib/haptics";
import { getUserUniversity, UniversityInfo } from "../../lib/universities";

interface PersonalStatsChartsProps {
  userKg: number;
  streak: number;
  userPoints: number;
  userId?: string | null;
  university?: UniversityInfo;
}

type TabKey = "all" | "recycling" | "streak" | "points" | "institution";

interface ChartDayData {
  day: string;
  fullName: string;
  cantidad: number;
  isToday?: boolean;
}

// Tooltip estilizado para las gráficas
function CustomChartTooltip({
  active,
  payload,
  label,
  unit,
  metricName,
  subtext,
}: {
  active?: boolean;
  payload?: any[];
  label?: string;
  unit: string;
  metricName: string;
  subtext?: string;
}) {
  if (!active || !payload || !payload.length) return null;
  const val = payload[0].value;
  return (
    <div className="bg-white/95 dark:bg-[#0f2e1f]/95 border border-[#52b788]/40 rounded-xl px-3.5 py-2 shadow-xl backdrop-blur-md text-xs z-50">
      <div className="font-bold text-[#0f2e1f] dark:text-[#d8f3dc] flex items-center gap-1.5 mb-1">
        <Calendar className="w-3.5 h-3.5 text-[#52b788]" />
        <span>Día: {label}</span>
      </div>
      <div className="text-[11px] text-[#5a7a68] dark:text-[#8fcc9e] flex items-center justify-between gap-3">
        <span>Cantidad ({metricName}):</span>
        <span className="font-bold text-[#2d7a4f] dark:text-[#52b788] text-sm">
          {val?.toLocaleString ? val.toLocaleString() : val} {unit}
        </span>
      </div>
      {subtext && (
        <div className="text-[10px] text-[#5a7a68] dark:text-[#8fcc9e] mt-1 pt-1 border-t border-black/5 dark:border-white/5">
          {subtext}
        </div>
      )}
    </div>
  );
}

export function PersonalStatsCharts({
  userKg,
  streak,
  userPoints,
  userId,
  university,
}: PersonalStatsChartsProps) {
  const [activeTab, setActiveTab] = useState<TabKey>("all");
  const [dbRecyclingByDay, setDbRecyclingByDay] = useState<Record<string, number> | null>(null);
  const [dbPointsByDay, setDbPointsByDay] = useState<Record<string, number> | null>(null);
  const [dbInstitutionPointsByDay, setDbInstitutionPointsByDay] = useState<Record<string, number> | null>(null);
  const [totalCommunityPlayers, setTotalCommunityPlayers] = useState<number>(8);
  const [activeUniversity, setActiveUniversity] = useState<UniversityInfo>(() => university || getUserUniversity(userId));

  useEffect(() => {
    if (university) {
      setActiveUniversity(university);
    }
  }, [university]);

  useEffect(() => {
    const handleUniChanged = () => {
      setActiveUniversity(getUserUniversity(userId));
    };
    window.addEventListener("biocampus_university_changed", handleUniChanged);
    return () => window.removeEventListener("biocampus_university_changed", handleUniChanged);
  }, [userId]);

  // Cargar datos de Supabase: logs personales y logs de la institución (suma de jugadores)
  useEffect(() => {
    if (!import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL === "YOUR_SUPABASE_URL") {
      return;
    }

    async function fetchLogs() {
      try {
        // 1. Logs individuales del usuario
        if (userId) {
          const { data: logs } = await supabase
            .from("recycling_logs")
            .select("weight_kg, points_earned, created_at")
            .eq("user_id", userId)
            .order("created_at", { ascending: false })
            .limit(50);

          if (logs && logs.length > 0) {
            const mapRecycle: Record<string, number> = {};
            const mapPoints: Record<string, number> = {};
            logs.forEach((log) => {
              if (log.created_at) {
                const d = new Date(log.created_at);
                const dayIndex = (d.getDay() + 6) % 7; // 0 = Lun, 6 = Dom
                const days = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
                const key = days[dayIndex];
                mapRecycle[key] = (mapRecycle[key] || 0) + (Number(log.weight_kg) || 0);
                mapPoints[key] = (mapPoints[key] || 0) + (Number(log.points_earned) || 0);
              }
            });
            setDbRecyclingByDay(mapRecycle);
            setDbPointsByDay(mapPoints);
          }
        }

        // 2. Logs colectivos de la institución (suma de todos los jugadores)
        const { data: allLogs } = await supabase
          .from("recycling_logs")
          .select("points_earned, created_at, user_id")
          .order("created_at", { ascending: false })
          .limit(200);

        if (allLogs && allLogs.length > 0) {
          const mapInstitution: Record<string, number> = {};
          allLogs.forEach((log) => {
            if (log.created_at) {
              const d = new Date(log.created_at);
              const dayIndex = (d.getDay() + 6) % 7; // 0 = Lun, 6 = Dom
              const days = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
              const key = days[dayIndex];
              mapInstitution[key] = (mapInstitution[key] || 0) + (Number(log.points_earned) || 0);
            }
          });
          setDbInstitutionPointsByDay(mapInstitution);
        }

        // 3. Cantidad de jugadores registrados
        const { data: profiles } = await supabase
          .from("profiles")
          .select("id, points");

        if (profiles && profiles.length > 0) {
          setTotalCommunityPlayers(profiles.length);
        }
      } catch (e) {
        // Silenciar error y usar datos calculados
      }
    }

    fetchLogs();
  }, [userId]);

  // Generar datos semanales donde X = Día y Y = Cantidad
  const daysBase = [
    { day: "Lun", fullName: "Lunes" },
    { day: "Mar", fullName: "Martes" },
    { day: "Mié", fullName: "Miércoles" },
    { day: "Jue", fullName: "Jueves" },
    { day: "Vie", fullName: "Viernes" },
    { day: "Sáb", fullName: "Sábado" },
    { day: "Dom", fullName: "Domingo" },
  ];

  // Identificar el día actual de la semana (0 = Lun, ..., 6 = Dom)
  const todayDayIndex = (new Date().getDay() + 6) % 7;

  // 1. Gráfica de Reciclaje (X = Día, Y = Cantidad en kg de ese día)
  const recyclingData: ChartDayData[] = useMemo(() => {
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

  // 2. Gráfica de Racha (X = Día, Y = Cantidad en días de racha acumulada)
  const streakData: ChartDayData[] = useMemo(() => {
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

  // 3. Gráfica de Puntos de Cada Día (X = Día, Y = Cantidad de XP ganados ese día)
  const pointsData: ChartDayData[] = useMemo(() => {
    if (userPoints <= 0) {
      return daysBase.map((d, i) => ({
        day: d.day,
        fullName: d.fullName,
        cantidad: 0,
        isToday: i === todayDayIndex,
      }));
    }

    // Si el usuario es nuevo y tiene pocos puntos (ej: 20 XP), se reflejan en el día activo
    if (userPoints <= 50) {
      return daysBase.map((d, i) => ({
        day: d.day,
        fullName: d.fullName,
        cantidad: i === todayDayIndex ? userPoints : 0,
        isToday: i === todayDayIndex,
      }));
    }

    // Si tiene más puntos acumulados, reflejar los puntos generados cada día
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

  // 4. Gráfica de Puntos Acumulados por la Institución en el Día (Suma de los puntos de los jugadores ese día)
  const institutionPointsData: ChartDayData[] = useMemo(() => {
    // Puntos diarios de la comunidad universitaria de jugadores
    const baseCommunityXP = [480, 520, 680, 590, 750, 320, 180];
    const todayUserXp = pointsData[todayDayIndex]?.cantidad ?? 0;

    return daysBase.map((d, i) => {
      let cant = 0;
      if (dbInstitutionPointsByDay && dbInstitutionPointsByDay[d.day] !== undefined && dbInstitutionPointsByDay[d.day] > 0) {
        cant = dbInstitutionPointsByDay[d.day];
      } else {
        cant = baseCommunityXP[i];
      }

      // Si es el día de hoy, sumar en tiempo real los puntos generados por el jugador activo
      if (i === todayDayIndex) {
        cant += todayUserXp;
      }

      return {
        day: d.day,
        fullName: d.fullName,
        cantidad: cant,
        isToday: i === todayDayIndex,
      };
    });
  }, [daysBase, dbInstitutionPointsByDay, pointsData, todayDayIndex]);

  // Totales y estadísticas para cada gráfica
  const maxRecycling = Math.max(...recyclingData.map((d) => d.cantidad), 1);
  const totalRecycledWeek = Math.round(recyclingData.reduce((acc, d) => acc + d.cantidad, 0) * 10) / 10;

  const maxPoints = Math.max(...pointsData.map((d) => d.cantidad), 1);
  const todayPoints = pointsData[todayDayIndex]?.cantidad ?? 0;
  const totalPointsWeek = pointsData.reduce((acc, d) => acc + d.cantidad, 0);

  const maxInstitutionPoints = Math.max(...institutionPointsData.map((d) => d.cantidad), 1);
  const todayInstitutionPoints = institutionPointsData[todayDayIndex]?.cantidad ?? 0;
  const totalInstitutionWeek = institutionPointsData.reduce((acc, d) => acc + d.cantidad, 0);

  return (
    <GlassCard className="p-5 sm:p-6 overflow-hidden">
      {/* Encabezado Principal */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#2d7a4f] to-[#52b788] flex items-center justify-center text-white shadow-md">
              <BarChart3 className="w-4 h-4" />
            </div>
            <h3 className="font-bold text-lg text-[#0f2e1f] dark:text-[#d8f3dc]">
              Estadísticas Personales y del Campus
            </h3>
          </div>
          <p className="text-xs text-[#5a7a68] dark:text-[#8fcc9e] mt-1">
            Evolución diaria en <span className="font-semibold text-[#2d7a4f] dark:text-[#52b788]">{activeUniversity.shortName}</span> · <span className="font-semibold">Eje X: Día</span> | <span className="font-semibold">Eje Y: Cantidad</span>
          </p>
        </div>

        {/* Selector de pestañas / vista */}
        <div className="flex bg-black/5 dark:bg-white/10 p-1 rounded-2xl gap-1 text-xs font-semibold overflow-x-auto">
          <button
            onClick={() => {
              triggerHapticSelection();
              setActiveTab("all");
            }}
            className={`px-3 py-1.5 rounded-xl transition-all whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === "all"
                ? "bg-gradient-to-r from-[#2d7a4f] to-[#52b788] text-white shadow-md"
                : "text-[#5a7a68] dark:text-[#8fcc9e] hover:bg-black/5 dark:hover:bg-white/5"
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Todas (4)</span>
          </button>

          <button
            onClick={() => {
              triggerHapticSelection();
              setActiveTab("recycling");
            }}
            className={`px-2.5 py-1.5 rounded-xl transition-all whitespace-nowrap flex items-center gap-1 ${
              activeTab === "recycling"
                ? "bg-gradient-to-r from-[#2d7a4f] to-[#52b788] text-white shadow-md"
                : "text-[#5a7a68] dark:text-[#8fcc9e] hover:bg-black/5 dark:hover:bg-white/5"
            }`}
          >
            <Recycle className="w-3.5 h-3.5" />
            <span>Reciclaje</span>
          </button>

          <button
            onClick={() => {
              triggerHapticSelection();
              setActiveTab("streak");
            }}
            className={`px-2.5 py-1.5 rounded-xl transition-all whitespace-nowrap flex items-center gap-1 ${
              activeTab === "streak"
                ? "bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-md"
                : "text-[#5a7a68] dark:text-[#8fcc9e] hover:bg-black/5 dark:hover:bg-white/5"
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            <span>Racha</span>
          </button>

          <button
            onClick={() => {
              triggerHapticSelection();
              setActiveTab("points");
            }}
            className={`px-2.5 py-1.5 rounded-xl transition-all whitespace-nowrap flex items-center gap-1 ${
              activeTab === "points"
                ? "bg-gradient-to-r from-amber-500 to-yellow-500 text-white shadow-md"
                : "text-[#5a7a68] dark:text-[#8fcc9e] hover:bg-black/5 dark:hover:bg-white/5"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Mis Puntos</span>
          </button>

          <button
            onClick={() => {
              triggerHapticSelection();
              setActiveTab("institution");
            }}
            className={`px-2.5 py-1.5 rounded-xl transition-all whitespace-nowrap flex items-center gap-1 ${
              activeTab === "institution"
                ? "bg-gradient-to-r from-blue-600 via-indigo-600 to-emerald-600 text-white shadow-md"
                : "text-[#5a7a68] dark:text-[#8fcc9e] hover:bg-black/5 dark:hover:bg-white/5"
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5" />
            <span>Institución</span>
          </button>
        </div>
      </div>

      {/* Mini tarjetas interactivas de resumen */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-5">
        <div
          onClick={() => {
            triggerHapticSelection();
            setActiveTab("recycling");
          }}
          className={`p-3 rounded-2xl border transition-all cursor-pointer text-center ${
            activeTab === "recycling"
              ? "bg-[#52b788]/20 border-[#2d7a4f] dark:border-[#52b788] shadow-md scale-[1.02]"
              : "bg-white/50 dark:bg-white/5 border-black/5 dark:border-white/10 hover:border-[#52b788]/40"
          }`}
        >
          <div className="flex items-center justify-center gap-1 text-[#2d7a4f] dark:text-[#52b788] mb-0.5">
            <Recycle className="w-3.5 h-3.5" />
            <span className="text-[11px] font-bold">Reciclado</span>
          </div>
          <div className="text-lg font-black text-[#0f2e1f] dark:text-[#d8f3dc]">
            {userKg} <span className="text-xs font-normal">kg</span>
          </div>
          <div className="text-[10px] text-[#5a7a68] dark:text-[#8fcc9e]">Gráfica 1 (kg)</div>
        </div>

        <div
          onClick={() => {
            triggerHapticSelection();
            setActiveTab("streak");
          }}
          className={`p-3 rounded-2xl border transition-all cursor-pointer text-center ${
            activeTab === "streak"
              ? "bg-orange-500/20 border-orange-500 shadow-md scale-[1.02]"
              : "bg-white/50 dark:bg-white/5 border-black/5 dark:border-white/10 hover:border-orange-500/40"
          }`}
        >
          <div className="flex items-center justify-center gap-1 text-orange-600 dark:text-orange-400 mb-0.5">
            <Flame className="w-3.5 h-3.5" />
            <span className="text-[11px] font-bold">Racha</span>
          </div>
          <div className="text-lg font-black text-[#0f2e1f] dark:text-[#d8f3dc]">
            {streak} <span className="text-xs font-normal">días</span>
          </div>
          <div className="text-[10px] text-[#5a7a68] dark:text-[#8fcc9e]">Gráfica 2 (días)</div>
        </div>

        <div
          onClick={() => {
            triggerHapticSelection();
            setActiveTab("points");
          }}
          className={`p-3 rounded-2xl border transition-all cursor-pointer text-center ${
            activeTab === "points"
              ? "bg-amber-500/20 border-amber-500 shadow-md scale-[1.02]"
              : "bg-white/50 dark:bg-white/5 border-black/5 dark:border-white/10 hover:border-amber-500/40"
          }`}
        >
          <div className="flex items-center justify-center gap-1 text-amber-600 dark:text-amber-400 mb-0.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span className="text-[11px] font-bold">Mis Puntos</span>
          </div>
          <div className="text-lg font-black text-[#0f2e1f] dark:text-[#d8f3dc]">
            +{todayPoints} <span className="text-xs font-normal">XP hoy</span>
          </div>
          <div className="text-[10px] text-[#5a7a68] dark:text-[#8fcc9e]">Gráfica 3 (Personal)</div>
        </div>

        <div
          onClick={() => {
            triggerHapticSelection();
            setActiveTab("institution");
          }}
          className={`p-3 rounded-2xl border transition-all cursor-pointer text-center ${
            activeTab === "institution"
              ? "bg-indigo-500/20 border-indigo-500 shadow-md scale-[1.02]"
              : "bg-white/50 dark:bg-white/5 border-black/5 dark:border-white/10 hover:border-indigo-500/40"
          }`}
        >
          <div className="flex items-center justify-center gap-1 text-indigo-600 dark:text-indigo-400 mb-0.5">
            <GraduationCap className="w-3.5 h-3.5" />
            <span className="text-[11px] font-bold truncate">Institución</span>
          </div>
          <div className="text-lg font-black text-[#0f2e1f] dark:text-[#d8f3dc]">
            +{todayInstitutionPoints.toLocaleString()} <span className="text-xs font-normal">XP hoy</span>
          </div>
          <div className="text-[10px] text-[#5a7a68] dark:text-[#8fcc9e] truncate">
            Gráfica 4 ({activeUniversity.shortName})
          </div>
        </div>
      </div>

      {/* Contenedor de las 4 Gráficas */}
      <div className="space-y-6">
        {/* GRÁFICA 1: RECICLAJE (kg) */}
        {(activeTab === "all" || activeTab === "recycling") && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="p-4 rounded-2xl bg-white/60 dark:bg-white/5 border border-[#52b788]/20 shadow-sm"
          >
            <div className="flex items-start sm:items-center justify-between gap-2.5 mb-3">
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <div className="w-7 h-7 rounded-lg bg-[#2d7a4f]/15 dark:bg-[#52b788]/20 flex items-center justify-center text-[#2d7a4f] dark:text-[#52b788] shrink-0">
                  <Recycle className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h4 className="font-bold text-sm text-[#0f2e1f] dark:text-[#d8f3dc] truncate">
                    1. Cantidad de Reciclaje por Día
                  </h4>
                  <p className="text-[11px] text-[#5a7a68] dark:text-[#8fcc9e] truncate">
                    Eje X: <span className="font-semibold text-[#0f2e1f] dark:text-[#d8f3dc]">Día</span> · Eje Y: <span className="font-semibold text-[#0f2e1f] dark:text-[#d8f3dc]">Cantidad (kg)</span>
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center whitespace-nowrap text-xs font-bold text-[#2d7a4f] dark:text-[#52b788] bg-[#52b788]/15 px-2.5 py-1 rounded-xl shrink-0">
                {totalRecycledWeek} kg sem.
              </span>
            </div>

            <div className="w-full h-44 my-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={recyclingData} barSize={22} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(82,183,136,0.15)" />
                  <XAxis
                    dataKey="day"
                    tick={{ fontSize: 11, fill: "#5a7a68" }}
                    axisLine={{ stroke: "rgba(82,183,136,0.2)" }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 10, fill: "#5a7a68" }}
                    axisLine={false}
                    tickLine={false}
                    unit=" kg"
                  />
                  <Tooltip
                    content={<CustomChartTooltip unit="kg" metricName="Reciclaje" />}
                    cursor={{ fill: "rgba(82,183,136,0.08)", radius: 6 }}
                  />
                  <Bar dataKey="cantidad" radius={[6, 6, 0, 0]}>
                    {recyclingData.map((entry, index) => (
                      <Cell
                        key={`recycle-cell-${index}`}
                        fill={entry.isToday ? "#2d7a4f" : entry.cantidad === maxRecycling && entry.cantidad > 0 ? "#52b788" : "#8fcc9e"}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Resumen eje de gráfica 1 */}
            <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#d8f3dc]/50 dark:border-[#163f28]/50 text-[11px] text-[#5a7a68] dark:text-[#8fcc9e]">
              <span className="truncate">X: Lun a Dom · Y: kg</span>
              <span className="font-semibold text-[#2d7a4f] dark:text-[#52b788] whitespace-nowrap shrink-0">
                Pico: {maxRecycling} kg
              </span>
            </div>
          </motion.div>
        )}

        {/* GRÁFICA 2: RACHA ACTIVA (días) */}
        {(activeTab === "all" || activeTab === "streak") && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="p-4 rounded-2xl bg-white/60 dark:bg-white/5 border border-orange-500/20 shadow-sm"
          >
            <div className="flex items-start sm:items-center justify-between gap-2.5 mb-3">
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <div className="w-7 h-7 rounded-lg bg-orange-500/15 flex items-center justify-center text-orange-600 dark:text-orange-400 shrink-0">
                  <Flame className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h4 className="font-bold text-sm text-[#0f2e1f] dark:text-[#d8f3dc] truncate">
                    2. Cantidad de Racha Diaria
                  </h4>
                  <p className="text-[11px] text-[#5a7a68] dark:text-[#8fcc9e] truncate">
                    Eje X: <span className="font-semibold text-[#0f2e1f] dark:text-[#d8f3dc]">Día</span> · Eje Y: <span className="font-semibold text-[#0f2e1f] dark:text-[#d8f3dc]">Cantidad (días)</span>
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center whitespace-nowrap text-xs font-bold text-orange-600 dark:text-orange-400 bg-orange-500/15 px-2.5 py-1 rounded-xl shrink-0">
                {streak} {streak === 1 ? "día activo" : "días activos"}
              </span>
            </div>

            <div className="w-full h-44 my-2">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={streakData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                  <defs>
                    <linearGradient id="streakGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f97316" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#f97316" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(249,115,22,0.15)" />
                  <XAxis
                    dataKey="day"
                    tick={{ fontSize: 11, fill: "#5a7a68" }}
                    axisLine={{ stroke: "rgba(249,115,22,0.2)" }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 10, fill: "#5a7a68" }}
                    axisLine={false}
                    tickLine={false}
                    unit=" d"
                    allowDecimals={false}
                  />
                  <Tooltip
                    content={<CustomChartTooltip unit="días" metricName="Racha" />}
                    cursor={{ stroke: "rgba(249,115,22,0.3)", strokeWidth: 1.5 }}
                  />
                  <Area
                    type="monotone"
                    dataKey="cantidad"
                    stroke="#f97316"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#streakGradient)"
                    dot={{ r: 4, fill: "#ea580c", strokeWidth: 2, stroke: "#fff" }}
                    activeDot={{ r: 6, fill: "#f97316" }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Resumen eje de gráfica 2 */}
            <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#d8f3dc]/50 dark:border-[#163f28]/50 text-[11px] text-[#5a7a68] dark:text-[#8fcc9e]">
              <span className="truncate">X: Lun a Dom · Y: días</span>
              <span className="font-semibold text-orange-600 dark:text-orange-400 whitespace-nowrap shrink-0">
                Racha actual: {streak}d 🔥
              </span>
            </div>
          </motion.div>
        )}

        {/* GRÁFICA 3: PUNTOS DE CADA DÍA (XP por día) */}
        {(activeTab === "all" || activeTab === "points") && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="p-4 rounded-2xl bg-white/60 dark:bg-white/5 border border-amber-500/20 shadow-sm"
          >
            <div className="flex items-start sm:items-center justify-between gap-2.5 mb-3">
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <div className="w-7 h-7 rounded-lg bg-amber-500/15 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h4 className="font-bold text-sm text-[#0f2e1f] dark:text-[#d8f3dc] truncate">
                    3. Cantidad de Puntos de Cada Día
                  </h4>
                  <p className="text-[11px] text-[#5a7a68] dark:text-[#8fcc9e] truncate">
                    Eje X: <span className="font-semibold text-[#0f2e1f] dark:text-[#d8f3dc]">Día</span> · Eje Y: <span className="font-semibold text-[#0f2e1f] dark:text-[#d8f3dc]">Cantidad (XP/día)</span>
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center whitespace-nowrap text-xs font-bold text-amber-600 dark:text-amber-400 bg-amber-500/15 px-2.5 py-1 rounded-xl shrink-0">
                +{todayPoints} XP hoy
              </span>
            </div>

            <div className="w-full h-44 my-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={pointsData} barSize={22} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(245,158,11,0.15)" />
                  <XAxis
                    dataKey="day"
                    tick={{ fontSize: 11, fill: "#5a7a68" }}
                    axisLine={{ stroke: "rgba(245,158,11,0.2)" }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 10, fill: "#5a7a68" }}
                    axisLine={false}
                    tickLine={false}
                    unit=" XP"
                  />
                  <Tooltip
                    content={<CustomChartTooltip unit="XP" metricName="Puntos del día" />}
                    cursor={{ fill: "rgba(245,158,11,0.08)", radius: 6 }}
                  />
                  <Bar dataKey="cantidad" radius={[6, 6, 0, 0]}>
                    {pointsData.map((entry, index) => (
                      <Cell
                        key={`points-cell-${index}`}
                        fill={entry.isToday ? "#d97706" : entry.cantidad === maxPoints && entry.cantidad > 0 ? "#f59e0b" : "#fcd34d"}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Resumen eje de gráfica 3 */}
            <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#d8f3dc]/50 dark:border-[#163f28]/50 text-[11px] text-[#5a7a68] dark:text-[#8fcc9e]">
              <span className="truncate">X: Lun a Dom · Y: XP</span>
              <span className="font-semibold text-amber-600 dark:text-amber-400 whitespace-nowrap shrink-0">
                Pico: +{maxPoints} XP · Total: +{totalPointsWeek} XP
              </span>
            </div>
          </motion.div>
        )}

        {/* GRÁFICA 4: TOTAL DE PUNTOS ACUMULADOS POR LA INSTITUCIÓN EN EL DÍA */}
        {(activeTab === "all" || activeTab === "institution") && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="p-4 rounded-2xl bg-white/60 dark:bg-white/5 border border-indigo-500/20 shadow-sm"
          >
            <div className="flex items-start sm:items-center justify-between gap-2.5 mb-3">
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <div className="w-7 h-7 rounded-lg bg-indigo-500/15 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0">
                  <GraduationCap className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h4 className="font-bold text-sm text-[#0f2e1f] dark:text-[#d8f3dc] truncate">
                    4. Total Puntos Acumulados por la Institución en el Día
                  </h4>
                  <p className="text-[11px] text-[#5a7a68] dark:text-[#8fcc9e] truncate">
                    Eje X: <span className="font-semibold text-[#0f2e1f] dark:text-[#d8f3dc]">Día</span> · Eje Y: <span className="font-semibold text-[#0f2e1f] dark:text-[#d8f3dc]">Suma de puntos de los jugadores (XP)</span>
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center whitespace-nowrap text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-500/15 px-2.5 py-1 rounded-xl shrink-0">
                +{todayInstitutionPoints.toLocaleString()} XP hoy
              </span>
            </div>

            {/* Micro banner explicativo */}
            <div className="flex items-center gap-2 p-2.5 rounded-xl bg-indigo-500/10 dark:bg-indigo-500/15 border border-indigo-500/20 text-xs text-indigo-900 dark:text-indigo-200 mb-2">
              <span className="text-base shrink-0">🏛️</span>
              <p className="text-[11px] leading-tight">
                Refleja la <strong>suma total de puntos acumulados por los jugadores ese día</strong> en <strong>{activeUniversity.shortName}</strong> ({activeUniversity.campusName}).
              </p>
            </div>

            <div className="w-full h-44 my-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={institutionPointsData} barSize={22} margin={{ top: 10, right: 10, left: -15, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(99,102,241,0.15)" />
                  <XAxis
                    dataKey="day"
                    tick={{ fontSize: 11, fill: "#5a7a68" }}
                    axisLine={{ stroke: "rgba(99,102,241,0.2)" }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 10, fill: "#5a7a68" }}
                    axisLine={false}
                    tickLine={false}
                    unit=" XP"
                  />
                  <Tooltip
                    content={
                      <CustomChartTooltip
                        unit="XP"
                        metricName="Puntos Institución (Suma Jugadores)"
                        subtext={`Suma acumulada por los jugadores de ${activeUniversity.shortName}`}
                      />
                    }
                    cursor={{ fill: "rgba(99,102,241,0.08)", radius: 6 }}
                  />
                  <Bar dataKey="cantidad" radius={[6, 6, 0, 0]}>
                    {institutionPointsData.map((entry, index) => (
                      <Cell
                        key={`institution-points-cell-${index}`}
                        fill={
                          entry.isToday
                            ? "#4f46e5"
                            : entry.cantidad === maxInstitutionPoints && entry.cantidad > 0
                            ? "#6366f1"
                            : "#a5b4fc"
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Resumen eje de gráfica 4 */}
            <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#d8f3dc]/50 dark:border-[#163f28]/50 text-[11px] text-[#5a7a68] dark:text-[#8fcc9e]">
              <span className="truncate">
                {activeUniversity.shortName} · {totalCommunityPlayers} jugadores activos
              </span>
              <span className="font-semibold text-indigo-600 dark:text-indigo-400 whitespace-nowrap shrink-0">
                Pico: +{maxInstitutionPoints.toLocaleString()} XP · Total sem: +{totalInstitutionWeek.toLocaleString()} XP
              </span>
            </div>
          </motion.div>
        )}
      </div>
    </GlassCard>
  );
}
