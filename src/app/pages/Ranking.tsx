import { useState } from "react";
import { GlassCard } from "../components/GlassCard";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { Trophy, Medal, Crown } from "lucide-react";
import { motion } from "motion/react";

interface User {
  id: string;
  name: string;
  level: number;
  xp: number;
  rank: number;
}

export function Ranking() {
  const [activeTab, setActiveTab] = useState("global");

  const globalUsers: User[] = [
    { id: "1", name: "María González", level: 28, xp: 8450, rank: 1 },
    { id: "2", name: "Carlos Ramírez", level: 26, xp: 7820, rank: 2 },
    { id: "3", name: "Ana Martínez", level: 24, xp: 7250, rank: 3 },
    { id: "4", name: "José López", level: 22, xp: 6890, rank: 4 },
    { id: "5", name: "Laura Pérez", level: 21, xp: 6420, rank: 5 },
    { id: "6", name: "Pedro Sánchez", level: 19, xp: 5980, rank: 6 },
    { id: "7", name: "Carmen Díaz", level: 18, xp: 5540, rank: 7 },
  ];

  const localUsers: User[] = [
    { id: "1", name: "Andrea Torres", level: 22, xp: 6750, rank: 1 },
    { id: "2", name: "Miguel Flores", level: 20, xp: 6230, rank: 2 },
    { id: "3", name: "Sofía Rojas", level: 19, xp: 5890, rank: 3 },
    { id: "4", name: "Diego Castro", level: 17, xp: 5340, rank: 4 },
    { id: "5", name: "Valeria Méndez", level: 16, xp: 4920, rank: 5 },
  ];

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return { icon: Crown, color: "text-[#ffd700]", bg: "from-[#ffd700] to-[#ffed4e]" };
      case 2:
        return { icon: Medal, color: "text-[#c0c0c0]", bg: "from-[#c0c0c0] to-[#e5e5e5]" };
      case 3:
        return { icon: Medal, color: "text-[#cd7f32]", bg: "from-[#cd7f32] to-[#e5a55d]" };
      default:
        return null;
    }
  };

  const renderUserCard = (user: User, index: number) => {
    const rankDetails = getRankIcon(user.rank);
    const isTopThree = user.rank <= 3;

    return (
      <motion.div
        key={user.id}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.1 }}
      >
        <GlassCard
          className={`p-4 ${
            isTopThree
              ? "bg-gradient-to-br from-[#ffd700]/10 to-[#2d7a4f]/10"
              : ""
          }`}
        >
          <div className="flex items-center gap-4">
            {/* Rank */}
            <div className="flex items-center justify-center">
              {rankDetails ? (
                <div
                  className={`w-12 h-12 rounded-xl bg-gradient-to-br ${rankDetails.bg} flex items-center justify-center shadow-lg`}
                >
                  <rankDetails.icon className={`h-6 w-6 ${rankDetails.color}`} />
                </div>
              ) : (
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#8fcc9e] to-[#52b788] flex items-center justify-center text-white font-bold text-lg shadow-lg">
                  {user.rank}
                </div>
              )}
            </div>

            {/* User Info */}
            <div className="flex-1">
              <h3 className="font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">
                {user.name}
              </h3>
              <p className="text-sm text-[#5a7a68] dark:text-[#8fcc9e]">
                Nivel {user.level}
              </p>
            </div>

            {/* XP */}
            <div className="text-right">
              <div className="font-bold text-[#2d7a4f] dark:text-[#52b788]">
                {user.xp.toLocaleString()}
              </div>
              <div className="text-xs text-[#5a7a68] dark:text-[#8fcc9e]">
                XP
              </div>
            </div>
          </div>
        </GlassCard>
      </motion.div>
    );
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-3xl font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">
          Clasificación 🏆
        </h1>
        <p className="text-[#5a7a68] dark:text-[#8fcc9e] mt-1">
          Compite con otros estudiantes
        </p>
      </motion.div>

      {/* User Position Card */}
      <GlassCard className="p-6 bg-gradient-to-br from-[#2d7a4f]/10 to-[#52b788]/10">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-[#5a7a68] dark:text-[#8fcc9e] mb-1">
              Tu Posición
            </p>
            <h2 className="text-3xl font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">
              #12
            </h2>
          </div>
          <div className="text-right">
            <p className="text-sm text-[#5a7a68] dark:text-[#8fcc9e] mb-1">
              Tu XP
            </p>
            <h2 className="text-3xl font-bold text-[#2d7a4f] dark:text-[#52b788]">
              750
            </h2>
          </div>
        </div>
      </GlassCard>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2 h-12 bg-white/50 dark:bg-white/5 backdrop-blur-xl rounded-2xl p-1">
          <TabsTrigger
            value="global"
            className="rounded-xl data-[state=active]:bg-gradient-to-r data-[state=active]:from-[#2d7a4f] data-[state=active]:to-[#52b788] data-[state=active]:text-white"
          >
            Global
          </TabsTrigger>
          <TabsTrigger
            value="local"
            className="rounded-xl data-[state=active]:bg-gradient-to-r data-[state=active]:from-[#2d7a4f] data-[state=active]:to-[#52b788] data-[state=active]:text-white"
          >
            Local (URBE)
          </TabsTrigger>
        </TabsList>

        <TabsContent value="global" className="mt-6 space-y-3">
          {globalUsers.map((user, index) => renderUserCard(user, index))}
        </TabsContent>

        <TabsContent value="local" className="mt-6 space-y-3">
          {localUsers.map((user, index) => renderUserCard(user, index))}
        </TabsContent>
      </Tabs>

      {/* Info */}
      <GlassCard className="p-4 bg-gradient-to-br from-[#52b788]/10 to-[#2d7a4f]/10">
        <p className="text-sm text-[#5a7a68] dark:text-[#8fcc9e] text-center">
          🎯 El ranking se actualiza cada hora
        </p>
      </GlassCard>
    </div>
  );
}
