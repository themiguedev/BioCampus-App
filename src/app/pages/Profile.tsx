import { useState } from "react";
import { GlassCard } from "../components/GlassCard";
import { Button } from "../components/ui/button";
import { Sparkles, Trophy, Leaf, Droplets, ShoppingBag } from "lucide-react";
import { motion } from "motion/react";
import { useNavigate } from "react-router";

export function Profile() {
  const navigate = useNavigate();
  const [equippedAvatar] = useState("fox");
  const [equippedTitle] = useState("Alma Verde");
  const [equippedPet] = useState("butterfly");

  const stats = [
    { label: "Reciclajes", value: 145, icon: Leaf },
    { label: "Plantas Regadas", value: 67, icon: Droplets },
    { label: "XP Total", value: 750, icon: Sparkles },
    { label: "Racha", value: "12 días", icon: Trophy },
  ];

  const avatars = {
    fox: { emoji: "🦊", name: "Zorro Guardián" },
    plant: { emoji: "🌱", name: "Brote Místico" },
    drop: { emoji: "💧", name: "Gota Pura" },
  };

  const pets = {
    butterfly: { emoji: "🦋", name: "Mariposa" },
    bird: { emoji: "🐦", name: "Colibrí" },
    bee: { emoji: "🐝", name: "Abeja" },
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-3xl font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">
          Mi Perfil
        </h1>
        <p className="text-[#5a7a68] dark:text-[#8fcc9e] mt-1">
          Tu identidad ecológica
        </p>
      </motion.div>

      {/* Avatar & Title Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
      >
        <GlassCard className="p-8 bg-gradient-to-br from-[#2d7a4f]/10 to-[#52b788]/10 relative overflow-hidden">
          {/* Background Pattern */}
          <div className="absolute inset-0 opacity-5">
            <div className="text-9xl">🌿🌿🌿🌿🌿</div>
          </div>

          <div className="relative">
            {/* Avatar with Pet */}
            <div className="flex justify-center mb-6 relative">
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="w-32 h-32 rounded-full bg-gradient-to-br from-[#2d7a4f] to-[#52b788] flex items-center justify-center text-7xl shadow-2xl border-4 border-white/50 dark:border-white/20"
              >
                {avatars[equippedAvatar as keyof typeof avatars].emoji}
              </motion.div>
              {/* Pet */}
              <motion.div
                animate={{
                  y: [0, -10, 0],
                  rotate: [0, 5, -5, 0],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="absolute -right-2 top-0 text-4xl"
              >
                {pets[equippedPet as keyof typeof pets].emoji}
              </motion.div>
            </div>

            {/* Name & Title */}
            <div className="text-center">
              <h2 className="text-2xl font-bold text-[#0f2e1f] dark:text-[#d8f3dc] mb-2">
                Estudiante BioCampus
              </h2>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-[#ffd700]/20 to-[#cd7f32]/20 border border-[#ffd700]/30">
                <Sparkles className="h-4 w-4 text-[#ffd700]" />
                <span className="font-bold text-[#ffd700]">{equippedTitle}</span>
              </div>
              <p className="text-sm text-[#5a7a68] dark:text-[#8fcc9e] mt-3">
                Nivel 12 • 750 XP
              </p>
            </div>
          </div>
        </GlassCard>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 + index * 0.1 }}
            >
              <GlassCard className="p-5">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#2d7a4f] to-[#52b788] flex items-center justify-center">
                    <Icon className="h-5 w-5 text-white" />
                  </div>
                </div>
                <div className="text-2xl font-bold text-[#2d7a4f] dark:text-[#52b788]">
                  {stat.value}
                </div>
                <div className="text-xs text-[#5a7a68] dark:text-[#8fcc9e]">
                  {stat.label}
                </div>
              </GlassCard>
            </motion.div>
          );
        })}
      </div>

      {/* Equipped Items */}
      <div>
        <h2 className="text-xl font-bold text-[#0f2e1f] dark:text-[#d8f3dc] mb-4">
          Equipado
        </h2>
        <div className="space-y-3">
          <GlassCard className="p-4">
            <div className="flex items-center gap-3">
              <div className="text-4xl">
                {avatars[equippedAvatar as keyof typeof avatars].emoji}
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">
                  {avatars[equippedAvatar as keyof typeof avatars].name}
                </h3>
                <p className="text-xs text-[#5a7a68] dark:text-[#8fcc9e]">
                  Avatar
                </p>
              </div>
            </div>
          </GlassCard>

          <GlassCard className="p-4">
            <div className="flex items-center gap-3">
              <div className="text-4xl">
                {pets[equippedPet as keyof typeof pets].emoji}
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">
                  {pets[equippedPet as keyof typeof pets].name}
                </h3>
                <p className="text-xs text-[#5a7a68] dark:text-[#8fcc9e]">
                  Mascota
                </p>
              </div>
            </div>
          </GlassCard>
        </div>
      </div>

      {/* Shop Button */}
      <Button
        onClick={() => navigate("/app/shop")}
        className="w-full h-14 rounded-xl bg-gradient-to-r from-[#2d7a4f] to-[#52b788] hover:from-[#1f5a38] hover:to-[#2d7a4f] text-white shadow-lg"
      >
        <ShoppingBag className="mr-2 h-5 w-5" />
        Ir a la Tienda
      </Button>

      {/* Achievements Preview */}
      <GlassCard className="p-6">
        <h3 className="font-bold text-[#0f2e1f] dark:text-[#d8f3dc] mb-4">
          Logros Recientes
        </h3>
        <div className="flex gap-3 overflow-x-auto pb-2">
          {["🏆", "🌟", "💚", "♻️", "🌱"].map((emoji, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5 + index * 0.1 }}
              className="flex-shrink-0 w-16 h-16 rounded-xl bg-gradient-to-br from-[#2d7a4f]/20 to-[#52b788]/20 flex items-center justify-center text-3xl"
            >
              {emoji}
            </motion.div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}
