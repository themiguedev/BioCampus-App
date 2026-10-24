import { useState, useEffect, useRef } from "react";
import { GlassCard } from "../components/GlassCard";
import { Button } from "../components/ui/button";
import { EmptyState } from "../components/EmptyState";
import { Droplet, FileText, Wine, Apple, Sparkles, ShieldAlert, BookOpen, ChevronDown, ChevronUp, MapPin, Info, Map } from "lucide-react";
import { motion } from "motion/react";
import confetti from "canvas-confetti";
import { toast } from "sonner";
import { supabase, recordLifetimeXp, cacheProfileLocally } from "../../lib/supabase";
import { incrementQuestProgress } from "../../lib/quests";
import { playEcoActionSound } from "../../lib/audio";
import { EcoTooltip } from "../components/EcoTooltip";
import { RecyclingMapModal } from "../components/RecyclingMapModal";
import { RecyclingChartsSection } from "../components/RecyclingChartsSection";
import { PdfExportButton } from "../components/PdfExportButton";
import {
  getUserUniversity,
  getUniversity,
  UniversityInfo,
} from "../../lib/universities";

type WasteType = "plastic" | "paper" | "glass" | "organic";

interface RecyclingAction {
  id: string;
  type: WasteType;
  xp: number;
  date: string;
}

const MAX_DAILY_RECYCLE = 5;

const wasteTypes = [
  { type: "plastic" as WasteType, icon: Droplet,   label: "Plástico", emoji: "🧴", color: "from-[#3b82f6] to-[#2563eb]", xp: 50 },
  { type: "paper"   as WasteType, icon: FileText,   label: "Papel",    emoji: "📄", color: "from-[#f59e0b] to-[#d97706]", xp: 50 },
  { type: "glass"   as WasteType, icon: Wine,       label: "Vidrio",   emoji: "🫙", color: "from-[#10b981] to-[#059669]", xp: 75 },
  { type: "organic" as WasteType, icon: Apple,      label: "Orgánico", emoji: "🍎", color: "from-[#8b5cf6] to-[#7c3aed]", xp: 50 },
];

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.2 } },
};
const cardItem = {
  hidden: { opacity: 0, scale: 0.88, y: 18 },
  show:   { opacity: 1, scale: 1,    y: 0, transition: { type: "spring", stiffness: 240, damping: 18 } },
};

function getTodayKey() {
  const today = new Date();
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
}

function formatRelativeTime(dateStr?: string): string {
  if (!dateStr) return "Recientemente";
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / (1000 * 60));
  if (mins < 1) return "Ahora";
  if (mins < 60) return `Hace ${mins} min`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `Hace ${hours} h`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "Ayer";
  return `Hace ${days} días`;
}

export function Recycling() {
  const recyclingPageRef = useRef<HTMLDivElement>(null);
  const [selectedType, setSelectedType] = useState<WasteType | null>(null);
  const [showGuide, setShowGuide] = useState<boolean>(true);
  const [showMapModal, setShowMapModal] = useState<boolean>(false);
  const [userId, setUserId] = useState<string>("guest");
  const [userName, setUserName] = useState<string>("Estudiante BioCampus");
  const [userEmail, setUserEmail] = useState<string>("estudiante@biocampus.edu.ve");
  const [userLevel, setUserLevel] = useState<number>(1);
  const [userUniversity, setUserUniversityState] = useState<UniversityInfo>(() => getUserUniversity());
  const [streak, setStreak] = useState<number>(3);
  const [dailyCount, setDailyCount] = useState<number>(0);
  const [history, setHistory] = useState<RecyclingAction[]>([
    { id: "1", type: "plastic", xp: 50, date: "Hace 2 horas" },
    { id: "2", type: "paper",   xp: 50, date: "Ayer" },
    { id: "3", type: "glass",   xp: 75, date: "Hace 2 días" },
  ]);

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  useEffect(() => {
    const handleUniChanged = () => {
      setUserUniversityState(getUserUniversity());
    };
    window.addEventListener("biocampus_university_changed", handleUniChanged);
    return () => window.removeEventListener("biocampus_university_changed", handleUniChanged);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    async function initLimit() {
      let uid = "guest";
      if (import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_URL !== "YOUR_SUPABASE_URL") {
        try {
          const { data: { user } } = await supabase.auth.getUser();
          if (user) {
            uid = user.id;
            if (user.email) setUserEmail(user.email);
            
            const { data: prof } = await supabase
              .from("profiles")
              .select("full_name, email, level, points, university")
              .eq("id", user.id)
              .single();

            if (prof) {
              if (prof.full_name) setUserName(prof.full_name);
              if (prof.email) setUserEmail(prof.email);
              if (prof.level) setUserLevel(prof.level);
              if (prof.university) setUserUniversityState(getUniversity(prof.university));
            }

            const { data: logs } = await supabase
              .from("recycling_logs")
              .select("id, material_type, points_earned, created_at")
              .eq("user_id", user.id)
              .order("created_at", { ascending: false })
              .limit(50);

            if (logs && logs.length > 0) {
              setHistory(
                logs.map((log) => ({
                  id: log.id,
                  type: (log.material_type || "plastic") as WasteType,
                  xp: log.points_earned || 50,
                  date: formatRelativeTime(log.created_at),
                  rawDate: log.created_at,
                }))
              );
            }
          }
        } catch (e) {}
      }
      setUserId(uid);

      const todayKey = getTodayKey();
      const stored = localStorage.getItem(`biocampus_recycle_count_${uid}_${todayKey}`);
      if (stored) {
        setDailyCount(parseInt(stored, 10) || 0);
      }
    }
    initLimit();
  }, []);

  const isLimitReached = dailyCount >= MAX_DAILY_RECYCLE;

  const handleRecycle = async () => {
    if (!selectedType || isSubmitting || isLimitReached) return;
    if (dailyCount >= MAX_DAILY_RECYCLE) {
      toast.error(`Límite diario alcanzado ⚠️`, {
        id: "biocampus-recycle-toast",
        description: `Solo puedes registrar un máximo de ${MAX_DAILY_RECYCLE} reciclajes por día. ¡Vuelve mañana!`,
      });
      return;
    }

    setIsSubmitting(true);
    const chosenType = selectedType;

    try {
      const found = wasteTypes.find((t) => t.type === chosenType)!;
      confetti({
        particleCount: 120,
        spread: 70,
        origin: { y: 0.6 },
        colors: ["#2d7a4f", "#52b788", "#8fcc9e", "#b7e4c7"],
      });

      let insertedLogId = Date.now().toString();
      let updatedPoints = false;
      if (import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_URL !== "YOUR_SUPABASE_URL") {
        try {
          const { data: { user } } = await supabase.auth.getUser();
          if (user) {
            const { data: logRes } = await supabase.from("recycling_logs").insert({
              user_id: user.id,
              material_type: chosenType,
              weight_kg: 0.5,
              points_earned: found.xp,
            }).select("id").single();

            if (logRes?.id) insertedLogId = logRes.id;

            const { data: profile } = await supabase
              .from("profiles")
              .select("points, kg_recycled")
              .eq("id", user.id)
              .single();

            if (profile) {
              const newPoints = (profile.points || 0) + found.xp;
              const newKg = Number(((profile.kg_recycled || 0) + 0.5).toFixed(2));
              recordLifetimeXp(user.id, newPoints);
              localStorage.setItem("biocampus_user_points", String(newPoints));
              cacheProfileLocally({ ...profile, points: newPoints, kg_recycled: newKg }, user.id);
              await supabase.from("profiles").update({
                points: newPoints,
                kg_recycled: newKg,
              }).eq("id", user.id);
              updatedPoints = true;
            }
          }
        } catch (err) {
          console.error("Error al guardar reciclaje en Supabase:", err);
        }
      }

      if (!updatedPoints) {
        const currentPts = parseInt(localStorage.getItem("biocampus_user_points") || "750", 10);
        const newPoints = currentPts + found.xp;
        localStorage.setItem("biocampus_user_points", String(newPoints));
        recordLifetimeXp(null, newPoints);
      }

      const newCount = dailyCount + 1;
      setDailyCount(newCount);
      const todayKey = getTodayKey();
      localStorage.setItem(`biocampus_recycle_count_${userId}_${todayKey}`, String(newCount));
      incrementQuestProgress("recycling");
      playEcoActionSound();

      const remaining = MAX_DAILY_RECYCLE - newCount;
      toast.success(`¡Reciclaje registrado con éxito! 🎉`, {
        id: "biocampus-recycle-toast",
        description: remaining > 0 
          ? `Te quedan ${remaining} registro${remaining === 1 ? "" : "s"} disponible${remaining === 1 ? "" : "s"} hoy.`
          : `Has completado el límite diario (${MAX_DAILY_RECYCLE}/${MAX_DAILY_RECYCLE}). ¡Excelente trabajo!`,
      });

      setHistory((prev) => [{ id: insertedLogId, type: chosenType, xp: found.xp, date: "Ahora" }, ...prev]);
      setSelectedType(null);
    } catch (err) {
      console.error("Error en handleRecycle:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div ref={recyclingPageRef} className="space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="flex items-center justify-between gap-2 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">Reciclaje ♻️</h1>
          <p className="text-[#5a7a68] dark:text-[#8fcc9e] mt-1">Selecciona el tipo de material</p>
        </div>
        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <PdfExportButton
            targetRef={recyclingPageRef}
            title="Reporte General de Reciclaje BioCampus"
            subtitle={`Gestión de Residuos Sólidos · Campus ${userUniversity.shortName}`}
            fileName="Reporte_General_Reciclaje"
            metadata={[
              { label: "Estudiante", value: userName },
              { label: "Registros Hoy", value: `${dailyCount}/${MAX_DAILY_RECYCLE}` },
              { label: "Universidad", value: userUniversity.name },
            ]}
            variant="button"
            size="sm"
            label="Reporte PDF"
          />
          <EcoTooltip
            title="Límite y Puntos de Reciclaje"
            position="bottom"
            align="end"
            icon="info"
            content={`Puedes registrar hasta ${MAX_DAILY_RECYCLE} reciclajes diarios en los contenedores correspondientes de ${userUniversity.shortName}. Cada tipo otorga puntos XP y aporta al ranking ecológico.`}
          />
          <div className={`px-3 py-1.5 rounded-full text-xs font-bold border whitespace-nowrap shrink-0 ${
            isLimitReached
              ? "bg-amber-500/10 text-amber-600 border-amber-500/30"
              : "bg-[#2d7a4f]/10 text-[#2d7a4f] dark:text-[#52b788] border-[#52b788]/30"
          }`}>
            Diario: {dailyCount}/{MAX_DAILY_RECYCLE}
          </div>
        </div>
      </motion.div>

      {/* Limit alert banner if reached */}
      {isLimitReached && (
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
          <GlassCard className="p-4 bg-amber-500/10 border-amber-500/30">
            <div className="flex items-center gap-3 text-amber-700 dark:text-amber-300">
              <ShieldAlert className="h-5 w-5 flex-shrink-0" />
              <p className="text-xs font-medium">
                Has alcanzado el límite máximo diario ({MAX_DAILY_RECYCLE} reciclajes). Podrás registrar más materiales mañana. ¡Gracias por contribuir!
              </p>
            </div>
          </GlassCard>
        </motion.div>
      )}

      {/* Waste type grid */}
      <motion.div className="grid grid-cols-2 gap-4" variants={container} initial="hidden" animate="show">
        {wasteTypes.map((waste) => {
          const isSelected = selectedType === waste.type;
          return (
            <motion.div key={waste.type} variants={cardItem}>
              <motion.div whileTap={{ scale: isLimitReached ? 1 : 0.96 }} whileHover={{ y: isLimitReached ? 0 : -2 }}>
                <GlassCard
                  onClick={() => {
                    if (isLimitReached) {
                      toast.error("Límite diario alcanzado", {
                        description: `Ya completaste tus ${MAX_DAILY_RECYCLE} registros de reciclaje por hoy.`,
                      });
                      return;
                    }
                    setSelectedType(waste.type);
                  }}
                  className={`p-6 transition-all cursor-pointer ${
                    isSelected ? "ring-4 ring-[#2d7a4f] dark:ring-[#52b788] scale-105" : ""
                  } ${isLimitReached ? "opacity-60 cursor-not-allowed" : ""}`}
                >
                  <motion.div
                    animate={isSelected ? { rotate: [0, -12, 12, 0], scale: [1, 1.15, 1] } : {}}
                    transition={{ duration: 0.4 }}
                    className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${waste.color} flex items-center justify-center text-3xl mb-3 shadow-lg mx-auto`}
                  >
                    {waste.emoji}
                  </motion.div>
                  <h3 className="text-center font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">{waste.label}</h3>
                  <p className="text-center text-xs text-[#5a7a68] dark:text-[#8fcc9e] mt-1">+{waste.xp} XP</p>
                </GlassCard>
              </motion.div>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Register button */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <motion.div
          animate={selectedType && !isLimitReached ? { scale: [1, 1.02, 1] } : {}}
          transition={{ repeat: selectedType && !isLimitReached ? Infinity : 0, duration: 1.4, ease: "easeInOut" }}
        >
          <Button
            onClick={handleRecycle}
            disabled={isLimitReached || !selectedType || isSubmitting}
            className={`w-full h-14 rounded-xl font-bold shadow-lg transition-all flex items-center justify-center gap-2 ${
              isLimitReached
                ? "bg-gray-400 dark:bg-gray-750 text-gray-200 dark:text-gray-400 cursor-not-allowed opacity-60 pointer-events-none"
                : "bg-gradient-to-r from-[#2d7a4f] to-[#52b788] hover:from-[#1f5a38] hover:to-[#2d7a4f] text-white disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
            }`}
          >
            {isLimitReached ? (
              <>
                <ShieldAlert className="mr-1 h-5 w-5" />
                <span>Límite diario alcanzado ({MAX_DAILY_RECYCLE}/{MAX_DAILY_RECYCLE})</span>
              </>
            ) : isSubmitting ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-1" />
                <span>Registrando aporte...</span>
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-5 w-5" />
                <span>Registrar Reciclaje</span>
              </>
            )}
          </Button>
        </motion.div>
      </motion.div>

      {/* Botón Acceso Rápido al Croquis del Campus */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.51 }}
      >
        <button
          type="button"
          onClick={() => setShowMapModal(true)}
          className="w-full p-3.5 sm:p-4 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-[#2d7a4f]/15 to-teal-500/10 hover:from-emerald-500/20 hover:to-teal-500/20 border-2 border-[#52b788]/40 dark:border-[#52b788]/30 flex items-center justify-between gap-3 text-left transition-all shadow-sm group active:scale-[0.99]"
        >
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#2d7a4f] to-[#52b788] flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform shrink-0">
              <Map className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-[#0f2e1f] dark:text-[#d8f3dc] text-sm sm:text-base leading-tight">
                  Croquis de Puntos de Reciclaje
                </span>
                <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-[#2d7a4f] text-white shrink-0">
                  Campus {userUniversity.shortName}
                </span>
              </div>
              <p className="text-xs text-[#5a7a68] dark:text-[#8fcc9e] mt-0.5">
                Ver mapa con los puntos y contenedores resaltados
              </p>
            </div>
          </div>
          <div className="px-3 py-2 rounded-xl bg-[#2d7a4f] text-white font-bold text-xs flex items-center gap-1 shrink-0 shadow-sm group-hover:bg-[#1f5a38] transition-colors">
            <span>Abrir mapa 🗺️</span>
          </div>
        </button>
      </motion.div>

      {/* Guía de Puntos de Reciclaje Universitarios */}
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.52 }}>
        <GlassCard className="p-5 border-[#52b788]/30 overflow-hidden">
          <div 
            onClick={() => setShowGuide(!showGuide)}
            className="flex items-center justify-between cursor-pointer select-none"
          >
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-[#2d7a4f]/15 text-[#2d7a4f] dark:text-[#52b788]">
                <BookOpen className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-bold text-[#0f2e1f] dark:text-[#d8f3dc] text-sm sm:text-base">
                  Guía de Puntos de Reciclaje Campus {userUniversity.shortName} ♻️
                </h3>
                <p className="text-xs text-[#5a7a68] dark:text-[#8fcc9e]">
                  Uso correcto y clasificación por color de contenedor
                </p>
              </div>
            </div>
            <button className="p-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 text-[#5a7a68] dark:text-[#8fcc9e]">
              {showGuide ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
            </button>
          </div>

          {showGuide && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} transition={{ duration: 0.3 }} className="mt-4 pt-4 border-t border-black/10 dark:border-white/10 space-y-4">
              
              {/* Pasos de uso */}
              <div>
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#2d7a4f] dark:text-[#52b788] mb-2.5 flex items-center gap-1.5">
                  <MapPin className="h-4 w-4" /> ¿Cómo utilizar los puntos de reciclaje?
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-white/40 dark:bg-white/5 border border-white/20 flex items-start gap-2">
                    <span className="font-bold text-[#52b788] bg-[#52b788]/20 px-2 py-0.5 rounded-full">1</span>
                    <div className="flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <p className="font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">Localiza el punto</p>
                        <button
                          type="button"
                          onClick={() => setShowMapModal(true)}
                          className="text-[10px] font-bold text-[#2d7a4f] dark:text-[#52b788] hover:underline flex items-center gap-1 bg-[#52b788]/15 px-2 py-0.5 rounded-full"
                        >
                          <Map className="h-3 w-3" /> Ver croquis 🗺️
                        </button>
                      </div>
                      <p className="text-[#5a7a68] dark:text-[#8fcc9e] text-[11px]">Encuentra los contenedores en Biblioteca, Cafetería o Bloques A/B/C.</p>
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white/40 dark:bg-white/5 border border-white/20 flex items-start gap-2">
                    <span className="font-bold text-[#52b788] bg-[#52b788]/20 px-2 py-0.5 rounded-full">2</span>
                    <div>
                      <p className="font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">Prepara el residuo</p>
                      <p className="text-[#5a7a68] dark:text-[#8fcc9e] text-[11px]">Vacía líquidos y remueve grasa excesiva de los envases.</p>
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white/40 dark:bg-white/5 border border-white/20 flex items-start gap-2">
                    <span className="font-bold text-[#52b788] bg-[#52b788]/20 px-2 py-0.5 rounded-full">3</span>
                    <div>
                      <p className="font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">Deposita según color</p>
                      <p className="text-[#5a7a68] dark:text-[#8fcc9e] text-[11px]">Introduce el material exclusivamente en su contenedor indicado.</p>
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white/40 dark:bg-white/5 border border-white/20 flex items-start gap-2">
                    <span className="font-bold text-[#52b788] bg-[#52b788]/20 px-2 py-0.5 rounded-full">4</span>
                    <div>
                      <p className="font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">Registra y Gana XP</p>
                      <p className="text-[#5a7a68] dark:text-[#8fcc9e] text-[11px]">Selecciona la categoría en la app y presiona 'Registrar Reciclaje'.</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Clasificación por colores */}
              <div>
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#2d7a4f] dark:text-[#52b788] mb-2.5 flex items-center gap-1.5">
                  <Info className="h-4 w-4" /> Clasificación por Color de Contenedor
                </h4>
                <div className="space-y-2 text-xs">
                  
                  {/* Azul - Plástico */}
                  <div className="p-3 rounded-2xl bg-blue-500/10 border border-blue-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-blue-500 flex items-center justify-center text-white font-bold text-base shadow">
                        🧴
                      </div>
                      <div>
                        <p className="font-bold text-blue-900 dark:text-blue-300">Contenedor Azul · Plásticos y Envases</p>
                        <p className="text-blue-700 dark:text-blue-400 text-[11px]">Botellas PET de agua/jugos, tapas, vasos plásticos descartables limpios.</p>
                      </div>
                    </div>
                    <span className="text-[10px] font-semibold bg-blue-500/20 text-blue-800 dark:text-blue-200 px-2.5 py-1 rounded-full self-start sm:self-auto whitespace-nowrap shrink-0 inline-flex items-center">
                      50 XP / registro
                    </span>
                  </div>

                  {/* Amarillo - Papel */}
                  <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-amber-500 flex items-center justify-center text-white font-bold text-base shadow">
                        📄
                      </div>
                      <div>
                        <p className="font-bold text-amber-900 dark:text-amber-300">Contenedor Amarillo / Blanco · Papel y Cartón</p>
                        <p className="text-amber-700 dark:text-amber-400 text-[11px]">Hojas examen, fotocopias, carpetas de cartón, cuadernos sin espiral metálico.</p>
                      </div>
                    </div>
                    <span className="text-[10px] font-semibold bg-amber-500/20 text-amber-800 dark:text-amber-200 px-2.5 py-1 rounded-full self-start sm:self-auto whitespace-nowrap shrink-0 inline-flex items-center">
                      50 XP / registro
                    </span>
                  </div>

                  {/* Verde - Vidrio */}
                  <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-emerald-500 flex items-center justify-center text-white font-bold text-base shadow">
                        🫙
                      </div>
                      <div>
                        <p className="font-bold text-emerald-900 dark:text-emerald-300">Contenedor Verde · Vidrio</p>
                        <p className="text-emerald-700 dark:text-emerald-400 text-[11px]">Botellas de vidrio y frascos de alimento enjuagados (sin tapas metálicas).</p>
                      </div>
                    </div>
                    <span className="text-[10px] font-semibold bg-emerald-500/20 text-emerald-800 dark:text-emerald-200 px-2.5 py-1 rounded-full self-start sm:self-auto whitespace-nowrap shrink-0 inline-flex items-center">
                      75 XP / registro
                    </span>
                  </div>

                  {/* Morado/Marrón - Orgánico */}
                  <div className="p-3 rounded-2xl bg-purple-500/10 border border-purple-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-purple-500 flex items-center justify-center text-white font-bold text-base shadow">
                        🍎
                      </div>
                      <div>
                        <p className="font-bold text-purple-900 dark:text-purple-300">Contenedor Marrón / Gris · Orgánicos</p>
                        <p className="text-purple-700 dark:text-purple-400 text-[11px]">Cáscaras de frutas, borra de café, restos de verduras y residuos biodegradables.</p>
                      </div>
                    </div>
                    <span className="text-[10px] font-semibold bg-purple-500/20 text-purple-800 dark:text-purple-200 px-2.5 py-1 rounded-full self-start sm:self-auto whitespace-nowrap shrink-0 inline-flex items-center">
                      50 XP / registro
                    </span>
                  </div>

                </div>
              </div>

            </motion.div>
          )}
        </GlassCard>
      </motion.div>

      {/* Gráficas de Reciclaje (X = Día, Y = Cantidad) - [Reporte PDF deshabilitado temporalmente] */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.55 }}
      >
        <RecyclingChartsSection
          history={history}
          userId={userId}
          userName={userName}
          userEmail={userEmail}
          userLevel={userLevel}
          streak={streak}
          university={userUniversity}
        />
      </motion.div>

      {/* Modal Interactivo de Croquis del Campus Adaptado */}
      <RecyclingMapModal
        open={showMapModal}
        onClose={() => setShowMapModal(false)}
        initialUniversityCode={userUniversity.code}
        onSelectWasteType={(type) => {
          setSelectedType(type);
          const typeName = type === "plastic" ? "Plástico 🧴" : type === "paper" ? "Papel 📄" : type === "glass" ? "Vidrio 🫙" : "Orgánico 🍎";
          toast.success(`Seleccionaste ${typeName}`, {
            description: "Ahora presiona 'Registrar Reciclaje' para confirmar tu aporte.",
          });
        }}
      />
    </div>
  );
}

