import { useEffect, useState, useRef } from "react";
import { GlassCard } from "../components/GlassCard";
import { useNavigate } from "react-router";
import { Recycle, Trees, Trophy, ShoppingBag, Sparkles, Users, Camera, Flame, Target, CheckCircle2, ChevronRight, Gift, CloudRain, Gamepad2, GraduationCap } from "lucide-react";
import { motion } from "motion/react";
import { supabase, updateDailyStreak, getDailyStreak, getCachedProfileLocally, cacheProfileLocally, getLifetimeXp, recordLifetimeXp, addLifetimeXp } from "../../lib/supabase";
import { triggerHapticSelection, triggerHapticImpact, triggerHapticSuccess } from "../../lib/haptics";
import { triggerBadgeConfetti } from "../../lib/confetti";
import { LevelUpModal } from "../components/LevelUpModal";
import { DailyRewardModal } from "../components/DailyRewardModal";
import { getQuestProgress, isQuestClaimed, setQuestClaimed } from "../../lib/quests";
import { toast } from "sonner";
import { EcoTooltip } from "../components/EcoTooltip";
import { GreenMetricCard } from "../components/GreenMetricCard";
import { PersonalStatsCharts } from "../components/PersonalStatsCharts";
import { checkAndNotifyWeatherConditions, getCampusWeather, WeatherData } from "../../lib/weather";
import { getUserUniversity, getUniversity, UniversityInfo } from "../../lib/universities";

const container = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.09, delayChildren: 0.25 },
  },
};

const cardItem = {
  hidden: { opacity: 0, y: 24, scale: 0.93 },
  show:   { opacity: 1, y: 0,  scale: 1, transition: { type: "spring", stiffness: 220, damping: 18 } },
};

const modules = [
  { icon: Recycle,    title: "Recicla",      description: "Registra tu reciclaje",  path: "/app/recycling",   gradient: "from-[#52b788] to-[#2d7a4f]" },
  { icon: Trees,      title: "Áreas Verdes", description: "Cuida las plantas",      path: "/app/green-areas", gradient: "from-[#8fcc9e] to-[#52b788]" },
  { icon: Users,      title: "Comunidad",    description: "Valida reportes",        path: "/app/community",   gradient: "from-[#60b4d0] to-[#2d7a8a]" },
  { icon: Camera,     title: "Check-in Bloques", description: "Foto y presencia",   path: "/app/checkin",     gradient: "from-[#2d7a4f] to-[#163f28]" },
  { icon: Gamepad2,   title: "BioKids (Niños)", description: "Minijuegos ecológicos", path: "/app/kids",     gradient: "from-[#ec4899] to-[#8b5cf6]" },
  { icon: Trophy,     title: "Ranking",      description: "Ve tu posición",         path: "/app/ranking",     gradient: "from-[#ffd700] to-[#cd7f32]" },
  { icon: ShoppingBag,title: "Tienda",       description: "Compra cosméticos",      path: "/app/shop",        gradient: "from-[#52b788] to-[#2d7a4f]" },
  { icon: CloudRain,  title: "Clima Campus", description: "Pronóstico y alertas",   path: "/app/weather",     gradient: "from-[#3b82f6] to-[#1d4ed8]" },
];

function CountUp({ to }: { to: number }) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    let start = 0;
    const step = Math.ceil(to / 28) || 1;
    const id = setInterval(() => {
      start += step;
      if (start >= to) { setVal(to); clearInterval(id); }
      else setVal(start);
    }, 30);
    return () => clearInterval(id);
  }, [to]);
  return <>{val}</>;
}

interface QuestState {
  id: string;
  title: string;
  emoji: string;
  category: "recycling" | "green" | "checkin";
  target: number;
  xpReward: number;
  path: string;
}

const INITIAL_QUESTS: QuestState[] = [
  { id: "q_recycle", title: "Maestro del Reciclaje", emoji: "♻️", category: "recycling", target: 2, xpReward: 150, path: "/app/recycling" },
  { id: "q_green",   title: "Guardián de Áreas Verdes", emoji: "🌿", category: "green", target: 1, xpReward: 120, path: "/app/green-areas" },
  { id: "q_checkin", title: "Explorador URBE",       emoji: "📍", category: "checkin", target: 2, xpReward: 100, path: "/app/checkin" },
];

export function Dashboard() {
  const navigate = useNavigate();

  const [userName, setUserName]   = useState("Estudiante");
  const [userId, setUserId]       = useState<string | null>(null);
  const [userPoints, setUserPoints] = useState<number>(() => {
    const saved = localStorage.getItem("biocampus_user_points");
    return saved ? parseInt(saved, 10) : 750;
  });
  const [userKg, setUserKg]       = useState(14.5);
  const [streak, setStreak]       = useState(1);

  const [showDailyModal, setShowDailyModal] = useState(false);
  const [hasClaimedDailyReward, setHasClaimedDailyReward] = useState<boolean>(() => {
    const todayStr = new Date().toISOString().slice(0, 10);
    return localStorage.getItem(`biocampus_reward_claimed_${todayStr}`) === "true";
  });
  const [campusWeather, setCampusWeather] = useState<WeatherData | null>(null);
  const [userUniversity, setUserUniversity] = useState<UniversityInfo>(() => getUserUniversity(null));

  // Usar el XP acumulado histórico: nunca se reduce por compras en la tienda
  const lifetimeXP = getLifetimeXp(userId, userPoints);
  const userLevel = Math.max(1, Math.floor(lifetimeXP / 100));
  const currentXP = lifetimeXP % 100;
  const nextLevelXP = 100;
  const progressPercent = Math.min(100, (currentXP / nextLevelXP) * 100);

  const [levelUpModal, setLevelUpModal] = useState<{ open: boolean; level: number }>({ open: false, level: 1 });
  const prevLevelRef = useRef<number | null>(null);
  const initialLoadDoneRef = useRef<boolean>(false);

  const [claimedQuests, setClaimedQuests] = useState<Record<string, boolean>>(() => {
    const res: Record<string, boolean> = {};
    INITIAL_QUESTS.forEach((q) => {
      res[q.id] = isQuestClaimed(q.id);
    });
    return res;
  });

  const [barWidth, setBarWidth] = useState(0);

  useEffect(() => {
    // Si aún se está cargando la data inicial, NUNCA celebrar (evita falsos avisos al entrar y salir del inicio)
    if (!initialLoadDoneRef.current) {
      prevLevelRef.current = userLevel;
      return;
    }

    const lastCelebratedStr = localStorage.getItem("biocampus_last_celebrated_level");
    const lastCelebrated = lastCelebratedStr ? parseInt(lastCelebratedStr, 10) : userLevel;

    // Solo celebrar si la subida ocurrió activamente durante la sesión y supera el histórico
    if (prevLevelRef.current !== null && userLevel > prevLevelRef.current && userLevel > lastCelebrated) {
      localStorage.setItem("biocampus_last_celebrated_level", String(userLevel));
      setLevelUpModal({ open: true, level: userLevel });
    }
    prevLevelRef.current = userLevel;
  }, [userLevel]);

  useEffect(() => {
    async function fetchUserData() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        let currentStreakVal = 1;
        let finalPoints = userPoints;

        let profileData: any = null;

        if (user) {
          setUserId(user.id);
          // 1. Local cache fallback
          const cached = getCachedProfileLocally(user.id);
          if (cached) {
            if (cached.full_name) setUserName(cached.full_name.split(" ")[0]);
            if (cached.points !== undefined) {
              finalPoints = cached.points;
              setUserPoints(cached.points);
              localStorage.setItem("biocampus_user_points", String(cached.points));
              recordLifetimeXp(user.id, cached.points);
            }
            if (cached.kg_recycled !== undefined) setUserKg(cached.kg_recycled);
          }

          // 2. Fetch fresh profile
          const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single();
          if (profile) {
            profileData = profile;
            cacheProfileLocally(profile, user.id);
            if (profile.full_name) setUserName(profile.full_name.split(" ")[0]);
            if (profile.points !== undefined) {
              finalPoints = profile.points;
              setUserPoints(profile.points);
              localStorage.setItem("biocampus_user_points", String(profile.points));
              recordLifetimeXp(user.id, profile.points);
            }
            if (profile.kg_recycled !== undefined) setUserKg(profile.kg_recycled);
          }

          // 3. Update streak
          currentStreakVal = updateDailyStreak(user.id);
          setStreak(currentStreakVal);
        }

        // Calibrar el nivel usando XP histórico para que NUNCA decrezca por compras en la tienda
        const effectiveLifetime = getLifetimeXp(user?.id, finalPoints);
        const loadedLevel = Math.max(1, Math.floor(effectiveLifetime / 100));
        prevLevelRef.current = loadedLevel;
        const currentSavedCelebrated = parseInt(localStorage.getItem("biocampus_last_celebrated_level") || "0", 10);
        if (loadedLevel > currentSavedCelebrated) {
          localStorage.setItem("biocampus_last_celebrated_level", String(loadedLevel));
        }

        // Sincronizar nivel en profiles de Supabase si está desactualizado
        if (user && profileData && profileData.level !== loadedLevel) {
          supabase.from("profiles").update({ level: loadedLevel }).eq("id", user.id).then(() => {}).catch(() => {});
        }

        // Marcar carga inicial concluida para permitir futuras celebraciones en vivo
        initialLoadDoneRef.current = true;

        // Control de notificaciones y modal diario: mostrar máximo 1 vez al día de forma automática
        const todayStr = new Date().toISOString().slice(0, 10);
        const rewardClaimedKey = `biocampus_reward_claimed_${todayStr}`;
        const autoShownKey = `biocampus_reward_autoshown_${todayStr}`;
        const hasClaimedToday = localStorage.getItem(rewardClaimedKey) === "true";
        const hasBeenAutoShownToday = localStorage.getItem(autoShownKey) === "true";
        setHasClaimedDailyReward(hasClaimedToday);

        // Si el usuario sale y vuelve, no volver a mostrar el modal automáticamente hoy
        if (!hasClaimedToday && !hasBeenAutoShownToday) {
          setShowDailyModal(true);
          localStorage.setItem(autoShownKey, "true");
        }

        // Cargar pronóstico del campus y evaluar alerta de clima (lluvia / frío con eco-tip)
        getCampusWeather()
          .then((w) => {
            setCampusWeather(w);
            checkAndNotifyWeatherConditions();
          })
          .catch((e) => console.warn("Error obteniendo clima en Dashboard:", e));
      } catch (err) {
        console.error("Error al cargar datos del usuario:", err);
        initialLoadDoneRef.current = true;
      }
    }
    fetchUserData();

    const handleUniChanged = () => {
      setUserUniversity(getUserUniversity(userId));
    };
    window.addEventListener("biocampus_university_changed", handleUniChanged);
    return () => window.removeEventListener("biocampus_university_changed", handleUniChanged);
  }, [userId]);

  useEffect(() => {
    const t = setTimeout(() => setBarWidth(progressPercent), 400);
    return () => clearTimeout(t);
  }, [progressPercent]);

  const handleClaimDailyReward = async (xpAmount: number) => {
    triggerBadgeConfetti();
    triggerHapticSuccess();

    const todayStr = new Date().toISOString().slice(0, 10);
    const rewardClaimedKey = `biocampus_reward_claimed_${todayStr}`;

    if (localStorage.getItem(rewardClaimedKey) === "true" || hasClaimedDailyReward) {
      toast.info("Ya has reclamado tu recompensa de racha de hoy. ¡Vuelve mañana! 🔥");
      return;
    }

    localStorage.setItem(rewardClaimedKey, "true");
    setHasClaimedDailyReward(true);

    const newBalance = userPoints + xpAmount;
    setUserPoints(newBalance);
    localStorage.setItem("biocampus_user_points", String(newBalance));
    addLifetimeXp(userId, xpAmount);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const nextLevel = Math.max(1, Math.floor(getLifetimeXp(user.id, newBalance) / 100));
        await supabase.from("profiles").update({ points: newBalance, level: nextLevel }).eq("id", user.id);
      }
    } catch (e) {
      console.error("Error actualizando recompensa diaria en Supabase:", e);
    }

    toast.success(`¡Recompensa diaria reclamada! 🔥`, {
      description: `Se sumaron +${xpAmount} XP a tu perfil por mantener tu racha activa.`,
    });
  };

  const handleClaimQuest = async (quest: QuestState) => {
    triggerBadgeConfetti();
    triggerHapticSuccess();

    setQuestClaimed(quest.id);
    setClaimedQuests((prev) => ({ ...prev, [quest.id]: true }));

    const newBalance = userPoints + quest.xpReward;
    setUserPoints(newBalance);
    localStorage.setItem("biocampus_user_points", String(newBalance));
    addLifetimeXp(userId, quest.xpReward);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const nextLevel = Math.max(1, Math.floor(getLifetimeXp(user.id, newBalance) / 100));
        await supabase.from("profiles").update({ points: newBalance, level: nextLevel }).eq("id", user.id);
      }
    } catch (e) {
      console.error("Error guardando misión en Supabase:", e);
    }

    toast.success(`¡Misión completada: ${quest.title}! 🎉`, {
      description: `Reclamaste +${quest.xpReward} XP por completar tu desafío semanal.`,
    });
  };

  return (
    <div className="space-y-6">
      {/* Greeting & Daily Streak Banner */}
      <motion.div
        initial={{ opacity: 0, y: -22 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-3xl font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">
            Hola, {userName} 👋
          </h1>
          <div
            onClick={() => navigate("/app/profile")}
            className="inline-flex items-center gap-1.5 mt-1 px-2.5 py-0.5 rounded-full bg-[#52b788]/20 border border-[#52b788]/40 text-[#2d7a4f] dark:text-[#52b788] text-xs font-bold cursor-pointer hover:bg-[#52b788]/30 transition-colors"
            title="Toca para ver o cambiar tu universidad"
          >
            <span>{userUniversity.emoji}</span>
            <span>{userUniversity.shortName}</span>
            <span className="text-[10px] opacity-75 hidden sm:inline">· {userUniversity.campusName}</span>
          </div>
        </div>

        {/* Daily Streak Badge 🔥 */}
        <div className="flex items-center gap-1">
          <EcoTooltip
            title="Racha Diaria"
            position="bottom"
            align="end"
            icon="info"
            content="Ingresa cada día a BioCampus para mantener viva tu llama. ¡En el día 7 desbloqueas un súper bono de +150 XP!"
          />
          <motion.div
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              triggerHapticImpact();
              setShowDailyModal(true);
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-gradient-to-r from-amber-500/20 to-orange-500/20 border border-orange-500/40 text-orange-600 dark:text-orange-400 font-bold text-sm shadow-sm cursor-pointer"
            title="Toca para ver tu recompensa diaria de racha"
          >
            <motion.div
              animate={{ scale: [1, 1.25, 1], rotate: [0, -8, 8, 0] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
            >
              <Flame className="h-5 w-5 fill-orange-500 text-orange-500" />
            </motion.div>
            <span>{streak}d 🔥</span>
          </motion.div>
        </div>
      </motion.div>

      {/* Level Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.93, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.1 }}
      >
        <GlassCard className="p-6 bg-gradient-to-br from-[#2d7a4f]/10 to-[#52b788]/10">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="flex items-center gap-2">
                <motion.div
                  animate={{ rotate: [0, 15, -10, 0], scale: [1, 1.2, 1] }}
                  transition={{ delay: 0.7, duration: 0.6 }}
                >
                  <Sparkles className="h-6 w-6 text-[#ffd700]" />
                </motion.div>
                <div className="flex items-center gap-1.5">
                  <h2 className="text-2xl font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">
                    Nivel {userLevel}
                  </h2>
                  <EcoTooltip
                    title="Nivel y Puntos XP"
                    position="bottom"
                    content="Ganas XP reciclando, cuidando plantas y haciendo check-in en URBE. Cada 100 XP subes 1 nivel y desbloqueas nuevos cosméticos y títulos."
                  />
                </div>
              </div>
              <p className="text-sm text-[#5a7a68] dark:text-[#8fcc9e] mt-1 font-semibold">
                {userPoints} XP acumulados
              </p>
            </div>
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5, type: "spring", stiffness: 260 }}
              className="text-right"
            >
              <div className="text-3xl font-bold text-[#2d7a4f] dark:text-[#52b788]">
                {100 - currentXP}
              </div>
              <div className="text-xs text-[#5a7a68] dark:text-[#8fcc9e]">XP para nivel {userLevel + 1}</div>
            </motion.div>
          </div>

          {/* Animated XP bar */}
          <div className="h-3 rounded-full bg-white/50 dark:bg-white/10 overflow-hidden">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-[#2d7a4f] to-[#52b788]"
              initial={{ width: 0 }}
              animate={{ width: `${barWidth}%` }}
              transition={{ duration: 0.9, delay: 0.5, ease: "easeOut" }}
            />
          </div>
        </GlassCard>
      </motion.div>

      {/* 🌤️ Clima Campus Widget */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
      >
        <GlassCard
          onClick={() => {
            triggerHapticSelection();
            navigate("/app/weather");
          }}
          className="p-4 cursor-pointer hover:border-[#3b82f6]/40 transition-all group overflow-hidden relative"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#3b82f6] to-[#1d4ed8] flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform">
                <CloudRain className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#3b82f6] dark:text-[#60a5fa]">
                    Clima en Campus URBE
                  </span>
                  <EcoTooltip
                    title="Pronóstico del Clima"
                    position="bottom"
                    content="Monitorea las condiciones meteorológicas del campus en tiempo real para optimizar el riego ecológico y el consumo eléctrico."
                  />
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-black text-[#0f2e1f] dark:text-[#d8f3dc]">
                    {campusWeather ? `${campusWeather.temp}°C` : "31°C"}
                  </span>
                  <span className="text-xs font-medium text-[#5a7a68] dark:text-[#8fcc9e]">
                    {campusWeather ? campusWeather.condition : "Soleado y Cálido"}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col items-end gap-1 shrink-0">
              {campusWeather?.isRainingSoon ? (
                <span className="text-[11px] font-bold text-blue-600 dark:text-blue-400 bg-blue-500/10 px-2.5 py-1 rounded-full border border-blue-500/30 flex items-center gap-1 whitespace-nowrap shrink-0">
                  🌧️ Prob. {campusWeather.rainProb}%
                </span>
              ) : campusWeather?.isCoolTemp ? (
                <span className="text-[11px] font-bold text-teal-600 dark:text-teal-400 bg-teal-500/10 px-2.5 py-1 rounded-full border border-teal-500/30 flex items-center gap-1 whitespace-nowrap shrink-0">
                  🍃 Clima Fresco
                </span>
              ) : (
                <span className="text-[11px] font-bold text-amber-600 dark:text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-full border border-amber-500/30 flex items-center gap-1 whitespace-nowrap shrink-0">
                  ☀️ {campusWeather?.apparentTemp ?? 34}°C
                </span>
              )}
              <span className="text-xs font-semibold text-[#2d7a4f] dark:text-[#52b788] group-hover:translate-x-0.5 transition-transform flex items-center gap-0.5 whitespace-nowrap shrink-0">
                Ver detalle <ChevronRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>

          {campusWeather && (campusWeather.isRainingSoon || campusWeather.isCoolTemp) && (
            <div className="mt-3 pt-3 border-t border-black/5 dark:border-white/10 flex items-center gap-2 text-xs text-[#5a7a68] dark:text-[#8fcc9e]">
              <span className="text-base">💡</span>
              <p className="line-clamp-1 font-medium text-[11px]">{campusWeather.alertTip}</p>
            </div>
          )}
        </GlassCard>
      </motion.div>

      {/* 🌿 URBE en UI GreenMetric Widget Informativo */}
      <GreenMetricCard />

      {/* 🎯 Weekly Quests Section */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <GlassCard className="p-5">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#2d7a4f] to-[#52b788] flex items-center justify-center text-white shadow-md shrink-0">
                <Target className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h3 className="font-bold text-[#0f2e1f] dark:text-[#d8f3dc] truncate">Misiones Semanales 🎯</h3>
                  <EcoTooltip
                    title="Misiones Ecológicas"
                    position="bottom"
                    content="Retos ecológicos diseñados para motivar hábitos verdes en el campus. Reclama tu recompensa en XP al cumplir cada objetivo."
                  />
                </div>
                <p className="text-[11px] text-[#5a7a68] dark:text-[#8fcc9e] truncate">Completa tareas y gana XP extra</p>
              </div>
            </div>
            <span className="text-xs font-bold text-[#2d7a4f] dark:text-[#52b788] bg-[#52b788]/15 px-2.5 py-1 rounded-full border border-[#52b788]/30 whitespace-nowrap shrink-0">
              Renuevan en 4d
            </span>
          </div>

          <div className="space-y-3">
            {INITIAL_QUESTS.map((quest) => {
              const currentProgress = getQuestProgress(quest.category);
              const isCompleted = currentProgress >= quest.target;
              const isAlreadyClaimed = claimedQuests[quest.id];
              const progressPct = Math.min(100, Math.round((currentProgress / quest.target) * 100));

              return (
                <div
                  key={quest.id}
                  className="p-3.5 rounded-2xl bg-white/60 dark:bg-white/5 border border-[#52b788]/20 flex flex-col gap-2.5"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className="text-2xl">{quest.emoji}</span>
                      <div>
                        <p className="text-xs font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">{quest.title}</p>
                        <p className="text-[10px] text-[#5a7a68] dark:text-[#8fcc9e]">
                          Meta: {currentProgress} / {quest.target} ({progressPct}%)
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      {isAlreadyClaimed ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#52b788] bg-[#52b788]/15 px-2.5 py-1 rounded-xl">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Reclamado
                        </span>
                      ) : isCompleted ? (
                        <button
                          onClick={() => handleClaimQuest(quest)}
                          className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-bold text-xs px-3 py-1.5 rounded-xl shadow-md animate-bounce"
                        >
                          Reclamar +{quest.xpReward} XP
                        </button>
                      ) : (
                        <button
                          onClick={() => {
                            triggerHapticSelection();
                            navigate(quest.path);
                          }}
                          className="text-xs font-bold text-[#2d7a4f] dark:text-[#52b788] hover:underline inline-flex items-center gap-1 bg-[#52b788]/10 px-2.5 py-1 rounded-xl"
                        >
                          <span>Ir a completar</span>
                          <ChevronRight className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Quest Progress Bar */}
                  <div className="h-2 rounded-full bg-black/5 dark:bg-white/10 overflow-hidden">
                    <motion.div
                      className="h-full rounded-full bg-gradient-to-r from-[#2d7a4f] to-[#52b788]"
                      initial={{ width: 0 }}
                      animate={{ width: `${progressPct}%` }}
                      transition={{ duration: 0.6 }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </GlassCard>
      </motion.div>

      {/* Banner Especial: Módulo Infantil BioKids */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => {
          triggerHapticSelection();
          navigate("/app/kids");
        }}
        className="p-4 sm:p-5 rounded-3xl bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 text-white shadow-xl cursor-pointer relative overflow-hidden group border border-white/30"
      >
        <div className="absolute right-2 -bottom-2 text-6xl opacity-20 group-hover:scale-110 transition-transform select-none pointer-events-none">
          🎮
        </div>
        <div className="flex items-center gap-3.5 relative z-10">
          <div className="w-13 h-13 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-3xl shadow-inner shrink-0 animate-bounce">
            👶
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-0.5">
              <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/30 text-white">
                Módulo para Niños ✨
              </span>
              <span className="text-[11px] font-bold text-amber-200 ml-auto">
                ⭐ 4 Minijuegos
              </span>
            </div>
            <h3 className="font-black text-base leading-tight">
              BioKids: ¡Aprende Cuidando el Planeta!
            </h3>
            <p className="text-xs text-white/90 mt-0.5 leading-tight line-clamp-2">
              Superclasificador 3R, Lago de Maracaibo, Jardín Mágico y Trivia
            </p>
          </div>
          <ChevronRight className="w-5 h-5 text-white/80 group-hover:translate-x-1 transition-transform shrink-0" />
        </div>
      </motion.div>

      {/* Modules Grid — staggered */}
      <motion.div
        className="grid grid-cols-2 gap-4"
        variants={container}
        initial="hidden"
        animate="show"
      >
        {modules.map((mod) => {
          const Icon = mod.icon;
          return (
            <motion.div key={mod.path} variants={cardItem}>
              <GlassCard
                onClick={() => {
                  triggerHapticSelection();
                  navigate(mod.path);
                }}
                className="p-6 h-36 flex flex-col justify-between group cursor-pointer"
              >
                <motion.div
                  whileHover={{ rotate: [0, -8, 8, 0], scale: 1.1 }}
                  transition={{ duration: 0.35 }}
                  className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${mod.gradient} flex items-center justify-center shadow-lg`}
                >
                  <Icon className="h-6 w-6 text-white" />
                </motion.div>
                <div>
                  <h3 className="font-bold text-[#0f2e1f] dark:text-[#d8f3dc] mb-1">{mod.title}</h3>
                  <p className="text-xs text-[#5a7a68] dark:text-[#8fcc9e]">{mod.description}</p>
                </div>
              </GlassCard>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Gráficas de Estadísticas Personales y del Campus (X: Día, Y: Cantidad) */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.85 }}
      >
        <PersonalStatsCharts
          userKg={userKg}
          streak={streak}
          userPoints={userPoints}
          userId={userId}
          university={userUniversity}
        />
      </motion.div>

      {/* Level Up Celebration Modal */}
      <LevelUpModal
        open={levelUpModal.open}
        level={levelUpModal.level}
        onClose={() => setLevelUpModal((prev) => ({ ...prev, open: false }))}
      />

      {/* Daily Reward Streak Modal */}
      <DailyRewardModal
        open={showDailyModal}
        streak={streak}
        isAlreadyClaimed={hasClaimedDailyReward}
        onClose={() => {
          const todayStr = new Date().toISOString().slice(0, 10);
          localStorage.setItem(`biocampus_reward_autoshown_${todayStr}`, "true");
          setShowDailyModal(false);
        }}
        onClaimReward={handleClaimDailyReward}
      />
    </div>
  );
}
