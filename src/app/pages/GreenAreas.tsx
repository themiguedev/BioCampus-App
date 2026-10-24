import { useState, useEffect, useRef } from "react";
import { GlassCard } from "../components/GlassCard";
import { Button } from "../components/ui/button";
import { EmptyState } from "../components/EmptyState";
import { Droplets, Trash2, Sparkles, ShieldAlert } from "lucide-react";
import { motion } from "motion/react";
import confetti from "canvas-confetti";
import { toast } from "sonner";
import { supabase, recordLifetimeXp, cacheProfileLocally } from "../../lib/supabase";
import { incrementQuestProgress } from "../../lib/quests";
import { playEcoActionSound } from "../../lib/audio";
import { EcoTooltip } from "../components/EcoTooltip";
import { PdfExportButton } from "../components/PdfExportButton";

type ActionType = "water" | "clean";

interface GreenAction {
  id: string;
  type: ActionType;
  xp: number;
  date: string;
  description: string;
}

const MAX_DAILY_GREEN = 3;

const actions = [
  { type: "water" as ActionType, icon: Droplets, label: "Regar Plantas", emoji: "💧", color: "from-[#3b82f6] to-[#2563eb]", xp: 60 },
  { type: "clean" as ActionType, icon: Trash2,   label: "Limpiar Zona",  emoji: "🧹", color: "from-[#f59e0b] to-[#d97706]", xp: 80 },
];

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.2 } },
};
const cardItem = {
  hidden: { opacity: 0, scale: 0.88, y: 18 },
  show:   { opacity: 1, scale: 1,    y: 0, transition: { type: "spring", stiffness: 240, damping: 18 } },
};

function getTodayKey() {
  const today = new Date();
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
}

export function GreenAreas() {
  const greenContainerRef = useRef<HTMLDivElement>(null);
  const [selectedAction, setSelectedAction] = useState<ActionType | null>(null);
  const [userId, setUserId] = useState<string>("guest");
  const [dailyCount, setDailyCount] = useState<number>(0);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [history, setHistory] = useState<GreenAction[]>([
    { id: "1", type: "water", xp: 60, date: "Hace 3 horas", description: "Riego de plantas en Jardín A" },
    { id: "2", type: "clean", xp: 80, date: "Ayer",         description: "Limpieza de zona verde principal" },
  ]);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    async function initLimit() {
      let uid = "guest";
      if (import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_URL !== "YOUR_SUPABASE_URL") {
        try {
          const { data: { user } } = await supabase.auth.getUser();
          if (user) uid = user.id;
        } catch (e) {}
      }
      setUserId(uid);

      const todayKey = getTodayKey();
      const stored = localStorage.getItem(`biocampus_green_count_${uid}_${todayKey}`);
      if (stored) {
        setDailyCount(parseInt(stored, 10) || 0);
      }

      const storedHistory = localStorage.getItem(`biocampus_green_history_${uid}`);
      if (storedHistory) {
        try {
          const parsed = JSON.parse(storedHistory);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setHistory(parsed);
          }
        } catch (e) {}
      }
    }
    initLimit();
  }, []);

  const isLimitReached = dailyCount >= MAX_DAILY_GREEN;

  const handleAction = async () => {
    if (!selectedAction || isSubmitting || isLimitReached) return;
    if (dailyCount >= MAX_DAILY_GREEN) {
      toast.error(`Límite diario alcanzado ⚠️`, {
        id: "biocampus-green-toast",
        description: `Solo puedes realizar un máximo de ${MAX_DAILY_GREEN} acciones de áreas verdes por día. ¡Vuelve mañana!`,
      });
      return;
    }

    setIsSubmitting(true);
    const chosenAction = selectedAction;

    try {
      const found = actions.find((a) => a.type === chosenAction)!;
      confetti({ particleCount: 150, spread: 80, origin: { y: 0.6 }, colors: ["#2d7a4f", "#52b788", "#8fcc9e", "#b7e4c7"] });

      let updatedPoints = false;
      if (import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_URL !== "YOUR_SUPABASE_URL") {
        try {
          const { data: { user } } = await supabase.auth.getUser();
          if (user) {
            const { data: profile } = await supabase
              .from("profiles")
              .select("points")
              .eq("id", user.id)
              .single();

            if (profile) {
              const newPoints = (profile.points || 0) + found.xp;
              recordLifetimeXp(user.id, newPoints);
              localStorage.setItem("biocampus_user_points", String(newPoints));
              cacheProfileLocally({ ...profile, points: newPoints }, user.id);
              await supabase.from("profiles").update({
                points: newPoints,
              }).eq("id", user.id);
              updatedPoints = true;
            }
          }
        } catch (err) {
          console.error("Error al actualizar puntos de área verde en Supabase:", err);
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
      localStorage.setItem(`biocampus_green_count_${userId}_${todayKey}`, String(newCount));
      incrementQuestProgress("green");
      playEcoActionSound();

      const remaining = MAX_DAILY_GREEN - newCount;
      toast.success(`¡Acción registrada con éxito! 🌿`, {
        id: "biocampus-green-toast",
        description: remaining > 0
          ? `Te quedan ${remaining} acción${remaining === 1 ? "" : "es"} disponible${remaining === 1 ? "" : "s"} hoy.`
          : `Has completado el límite diario (${MAX_DAILY_GREEN}/${MAX_DAILY_GREEN}). ¡Gracias por cuidar el campus!`,
      });

      const newHistoryItem: GreenAction = {
        id: Date.now().toString(),
        type: chosenAction,
        xp: found.xp,
        date: "Ahora",
        description: `${found.label} en ${chosenAction === "water" ? "Jardín B" : "Zona recreativa"}`,
      };
      const updatedHistory = [newHistoryItem, ...history];
      setHistory(updatedHistory);
      try {
        localStorage.setItem(`biocampus_green_history_${userId}`, JSON.stringify(updatedHistory.slice(0, 30)));
      } catch (e) {}

      setSelectedAction(null);
    } catch (err) {
      console.error("Error en handleAction:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div ref={greenContainerRef} className="space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-3xl font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">Áreas Verdes 🌳</h1>
            <EcoTooltip
              title="Cuidado de Áreas Verdes"
              position="bottom"
              align="start"
              icon="info"
              content="Realiza acciones de mantenimiento como regar jardines (+60 XP) o limpiar zonas verdes (+80 XP) en URBE. Existe un límite diario de 3 acciones para fomentar el cuidado constante."
            />
          </div>
          <p className="text-[#5a7a68] dark:text-[#8fcc9e] mt-1">Cuida las zonas verdes del campus</p>
        </div>
        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <PdfExportButton
            targetRef={greenContainerRef}
            title="Reporte de Gestión de Áreas Verdes"
            subtitle="Registro de Riego, Limpieza y Mantenimiento Ecológico del Campus"
            fileName="Reporte_Areas_Verdes"
            metadata={[
              { label: "Acciones Hoy", value: `${dailyCount}/${MAX_DAILY_GREEN}` },
              { label: "Historial Registrado", value: `${history.length} actividades` },
            ]}
            variant="button"
            size="sm"
            label="Reporte PDF"
          />
          <EcoTooltip
            title="Límite Diario de Acciones"
            position="bottom"
            align="end"
            icon="help"
            content={`Puedes registrar hasta ${MAX_DAILY_GREEN} acciones ecológicas por día en jardines y áreas verdes. Al medianoche se reinicia tu cupo diario.`}
          />
          <div className={`px-3 py-1.5 rounded-full text-xs font-bold border whitespace-nowrap shrink-0 ${
            isLimitReached
              ? "bg-amber-500/10 text-amber-600 border-amber-500/30"
              : "bg-[#2d7a4f]/10 text-[#2d7a4f] dark:text-[#52b788] border-[#52b788]/30"
          }`}>
            Diario: {dailyCount}/{MAX_DAILY_GREEN}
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
                Has alcanzado el límite máximo diario ({MAX_DAILY_GREEN} acciones en áreas verdes). Podrás registrar más actividades mañana. ¡Gracias por tu aporte!
              </p>
            </div>
          </GlassCard>
        </motion.div>
      )}

      {/* Action cards */}
      <motion.div className="grid grid-cols-2 gap-4" variants={container} initial="hidden" animate="show">
        {actions.map((action) => {
          const isSelected = selectedAction === action.type;
          return (
            <motion.div key={action.type} variants={cardItem}>
              <motion.div whileTap={{ scale: isLimitReached ? 1 : 0.96 }} whileHover={{ y: isLimitReached ? 0 : -2 }}>
                <GlassCard
                  onClick={() => {
                    if (isLimitReached) {
                      toast.error("Límite diario alcanzado", {
                        description: `Ya completaste tus ${MAX_DAILY_GREEN} acciones de áreas verdes por hoy.`,
                      });
                      return;
                    }
                    setSelectedAction(action.type);
                  }}
                  className={`p-6 cursor-pointer transition-all ${
                    isSelected ? "ring-4 ring-[#2d7a4f] dark:ring-[#52b788] scale-105" : ""
                  } ${isLimitReached ? "opacity-60 cursor-not-allowed" : ""}`}
                >
                  <motion.div
                    animate={isSelected ? { rotate: [0, -12, 12, 0], scale: [1, 1.15, 1] } : {}}
                    transition={{ duration: 0.4 }}
                    className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${action.color} flex items-center justify-center text-3xl mb-3 shadow-lg mx-auto`}
                  >
                    {action.emoji}
                  </motion.div>
                  <h3 className="text-center font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">{action.label}</h3>
                  <p className="text-center text-xs text-[#5a7a68] dark:text-[#8fcc9e] mt-1">+{action.xp} XP</p>
                </GlassCard>
              </motion.div>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Register button */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}>
        <motion.div
          animate={selectedAction && !isLimitReached ? { scale: [1, 1.02, 1] } : {}}
          transition={{ repeat: selectedAction && !isLimitReached ? Infinity : 0, duration: 1.4, ease: "easeInOut" }}
        >
          <Button
            onClick={handleAction}
            disabled={isLimitReached || !selectedAction || isSubmitting}
            className={`w-full h-14 rounded-xl font-bold shadow-lg transition-all flex items-center justify-center gap-2 ${
              isLimitReached
                ? "bg-gray-400 dark:bg-gray-750 text-gray-200 dark:text-gray-400 cursor-not-allowed opacity-60 pointer-events-none"
                : "bg-gradient-to-r from-[#2d7a4f] to-[#52b788] hover:from-[#1f5a38] hover:to-[#2d7a4f] text-white disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
            }`}
          >
            {isLimitReached ? (
              <>
                <ShieldAlert className="mr-1 h-5 w-5" />
                <span>Límite diario alcanzado ({MAX_DAILY_GREEN}/{MAX_DAILY_GREEN})</span>
              </>
            ) : isSubmitting ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-1" />
                <span>Registrando acción...</span>
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-5 w-5" />
                <span>Registrar Acción</span>
              </>
            )}
          </Button>
        </motion.div>
      </motion.div>

      {/* History */}
      <div>
        <motion.h2
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.55 }}
          className="text-xl font-bold text-[#0f2e1f] dark:text-[#d8f3dc] mb-4"
        >
          Historial de Cuidado
        </motion.h2>
        {history.length === 0 ? (
          <EmptyState
            emoji="🌿"
            title="Sin acciones registradas"
            body="Selecciona regar o limpiar arriba y registra tu primera acción verde para ganar XP."
          />
        ) : (
        <div className="space-y-3">
          {history.map((action, i) => {
            const details = actions.find((a) => a.type === action.type);
            return (
              <motion.div
                key={action.id}
                initial={{ opacity: 0, x: -22 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6 + i * 0.1, type: "spring", stiffness: 200 }}
              >
                <GlassCard className="p-4">
                  <div className="flex items-start gap-3">
                    <span className="text-3xl">{details?.emoji}</span>
                    <div className="flex-1">
                      <h3 className="font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">{action.description}</h3>
                      <p className="text-xs text-[#5a7a68] dark:text-[#8fcc9e] mt-1">{action.date}</p>
                    </div>
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.65 + i * 0.1, type: "spring" }}
                      className="font-bold text-[#2d7a4f] dark:text-[#52b788]"
                    >
                      +{action.xp} XP
                    </motion.div>
                  </div>
                </GlassCard>
              </motion.div>
            );
          })}
        </div>
        )}
      </div>

      {/* Tip */}
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.85 }}>
        <GlassCard className="p-6 bg-gradient-to-br from-[#52b788]/10 to-[#2d7a4f]/10">
          <h3 className="font-bold text-[#0f2e1f] dark:text-[#d8f3dc] mb-2">💡 Consejo</h3>
          <p className="text-sm text-[#5a7a68] dark:text-[#8fcc9e]">
            Las plantas del campus necesitan agua especialmente en la mañana. ¡Cada gota cuenta para mantener nuestro campus verde!
          </p>
        </GlassCard>
      </motion.div>
    </div>
  );
}

