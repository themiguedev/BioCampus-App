import { motion, AnimatePresence } from "motion/react";
import { Flame, Sparkles, Check, Gift } from "lucide-react";
import { triggerBadgeConfetti } from "../../lib/confetti";
import { triggerHapticSuccess } from "../../lib/haptics";

interface DailyRewardModalProps {
  open: boolean;
  streak: number;
  isAlreadyClaimed?: boolean;
  onClose: () => void;
  onClaimReward: (xpAmount: number) => void;
}

const REWARDS_PER_DAY = [20, 30, 40, 50, 60, 80, 150]; // Day 1 to 7

export function DailyRewardModal({ open, streak, isAlreadyClaimed = false, onClose, onClaimReward }: DailyRewardModalProps) {
  if (!open) return null;

  // Determine current day index (0-indexed, 0 = Day 1, up to 6 = Day 7)
  const currentDayIdx = Math.min((streak - 1) % 7, 6);
  const todayXp = REWARDS_PER_DAY[currentDayIdx];

  const handleClaim = () => {
    if (isAlreadyClaimed) return;
    triggerBadgeConfetti();
    triggerHapticSuccess();
    onClaimReward(todayXp);
    onClose();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/60 backdrop-blur-md"
          onClick={onClose}
        />

        {/* Modal Card */}
        <motion.div
          initial={{ scale: 0.85, opacity: 0, y: 24 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.85, opacity: 0, y: 24 }}
          transition={{ type: "spring", stiffness: 350, damping: 28 }}
          className="relative w-full max-w-sm bg-white dark:bg-[#0f2e1f] rounded-3xl p-6 shadow-2xl border border-amber-500/40 text-center overflow-hidden"
        >
          {/* Top Glow & Flame */}
          <div className="mx-auto w-20 h-20 rounded-3xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center text-white shadow-xl mb-4 relative">
            <Flame className="w-10 h-10 fill-white animate-bounce" />
            <Sparkles className="w-5 h-5 text-[#ffd700] absolute -top-2 -right-2 animate-spin" />
          </div>

          <h3 className="text-2xl font-black text-[#0f2e1f] dark:text-[#d8f3dc]">
            ¡Racha de {streak} {streak === 1 ? "Día" : "Días"}! 🔥
          </h3>
          <p className="text-xs text-[#5a7a68] dark:text-[#8fcc9e] mt-1 mb-5 font-semibold">
            {isAlreadyClaimed
              ? "¡Ya reclamaste tu bono de hoy! Vuelve mañana para continuar tu racha."
              : "¡Sigue entrando a diario para multiplicar tus recompensas!"}
          </p>

          {/* 7-Day Rewards Grid */}
          <div className="grid grid-cols-4 gap-2 mb-6 text-center">
            {REWARDS_PER_DAY.map((xp, idx) => {
              const isPast = idx < currentDayIdx || (idx === currentDayIdx && isAlreadyClaimed);
              const isToday = idx === currentDayIdx;
              const isBonusDay = idx === 6;

              return (
                <div
                  key={idx}
                  className={`p-2 rounded-2xl border transition-all ${
                    isPast
                      ? "bg-[#52b788]/15 border-[#52b788]/40 text-[#2d7a4f] dark:text-[#52b788]"
                      : isToday
                      ? "bg-gradient-to-b from-amber-500/20 to-orange-500/20 border-orange-500 text-orange-600 dark:text-orange-400 font-bold scale-105 shadow-md ring-2 ring-orange-500/50"
                      : "bg-black/5 dark:bg-white/5 border-transparent text-[#5a7a68] dark:text-[#8fcc9e] opacity-60"
                  } ${isBonusDay && "col-span-2 flex items-center justify-between px-3"}`}
                >
                  <div className="text-[10px] uppercase font-bold tracking-wider">
                    {isBonusDay ? "¡Día 7 Bonus!" : `Día ${idx + 1}`}
                  </div>
                  <div className="text-xs font-black flex items-center justify-center gap-0.5 mt-0.5">
                    {isPast ? (
                      <Check className="w-4 h-4 text-[#52b788]" />
                    ) : (
                      <>
                        {isBonusDay && <Gift className="w-3.5 h-3.5 text-amber-500" />}
                        <span>+{xp} XP</span>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Claim Button or Already Claimed Button */}
          {!isAlreadyClaimed ? (
            <button
              onClick={handleClaim}
              className="w-full bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-600 hover:to-orange-600 text-white font-black py-4 px-4 rounded-2xl shadow-xl active:scale-[0.98] transition-all flex items-center justify-center gap-2 text-base"
            >
              <Flame className="w-5 h-5 fill-white" />
              <span>Reclamar +{todayXp} XP de Hoy</span>
            </button>
          ) : (
            <button
              onClick={onClose}
              className="w-full bg-[#52b788]/20 hover:bg-[#52b788]/30 text-[#2d7a4f] dark:text-[#52b788] font-bold py-3.5 px-4 rounded-2xl border border-[#52b788]/40 transition-all flex items-center justify-center gap-2 text-sm"
            >
              <Check className="w-4 h-4 text-[#52b788]" />
              <span>Recompensa de Hoy Reclamada ✓</span>
            </button>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
