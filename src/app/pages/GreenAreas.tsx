import { useState } from "react";
import { GlassCard } from "../components/GlassCard";
import { Button } from "../components/ui/button";
import { EmptyState } from "../components/EmptyState";
import { Droplets, Trash2, Sparkles } from "lucide-react";
import { motion } from "motion/react";
import confetti from "canvas-confetti";

type ActionType = "water" | "clean";

interface GreenAction {
  id: string;
  type: ActionType;
  xp: number;
  date: string;
  description: string;
}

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

export function GreenAreas() {
  const [selectedAction, setSelectedAction] = useState<ActionType | null>(null);
  const [history, setHistory] = useState<GreenAction[]>([
    { id: "1", type: "water", xp: 60, date: "Hace 3 horas", description: "Riego de plantas en Jardín A" },
    { id: "2", type: "clean", xp: 80, date: "Ayer",         description: "Limpieza de zona verde principal" },
  ]);

  const handleAction = () => {
    if (!selectedAction) return;
    const found = actions.find((a) => a.type === selectedAction)!;
    confetti({ particleCount: 150, spread: 80, origin: { y: 0.6 }, colors: ["#2d7a4f", "#52b788", "#8fcc9e", "#b7e4c7"] });
    setHistory([{
      id: Date.now().toString(),
      type: selectedAction,
      xp: found.xp,
      date: "Ahora",
      description: `${found.label} en ${selectedAction === "water" ? "Jardín B" : "Zona recreativa"}`,
    }, ...history]);
    setSelectedAction(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <h1 className="text-3xl font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">Áreas Verdes 🌳</h1>
        <p className="text-[#5a7a68] dark:text-[#8fcc9e] mt-1">Cuida las zonas verdes del campus</p>
      </motion.div>

      {/* Action cards */}
      <motion.div className="grid grid-cols-2 gap-4" variants={container} initial="hidden" animate="show">
        {actions.map((action) => {
          const isSelected = selectedAction === action.type;
          return (
            <motion.div key={action.type} variants={cardItem}>
              <motion.div whileTap={{ scale: 0.96 }} whileHover={{ y: -2 }}>
                <GlassCard
                  onClick={() => setSelectedAction(action.type)}
                  className={`p-6 cursor-pointer transition-all ${isSelected ? "ring-4 ring-[#2d7a4f] dark:ring-[#52b788] scale-105" : ""}`}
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
          animate={selectedAction ? { scale: [1, 1.02, 1] } : {}}
          transition={{ repeat: selectedAction ? Infinity : 0, duration: 1.4, ease: "easeInOut" }}
        >
          <Button
            onClick={handleAction}
            disabled={!selectedAction}
            className="w-full h-14 rounded-xl bg-gradient-to-r from-[#2d7a4f] to-[#52b788] hover:from-[#1f5a38] hover:to-[#2d7a4f] text-white shadow-lg disabled:opacity-50"
          >
            <Sparkles className="mr-2 h-5 w-5" />
            Registrar Acción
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
