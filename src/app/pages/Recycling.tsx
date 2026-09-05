import { useState } from "react";
import { GlassCard } from "../components/GlassCard";
import { Button } from "../components/ui/button";
import { EmptyState } from "../components/EmptyState";
import { Droplet, FileText, Wine, Apple, Sparkles } from "lucide-react";
import { motion } from "motion/react";
import confetti from "canvas-confetti";

type WasteType = "plastic" | "paper" | "glass" | "organic";

interface RecyclingAction {
  id: string;
  type: WasteType;
  xp: number;
  date: string;
}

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

export function Recycling() {
  const [selectedType, setSelectedType] = useState<WasteType | null>(null);
  const [history, setHistory] = useState<RecyclingAction[]>([
    { id: "1", type: "plastic", xp: 50, date: "Hace 2 horas" },
    { id: "2", type: "paper",   xp: 50, date: "Ayer" },
    { id: "3", type: "glass",   xp: 75, date: "Hace 2 días" },
  ]);

  const handleRecycle = () => {
    if (!selectedType) return;
    const found = wasteTypes.find((t) => t.type === selectedType)!;
    confetti({
      particleCount: 120,
      spread: 70,
      origin: { y: 0.6 },
      colors: ["#2d7a4f", "#52b788", "#8fcc9e", "#b7e4c7"],
    });
    setHistory([{ id: Date.now().toString(), type: selectedType, xp: found.xp, date: "Ahora" }, ...history]);
    setSelectedType(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <h1 className="text-3xl font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">Reciclaje ♻️</h1>
        <p className="text-[#5a7a68] dark:text-[#8fcc9e] mt-1">Selecciona el tipo de desecho</p>
      </motion.div>

      {/* Waste type grid */}
      <motion.div className="grid grid-cols-2 gap-4" variants={container} initial="hidden" animate="show">
        {wasteTypes.map((waste) => {
          const isSelected = selectedType === waste.type;
          return (
            <motion.div key={waste.type} variants={cardItem}>
              <motion.div whileTap={{ scale: 0.96 }} whileHover={{ y: -2 }}>
                <GlassCard
                  onClick={() => setSelectedType(waste.type)}
                  className={`p-6 transition-all cursor-pointer ${
                    isSelected ? "ring-4 ring-[#2d7a4f] dark:ring-[#52b788] scale-105" : ""
                  }`}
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
          animate={selectedType ? { scale: [1, 1.02, 1] } : {}}
          transition={{ repeat: selectedType ? Infinity : 0, duration: 1.4, ease: "easeInOut" }}
        >
          <Button
            onClick={handleRecycle}
            disabled={!selectedType}
            className="w-full h-14 rounded-xl bg-gradient-to-r from-[#2d7a4f] to-[#52b788] hover:from-[#1f5a38] hover:to-[#2d7a4f] text-white shadow-lg disabled:opacity-50 transition-all"
          >
            <Sparkles className="mr-2 h-5 w-5" />
            Registrar Reciclaje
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
          Historial Reciente
        </motion.h2>
        {history.length === 0 ? (
          <EmptyState
            emoji="♻️"
            title="Sin reciclajes registrados"
            body="Selecciona un tipo de desecho arriba y regístralo para empezar a ganar XP."
          />
        ) : (
        <div className="space-y-3">
          {history.map((action, i) => {
            const details = wasteTypes.find((t) => t.type === action.type);
            return (
              <motion.div
                key={action.id}
                initial={{ opacity: 0, x: -22 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6 + i * 0.08, type: "spring", stiffness: 200 }}
              >
                <GlassCard className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-3xl">{details?.emoji}</span>
                      <div>
                        <h3 className="font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">{details?.label}</h3>
                        <p className="text-xs text-[#5a7a68] dark:text-[#8fcc9e]">{action.date}</p>
                      </div>
                    </div>
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.65 + i * 0.08, type: "spring" }}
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
    </div>
  );
}
