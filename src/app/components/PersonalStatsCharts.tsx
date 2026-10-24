import React, { useState, useEffect, useRef } from "react";
import { GlassCard } from "./GlassCard";
import {
  BarChart3,
  Layers,
  Globe,
  GraduationCap,
  User,
  Sparkles,
  Recycle,
  Flame,
} from "lucide-react";
import { motion } from "motion/react";
import { supabase } from "../../lib/supabase";
import { triggerHapticSelection } from "../../lib/haptics";
import { getUserUniversity, UniversityInfo, UniversityCode } from "../../lib/universities";
import {
  getUniversityStatsData,
  UniversityStatsDataset,
  UniversityUserStat,
} from "../../lib/universityStats";
import { PersonalProgressCharts } from "./charts/PersonalProgressCharts";
import { UniversityUsersChart } from "./charts/UniversityUsersChart";
import { AllUniversitiesChart } from "./charts/AllUniversitiesChart";
import { PdfExportButton } from "./PdfExportButton";

interface PersonalStatsChartsProps {
  userKg: number;
  streak: number;
  userPoints: number;
  userId?: string | null;
  university?: UniversityInfo;
}

export type MainChartTab = "personal" | "university_users" | "all_universities" | "all";

export function PersonalStatsCharts({
  userKg,
  streak,
  userPoints,
  userId,
  university,
}: PersonalStatsChartsProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  // Pestaña principal: "personal" | "university_users" | "all_universities" | "all"
  const [activeTab, setActiveTab] = useState<MainChartTab>("personal");

  const [activeUniversity, setActiveUniversity] = useState<UniversityInfo>(
    () => university || getUserUniversity(userId)
  );
  const [selectedUniCode, setSelectedUniCode] = useState<UniversityCode>(
    activeUniversity.code
  );

  const [dbRecyclingByDay, setDbRecyclingByDay] = useState<Record<string, number> | null>(null);
  const [dbPointsByDay, setDbPointsByDay] = useState<Record<string, number> | null>(null);

  const [statsData, setStatsData] = useState<UniversityStatsDataset | null>(null);
  const [loadingStats, setLoadingStats] = useState<boolean>(true);

  // Sincronizar universidad activa
  useEffect(() => {
    if (university) {
      setActiveUniversity(university);
      setSelectedUniCode(university.code);
    }
  }, [university]);

  useEffect(() => {
    const handleUniChanged = () => {
      const updated = getUserUniversity(userId);
      setActiveUniversity(updated);
      setSelectedUniCode(updated.code);
    };
    window.addEventListener("biocampus_university_changed", handleUniChanged);
    return () => window.removeEventListener("biocampus_university_changed", handleUniChanged);
  }, [userId]);

  // Cargar datos consolidados de todas las universidades y usuarios
  useEffect(() => {
    let isMounted = true;
    async function loadData() {
      setLoadingStats(true);
      try {
        const data = await getUniversityStatsData(userId, userPoints, userKg);
        if (isMounted) {
          setStatsData(data);
          setLoadingStats(false);
        }
      } catch (e) {
        console.error("Error cargando estadísticas consolidadas:", e);
        if (isMounted) setLoadingStats(false);
      }
    }

    loadData();

    const handleUpdate = () => loadData();
    window.addEventListener("biocampus_items_updated", handleUpdate);
    window.addEventListener("biocampus_university_changed", handleUpdate);

    return () => {
      isMounted = false;
      window.removeEventListener("biocampus_items_updated", handleUpdate);
      window.removeEventListener("biocampus_university_changed", handleUpdate);
    };
  }, [userId, userPoints, userKg]);

  // Cargar registros de reciclaje individuales del usuario desde Supabase
  useEffect(() => {
    if (!import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL === "YOUR_SUPABASE_URL") {
      return;
    }

    async function fetchUserLogs() {
      if (!userId) return;
      try {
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
              const dayIndex = (d.getDay() + 6) % 7;
              const days = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
              const key = days[dayIndex];
              mapRecycle[key] = (mapRecycle[key] || 0) + (Number(log.weight_kg) || 0);
              mapPoints[key] = (mapPoints[key] || 0) + (Number(log.points_earned) || 0);
            }
          });
          setDbRecyclingByDay(mapRecycle);
          setDbPointsByDay(mapPoints);
        }
      } catch (e) {}
    }

    fetchUserLogs();
  }, [userId]);

  const handleSelectUniInChart = (code: string) => {
    triggerHapticSelection();
    setSelectedUniCode(code as UniversityCode);
    setActiveTab("university_users");
  };

  return (
    <GlassCard ref={containerRef} className="p-4 sm:p-6 overflow-hidden space-y-5">
      {/* Encabezado General */}
      <div className="flex items-center justify-between gap-3 pb-2 border-b border-black/5 dark:border-white/10">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#2d7a4f] to-[#52b788] flex items-center justify-center text-white shadow-md shrink-0">
              <BarChart3 className="w-4 h-4" />
            </div>
            <h3 className="font-bold text-base sm:text-lg text-[#0f2e1f] dark:text-[#d8f3dc] truncate">
              Centro de Gráficas y Estadísticas
            </h3>
          </div>
          <p className="text-xs text-[#5a7a68] dark:text-[#8fcc9e] mt-1 truncate">
            Progreso personal · Comunidad de <span className="font-semibold text-[#2d7a4f] dark:text-[#52b788]">{activeUniversity.shortName}</span> · Maracaibo
          </p>
        </div>

        <div className="shrink-0">
          <PdfExportButton
            targetRef={containerRef}
            title="Reporte del Centro de Gráficas y Estadísticas"
            subtitle="Módulo Integral de Métricas, Rendimiento e Impacto Ambiental"
            fileName="Reporte_Estadisticas_BioCampus"
            metadata={[
              { label: "Universidad", value: activeUniversity.name },
              { label: "Pestaña Activa", value: activeTab.toUpperCase() },
              { label: "Puntos Usuario", value: `${userPoints.toLocaleString()} XP` },
            ]}
            variant="button"
            size="sm"
            label="Reporte PDF"
          />
        </div>
      </div>

      {/* Pestañas de Navegación de Gráficas */}
      <div className="flex bg-black/5 dark:bg-white/10 p-1 rounded-2xl gap-1 text-xs font-semibold overflow-x-auto no-scrollbar scroll-smooth">
        <button
          onClick={() => {
            triggerHapticSelection();
            setActiveTab("personal");
          }}
          className={`flex-1 py-1.5 px-2 rounded-xl transition-all whitespace-nowrap flex items-center justify-center gap-1.5 shrink-0 ${
            activeTab === "personal"
              ? "bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md font-bold"
              : "text-[#5a7a68] dark:text-[#8fcc9e] hover:bg-black/5 dark:hover:bg-white/5"
          }`}
        >
          <User className="w-3.5 h-3.5" />
          <span>Personal</span>
        </button>

        <button
          onClick={() => {
            triggerHapticSelection();
            setActiveTab("university_users");
          }}
          className={`flex-1 py-1.5 px-2 rounded-xl transition-all whitespace-nowrap flex items-center justify-center gap-1.5 shrink-0 ${
            activeTab === "university_users"
              ? "bg-gradient-to-r from-[#2d7a4f] to-[#52b788] text-white shadow-md font-bold"
              : "text-[#5a7a68] dark:text-[#8fcc9e] hover:bg-black/5 dark:hover:bg-white/5"
          }`}
        >
          <GraduationCap className="w-3.5 h-3.5" />
          <span className="sm:hidden">{activeUniversity.shortName}</span>
          <span className="hidden sm:inline">Por Universidad</span>
        </button>

        <button
          onClick={() => {
            triggerHapticSelection();
            setActiveTab("all_universities");
          }}
          className={`flex-1 py-1.5 px-2 rounded-xl transition-all whitespace-nowrap flex items-center justify-center gap-1.5 shrink-0 ${
            activeTab === "all_universities"
              ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md font-bold"
              : "text-[#5a7a68] dark:text-[#8fcc9e] hover:bg-black/5 dark:hover:bg-white/5"
          }`}
        >
          <Globe className="w-3.5 h-3.5" />
          <span className="sm:hidden">Todas</span>
          <span className="hidden sm:inline">Todas las Universidades</span>
        </button>

        <button
          onClick={() => {
            triggerHapticSelection();
            setActiveTab("all");
          }}
          className={`flex-1 py-1.5 px-2 rounded-xl transition-all whitespace-nowrap flex items-center justify-center gap-1.5 shrink-0 ${
            activeTab === "all"
              ? "bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md font-bold"
              : "text-[#5a7a68] dark:text-[#8fcc9e] hover:bg-black/5 dark:hover:bg-white/5"
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Ver Todo</span>
        </button>
      </div>

      {/* Mini tarjetas de navegación rápida */}
      <div className="grid grid-cols-3 gap-2">
        <div
          onClick={() => {
            triggerHapticSelection();
            setActiveTab("personal");
          }}
          className={`p-3 rounded-2xl border transition-all cursor-pointer text-center ${
            activeTab === "personal"
              ? "bg-emerald-500/20 border-[#2d7a4f] dark:border-[#52b788] shadow-md scale-[1.01]"
              : "bg-white/50 dark:bg-white/5 border-black/5 dark:border-white/10 hover:border-[#52b788]/40"
          }`}
        >
          <div className="flex items-center justify-center gap-1 text-[#2d7a4f] dark:text-[#52b788] mb-0.5">
            <User className="w-3.5 h-3.5" />
            <span className="text-[11px] font-bold">Gráfico Personal</span>
          </div>
          <div className="text-base font-black text-[#0f2e1f] dark:text-[#d8f3dc]">
            {userKg} kg · {streak}d
          </div>
          <div className="text-[10px] text-[#5a7a68] dark:text-[#8fcc9e]">Tu Progreso</div>
        </div>

        <div
          onClick={() => {
            triggerHapticSelection();
            setActiveTab("university_users");
          }}
          className={`p-3 rounded-2xl border transition-all cursor-pointer text-center ${
            activeTab === "university_users"
              ? "bg-[#52b788]/20 border-[#2d7a4f] dark:border-[#52b788] shadow-md scale-[1.01]"
              : "bg-white/50 dark:bg-white/5 border-black/5 dark:border-white/10 hover:border-[#52b788]/40"
          }`}
        >
          <div className="flex items-center justify-center gap-1 text-[#2d7a4f] dark:text-[#52b788] mb-0.5">
            <GraduationCap className="w-3.5 h-3.5" />
            <span className="text-[11px] font-bold truncate">Por Universidad</span>
          </div>
          <div className="text-base font-black text-[#0f2e1f] dark:text-[#d8f3dc] truncate">
            {activeUniversity.shortName}
          </div>
          <div className="text-[10px] text-[#5a7a68] dark:text-[#8fcc9e] truncate">Según tu cuenta</div>
        </div>

        <div
          onClick={() => {
            triggerHapticSelection();
            setActiveTab("all_universities");
          }}
          className={`p-3 rounded-2xl border transition-all cursor-pointer text-center ${
            activeTab === "all_universities"
              ? "bg-blue-500/20 border-blue-600 shadow-md scale-[1.01]"
              : "bg-white/50 dark:bg-white/5 border-black/5 dark:border-white/10 hover:border-blue-500/40"
          }`}
        >
          <div className="flex items-center justify-center gap-1 text-blue-600 dark:text-blue-400 mb-0.5">
            <Globe className="w-3.5 h-3.5" />
            <span className="text-[11px] font-bold truncate">Todas Juntas</span>
          </div>
          <div className="text-base font-black text-[#0f2e1f] dark:text-[#d8f3dc]">
            8 Sedes
          </div>
          <div className="text-[10px] text-[#5a7a68] dark:text-[#8fcc9e] truncate">Maracaibo Eco</div>
        </div>
      </div>

      {/* RENDERIZADO DE LAS 3 GRÁFICAS SEGÚN LA PESTAÑA */}
      <div className="space-y-6">
        {/* 1. GRÁFICO PERSONAL (TU PROGRESO INDIVIDUAL) */}
        {(activeTab === "personal" || activeTab === "all") && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <PersonalProgressCharts
              userKg={userKg}
              streak={streak}
              userPoints={userPoints}
              dbRecyclingByDay={dbRecyclingByDay}
              dbPointsByDay={dbPointsByDay}
            />
          </motion.div>
        )}

        {/* 2. GRÁFICO GENERAL (TODOS LOS USUARIOS) POR UNIVERSIDAD (SEGÚN LA CUENTA) */}
        {(activeTab === "university_users" || activeTab === "all") && statsData && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <UniversityUsersChart
              usersByUniversity={statsData.universityUsersMap}
              accountUniversityCode={activeUniversity.code}
              selectedUniversityCode={selectedUniCode}
              onUniversityChange={(code) => setSelectedUniCode(code)}
            />
          </motion.div>
        )}

        {/* 3. GRÁFICO DE TODAS LAS UNIVERSIDADES JUNTAS */}
        {(activeTab === "all_universities" || activeTab === "all") && statsData && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <AllUniversitiesChart
              universities={statsData.universitiesAggregate}
              accountUniversityCode={activeUniversity.code}
              onSelectUniversity={handleSelectUniInChart}
            />
          </motion.div>
        )}
      </div>
    </GlassCard>
  );
}
