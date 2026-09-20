import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Swords, Trophy, Flame, Clock, ShieldAlert, CheckCircle2, Zap } from "lucide-react";
import { playDuelSound, playSuccessSound } from "../../lib/audio";
import { triggerHapticSuccess, triggerHapticImpact } from "../../lib/haptics";
import { triggerBadgeConfetti } from "../../lib/confetti";
import { toast } from "sonner";
import { getEquippedPet } from "../../lib/supabase";

const PET_EMOJIS: Record<string, string> = {
  butterfly: "🦋", bee: "🐝", ladybug: "🐞", firefly: "✨",
  frog: "🐸", squirrel: "🐿️", dolphin: "🐬", axolotl: "🦎",
  koala: "🐨", phoenix: "🦅", cat: "🐱", dog: "🐶",
};

interface Opponent {
  id: string;
  name: string;
  avatar: string;
  xp: number;
  pet?: string;
  petName?: string;
}

interface DuelModalProps {
  open: boolean;
  onClose: () => void;
  opponent: Opponent | null;
  userXp?: number;
}

export function DuelModal({ open, onClose, opponent, userXp = 750 }: DuelModalProps) {
  const [activeDuel, setActiveDuel] = useState<any | null>(null);

  useEffect(() => {
    if (opponent) {
      const key = `biocampus_active_duel_${opponent.id}`;
      const saved = localStorage.getItem(key);
      if (saved) {
        try {
          setActiveDuel(JSON.parse(saved));
        } catch (e) {
          setActiveDuel(null);
        }
      } else {
        setActiveDuel(null);
      }
    }
  }, [opponent]);

  if (!open || !opponent) return null;

  const handleStartDuel = () => {
    playDuelSound();
    triggerBadgeConfetti();
    triggerHapticSuccess();

    const newDuel = {
      opponentId: opponent.id,
      opponentName: opponent.name,
      opponentAvatar: opponent.avatar,
      userScore: userXp,
      opponentScore: opponent.xp,
      startTime: Date.now(),
      endTime: Date.now() + 24 * 60 * 60 * 1000,
      rewardXp: 50,
    };

    localStorage.setItem(`biocampus_active_duel_${opponent.id}`, JSON.stringify(newDuel));
    setActiveDuel(newDuel);

    toast.success(`¡Duelo Eco de 24h iniciado contra ${opponent.name}! ⚔️`, {
      description: "Tus acciones ecológicas de hoy sumarán puntos para reclamar los +50 XP de victoria.",
    });
  };

  const myPetKey = getEquippedPet(null);
  const myPetEmoji = PET_EMOJIS[myPetKey] || myPetKey || "🦋";
  const oppPetEmoji = opponent.pet ? (PET_EMOJIS[opponent.pet] || opponent.pet) : null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/65 backdrop-blur-md"
          onClick={onClose}
        />

        {/* Modal Card */}
        <motion.div
          initial={{ scale: 0.88, opacity: 0, y: 24 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.88, opacity: 0, y: 24 }}
          transition={{ type: "spring", stiffness: 350, damping: 28 }}
          className="relative w-full max-w-sm bg-white dark:bg-[#0f2e1f] rounded-3xl p-6 shadow-2xl border border-red-500/40 text-center overflow-hidden"
        >
          {/* Header Swords */}
          <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br from-red-600 to-orange-500 flex items-center justify-center text-white shadow-xl mb-4 relative">
            <Swords className="w-8 h-8 animate-bounce text-white" />
          </div>

          <h3 className="text-2xl font-black text-[#0f2e1f] dark:text-[#d8f3dc]">
            {activeDuel ? "¡Duelo Eco Activo! ⚔️" : "Retar a Duelo Eco ⚔️"}
          </h3>
          <p className="text-xs text-[#5a7a68] dark:text-[#8fcc9e] mt-1 mb-5">
            Compite durante 24 horas por la victoria y +50 XP de recompensa.
          </p>

          {/* Versus Card */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-red-500/10 via-orange-500/10 to-amber-500/10 border border-orange-500/30 mb-6">
            <div className="grid grid-cols-3 items-center">
              {/* You */}
              <div className="text-center">
                <div className="relative inline-block text-3xl mb-1">
                  👤
                  <span className="absolute -bottom-1 -right-2 text-sm bg-white dark:bg-[#0f2e1f] rounded-full shadow border border-emerald-500/20 px-0.5" title="Tu Mascota">
                    {myPetEmoji}
                  </span>
                </div>
                <p className="text-xs font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">Tú</p>
                <p className="text-xs font-black text-[#2d7a4f] dark:text-[#52b788]">{userXp} XP</p>
              </div>

              {/* VS badge */}
              <div className="flex flex-col items-center justify-center">
                <span className="w-9 h-9 rounded-full bg-gradient-to-br from-red-500 to-orange-500 text-white font-black text-xs flex items-center justify-center shadow-lg">
                  VS
                </span>
                <span className="text-[10px] text-orange-500 font-bold mt-1">24 Horas</span>
              </div>

              {/* Opponent */}
              <div className="text-center">
                <div className="relative inline-block text-3xl mb-1">
                  {opponent.avatar}
                  {oppPetEmoji && (
                    <span className="absolute -bottom-1 -right-2 text-sm bg-white dark:bg-[#0f2e1f] rounded-full shadow border border-emerald-500/20 px-0.5" title={opponent.petName || "Mascota"}>
                      {oppPetEmoji}
                    </span>
                  )}
                </div>
                <p className="text-xs font-bold text-[#0f2e1f] dark:text-[#d8f3dc] truncate">{opponent.name.split(" ")[0]}</p>
                <p className="text-xs font-black text-orange-500">{opponent.xp} XP</p>
              </div>
            </div>
          </div>

          {/* Action Button */}
          {!activeDuel ? (
            <button
              onClick={handleStartDuel}
              className="w-full bg-gradient-to-r from-red-600 via-orange-500 to-amber-500 hover:from-red-700 hover:to-orange-600 text-white font-black py-3.5 px-4 rounded-2xl shadow-xl active:scale-[0.98] transition-all flex items-center justify-center gap-2 text-sm"
            >
              <Swords className="w-4 h-4" />
              <span>Lanzar Desafío (+50 XP) ⚔️</span>
            </button>
          ) : (
            <div className="space-y-3">
              <div className="p-3 rounded-2xl bg-[#52b788]/15 border border-[#52b788]/30 text-xs font-bold text-[#2d7a4f] dark:text-[#52b788] flex items-center justify-center gap-2">
                <Zap className="w-4 h-4 text-amber-500 fill-amber-500" />
                <span>¡Duelo en progreso! Quedan 23h 40m</span>
              </div>

              <button
                onClick={onClose}
                className="w-full py-3 bg-[#52b788] text-white font-bold rounded-2xl text-xs shadow-md"
              >
                Volver a la App y Ganar Puntos 🚀
              </button>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
