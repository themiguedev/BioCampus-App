import { useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Trophy, Sparkles, Award, ArrowUpCircle } from "lucide-react";
import { triggerLevelUpConfetti } from "../../lib/confetti";
import { triggerHapticSuccess } from "../../lib/haptics";
import { triggerInstantNotification } from "../../lib/notifications";
import { playLevelUpFanfare } from "../../lib/audio";

interface LevelUpModalProps {
  open: boolean;
  level: number;
  onClose: () => void;
}

export function LevelUpModal({ open, level, onClose }: LevelUpModalProps) {
  useEffect(() => {
    if (open) {
      triggerLevelUpConfetti();
      triggerHapticSuccess();
      playLevelUpFanfare();
      triggerInstantNotification(
        "🎉 ¡Subiste de Nivel en BioCampus!",
        `¡Felicidades! Has alcanzado el Nivel ${level}. Sigue registrando acciones para liderar el ranking.`
      );
    }
  }, [open, level]);

  if (!open) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/70 backdrop-blur-md"
          onClick={onClose}
        />

        {/* Modal Card */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0, y: 30 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.8, opacity: 0, y: 30 }}
          transition={{ type: "spring", stiffness: 360, damping: 25 }}
          className="relative w-full max-w-sm bg-gradient-to-b from-[#0f2e1f] to-[#081a11] text-white rounded-3xl p-6 shadow-2xl border border-[#52b788]/40 text-center overflow-hidden"
        >
          {/* Glowing background circle */}
          <div className="absolute -top-16 left-1/2 -translate-x-1/2 w-48 h-48 bg-[#52b788]/20 rounded-full blur-3xl pointer-events-none" />

          {/* Level Badge Icon */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: [0, 1.2, 1] }}
            transition={{ delay: 0.15, type: "spring", stiffness: 300 }}
            className="mx-auto w-20 h-20 rounded-2xl bg-gradient-to-br from-[#ffd700] via-[#52b788] to-[#2d7a4f] flex items-center justify-center text-white shadow-2xl mb-4 relative border-2 border-white/20"
          >
            <Trophy className="w-10 h-10 text-white drop-shadow-md" />
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 8, ease: "linear" }}
              className="absolute inset-0 rounded-2xl border border-white/30 border-dashed"
            />
          </motion.div>

          {/* Header text */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#ffd700]/20 text-[#ffd700] border border-[#ffd700]/30 text-xs font-extrabold uppercase tracking-widest mb-2">
              <Sparkles className="w-3.5 h-3.5" /> ¡LEVEL UP!
            </span>
            <h2 className="text-3xl font-black tracking-tight text-white mb-1">
              ¡Nivel {level} Alcanzado!
            </h2>
            <p className="text-xs text-[#8fcc9e] leading-relaxed mb-5 px-2">
              Tu compromiso ecológico en la URBE está haciendo la diferencia. ¡Sigue así para desbloquear nuevos títulos y mascotas!
            </p>
          </motion.div>

          {/* Highlights */}
          <div className="grid grid-cols-2 gap-2 mb-6">
            <div className="bg-white/10 rounded-2xl p-3 border border-white/10 text-center">
              <Award className="w-5 h-5 text-[#ffd700] mx-auto mb-1" />
              <p className="text-[10px] text-[#8fcc9e]">Nuevo Rango</p>
              <p className="text-xs font-bold text-white truncate">
                {level >= 10 ? "Eco Maestro" : level >= 4 ? "El Protector" : "Alma Verde"}
              </p>
            </div>

            <div className="bg-white/10 rounded-2xl p-3 border border-white/10 text-center">
              <ArrowUpCircle className="w-5 h-5 text-[#52b788] mx-auto mb-1" />
              <p className="text-[10px] text-[#8fcc9e]">Recompensa</p>
              <p className="text-xs font-bold text-[#ffd700]">+100 XP Bonus</p>
            </div>
          </div>

          {/* Action button */}
          <button
            onClick={onClose}
            className="w-full bg-gradient-to-r from-[#52b788] to-[#2d7a4f] hover:from-[#429e74] hover:to-[#1e5737] text-white font-bold py-3.5 px-4 rounded-2xl shadow-xl active:scale-[0.98] transition-all flex items-center justify-center gap-2 text-sm"
          >
            <span>¡Genial, continuar! 🚀</span>
          </button>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
