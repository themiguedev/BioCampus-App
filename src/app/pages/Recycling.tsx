import { useState } from "react";
import { GlassCard } from "../components/GlassCard";
import { Button } from "../components/ui/button";
import { Trash2, Droplet, FileText, Wine, Apple, Sparkles } from "lucide-react";
import { motion } from "motion/react";
import confetti from "canvas-confetti";

type WasteType = "plastic" | "paper" | "glass" | "organic";

interface RecyclingAction {
  id: string;
  type: WasteType;
  xp: number;
  date: string;
}

export function Recycling() {
  const [selectedType, setSelectedType] = useState<WasteType | null>(null);
  const [history, setHistory] = useState<RecyclingAction[]>([
    {
      id: "1",
      type: "plastic",
      xp: 50,
      date: "Hace 2 horas",
    },
    {
      id: "2",
      type: "paper",
      xp: 50,
      date: "Ayer",
    },
    {
      id: "3",
      type: "glass",
      xp: 75,
      date: "Hace 2 días",
    },
  ]);

  const wasteTypes = [
    {
      type: "plastic" as WasteType,
      icon: Droplet,
      label: "Plástico",
      emoji: "🧴",
      color: "from-[#3b82f6] to-[#2563eb]",
    },
    {
      type: "paper" as WasteType,
      icon: FileText,
      label: "Papel",
      emoji: "📄",
      color: "from-[#f59e0b] to-[#d97706]",
    },
    {
      type: "glass" as WasteType,
      icon: Wine,
      label: "Vidrio",
      emoji: "🫙",
      color: "from-[#10b981] to-[#059669]",
    },
    {
      type: "organic" as WasteType,
      icon: Apple,
      label: "Orgánico",
      emoji: "🍎",
      color: "from-[#8b5cf6] to-[#7c3aed]",
    },
  ];

  const handleRecycle = () => {
    if (!selectedType) return;

    const xpGained = selectedType === "glass" ? 75 : 50;

    // Trigger confetti
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: ["#2d7a4f", "#52b788", "#8fcc9e", "#b7e4c7"],
    });

    // Add to history
    const newAction: RecyclingAction = {
      id: Date.now().toString(),
      type: selectedType,
      xp: xpGained,
      date: "Ahora",
    };

    setHistory([newAction, ...history]);
    setSelectedType(null);
  };

  const getTypeDetails = (type: WasteType) => {
    return wasteTypes.find((t) => t.type === type);
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-3xl font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">
          Reciclaje ♻️
        </h1>
        <p className="text-[#5a7a68] dark:text-[#8fcc9e] mt-1">
          Selecciona el tipo de desecho
        </p>
      </motion.div>

      {/* Waste Type Selection */}
      <div className="grid grid-cols-2 gap-4">
        {wasteTypes.map((waste, index) => {
          const Icon = waste.icon;
          const isSelected = selectedType === waste.type;
          return (
            <motion.div
              key={waste.type}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1 }}
            >
              <GlassCard
                onClick={() => setSelectedType(waste.type)}
                className={`p-6 transition-all ${
                  isSelected
                    ? "ring-4 ring-[#2d7a4f] dark:ring-[#52b788] scale-105"
                    : ""
                }`}
              >
                <div
                  className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${waste.color} flex items-center justify-center text-3xl mb-3 shadow-lg mx-auto`}
                >
                  {waste.emoji}
                </div>
                <h3 className="text-center font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">
                  {waste.label}
                </h3>
                <p className="text-center text-xs text-[#5a7a68] dark:text-[#8fcc9e] mt-1">
                  {waste.type === "glass" ? "+75 XP" : "+50 XP"}
                </p>
              </GlassCard>
            </motion.div>
          );
        })}
      </div>

      {/* Register Button */}
      <Button
        onClick={handleRecycle}
        disabled={!selectedType}
        className="w-full h-14 rounded-xl bg-gradient-to-r from-[#2d7a4f] to-[#52b788] hover:from-[#1f5a38] hover:to-[#2d7a4f] text-white shadow-lg disabled:opacity-50"
      >
        <Sparkles className="mr-2 h-5 w-5" />
        Registrar Reciclaje
      </Button>

      {/* History */}
      <div>
        <h2 className="text-xl font-bold text-[#0f2e1f] dark:text-[#d8f3dc] mb-4">
          Historial Reciente
        </h2>
        <div className="space-y-3">
          {history.map((action, index) => {
            const details = getTypeDetails(action.type);
            return (
              <motion.div
                key={action.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <GlassCard className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="text-3xl">{details?.emoji}</div>
                      <div>
                        <h3 className="font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">
                          {details?.label}
                        </h3>
                        <p className="text-xs text-[#5a7a68] dark:text-[#8fcc9e]">
                          {action.date}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-[#2d7a4f] dark:text-[#52b788]">
                        +{action.xp} XP
                      </div>
                    </div>
                  </div>
                </GlassCard>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
