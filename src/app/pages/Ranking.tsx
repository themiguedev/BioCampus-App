import { useState } from "react";
import { GlassCard } from "../components/GlassCard";
import { RankRow } from "../components/RankRow";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { Trophy } from "lucide-react";
import { motion } from "motion/react";

interface User {
  id: string;
  name: string;
  avatar: string;
  level: number;
  xp: number;
  rank: number;
  isCurrentUser?: boolean;
}

const globalUsers: User[] = [
  { id: "1", name: "María González", avatar: "🦊", level: 28, xp: 8450, rank: 1 },
  { id: "2", name: "Carlos Ramírez", avatar: "🐺", level: 26, xp: 7820, rank: 2 },
  { id: "3", name: "Ana Martínez", avatar: "🦋", level: 24, xp: 7250, rank: 3 },
  { id: "4", name: "José López", avatar: "🦅", level: 22, xp: 6890, rank: 4 },
  { id: "5", name: "Laura Pérez", avatar: "🌺", level: 21, xp: 6420, rank: 5 },
  { id: "6", name: "Pedro Sánchez", avatar: "🐬", level: 19, xp: 5980, rank: 6 },
  { id: "7", name: "Carmen Díaz", avatar: "🦁", level: 18, xp: 5540, rank: 7 },
  { id: "8", name: "Miguel Torres", avatar: "🌿", level: 16, xp: 5100, rank: 8 },
  { id: "9", name: "Sofía Rojas", avatar: "🐸", level: 15, xp: 4830, rank: 9 },
  { id: "10", name: "Diego Castro", avatar: "🌻", level: 14, xp: 4520, rank: 10 },
  { id: "11", name: "Valeria Méndez", avatar: "🦚", level: 13, xp: 4110, rank: 11 },
  { id: "12", name: "Tú", avatar: "🐱", level: 12, xp: 750, rank: 12, isCurrentUser: true },
];

const localUsers: User[] = [
  { id: "l1", name: "Andrea Torres", avatar: "🦋", level: 22, xp: 6750, rank: 1 },
  { id: "l2", name: "Miguel Flores", avatar: "🦁", level: 20, xp: 6230, rank: 2 },
  { id: "l3", name: "Sofía Rojas", avatar: "🌺", level: 19, xp: 5890, rank: 3 },
  { id: "l4", name: "Diego Castro", avatar: "🐬", level: 17, xp: 5340, rank: 4 },
  { id: "l5", name: "Valeria Méndez", avatar: "🦚", level: 16, xp: 4920, rank: 5 },
  { id: "l6", name: "Luis Fuentes", avatar: "🌿", level: 14, xp: 4470, rank: 6 },
  { id: "l7", name: "Tú", avatar: "🐱", level: 12, xp: 750, rank: 7, isCurrentUser: true },
];

const PODIUM_ORDER = [1, 0, 2]; // indices: left=2nd, center=1st, right=3rd

const MEDAL = {
  1: { bg: "from-[#ffd700] to-[#ffe259]", crown: "👑", label: "Oro", height: "h-28" },
  2: { bg: "from-[#c0c0c0] to-[#e0e0e0]", crown: "🥈", label: "Plata", height: "h-20" },
  3: { bg: "from-[#cd7f32] to-[#e5a55d]", crown: "🥉", label: "Bronce", height: "h-14" },
};

function PodiumCard({ user }: { user: User }) {
  const medal = MEDAL[user.rank as 1 | 2 | 3];
  const isFirst = user.rank === 1;

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 * user.rank, type: "spring", stiffness: 200 }}
      className="flex flex-col items-center gap-2"
    >
      {/* Crown + avatar */}
      <div className="relative flex flex-col items-center">
        {isFirst && (
          <motion.div
            animate={{ y: [0, -4, 0] }}
            transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
            className="text-2xl mb-1"
          >
            👑
          </motion.div>
        )}
        <div
          className={`${isFirst ? "w-20 h-20" : "w-14 h-14"} rounded-2xl bg-gradient-to-br ${medal.bg} flex items-center justify-center shadow-xl text-${isFirst ? "3xl" : "2xl"}`}
        >
          {user.avatar}
        </div>
        {!isFirst && (
          <div className="absolute -bottom-1 -right-1 text-base">{medal.crown}</div>
        )}
      </div>

      {/* Name + XP */}
      <div className="text-center">
        <p
          className={`font-bold text-[#0f2e1f] dark:text-[#d8f3dc] leading-tight ${isFirst ? "text-sm" : "text-xs"}`}
        >
          {user.name.split(" ")[0]}
        </p>
        <p className={`font-bold text-[#2d7a4f] dark:text-[#52b788] ${isFirst ? "text-sm" : "text-xs"}`}>
          {user.xp.toLocaleString()} XP
        </p>
      </div>

      {/* Podium platform */}
      <div
        className={`w-full ${medal.height} rounded-t-xl bg-gradient-to-b ${medal.bg} flex items-start justify-center pt-2 shadow-lg`}
      >
        <span className="font-black text-white/80 text-lg">{user.rank}</span>
      </div>
    </motion.div>
  );
}

function PodiumSection({ users }: { users: User[] }) {
  const top3 = users.slice(0, 3);
  const ordered = PODIUM_ORDER.map((i) => top3[i]).filter(Boolean);

  return (
    <GlassCard className="p-5 bg-gradient-to-br from-[#ffd700]/8 to-[#2d7a4f]/8 overflow-hidden">
      <div className="flex items-end justify-center gap-3">
        {ordered.map((user) => (
          <div key={user.id} className="flex-1 max-w-[90px]">
            <PodiumCard user={user} />
          </div>
        ))}
      </div>
    </GlassCard>
  );
}

export function Ranking() {
  const [activeTab, setActiveTab] = useState("global");

  const users = activeTab === "global" ? globalUsers : localUsers;
  const top3 = users.slice(0, 3);
  const rest = users.slice(3);

  return (
    <div className="space-y-5">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">
          Clasificación 🏆
        </h1>
        <p className="text-[#5a7a68] dark:text-[#8fcc9e] mt-1">
          Compite y escala posiciones
        </p>
      </motion.div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2 h-12 bg-white/50 dark:bg-white/5 backdrop-blur-xl rounded-2xl p-1">
          <TabsTrigger
            value="global"
            className="rounded-xl data-[state=active]:bg-gradient-to-r data-[state=active]:from-[#2d7a4f] data-[state=active]:to-[#52b788] data-[state=active]:text-white"
          >
            🌎 Global
          </TabsTrigger>
          <TabsTrigger
            value="local"
            className="rounded-xl data-[state=active]:bg-gradient-to-r data-[state=active]:from-[#2d7a4f] data-[state=active]:to-[#52b788] data-[state=active]:text-white"
          >
            🏫 URBE
          </TabsTrigger>
        </TabsList>

        {(["global", "local"] as const).map((tab) => (
          <TabsContent key={tab} value={tab} className="mt-5 space-y-5">
            {/* Podium */}
            <PodiumSection users={tab === "global" ? globalUsers : localUsers} />

            {/* List from rank 4 */}
            <GlassCard className="p-4 space-y-2">
              <p className="text-xs font-semibold text-[#5a7a68] dark:text-[#8fcc9e] px-1 mb-3">
                Posiciones 4 en adelante
              </p>
              {(tab === "global" ? globalUsers : localUsers).slice(3).map((user, i) => (
                <motion.div
                  key={user.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 + i * 0.06 }}
                >
                  <RankRow
                    rank={user.rank}
                    name={user.name}
                    avatar={user.avatar}
                    level={user.level}
                    xp={user.xp}
                    isCurrentUser={user.isCurrentUser}
                  />
                </motion.div>
              ))}
            </GlassCard>

            {/* My position summary */}
            {(tab === "global" ? globalUsers : localUsers).find((u) => u.isCurrentUser) && (() => {
              const me = (tab === "global" ? globalUsers : localUsers).find((u) => u.isCurrentUser)!;
              return (
                <GlassCard className="p-4 bg-gradient-to-r from-[#2d7a4f]/10 to-[#52b788]/10 border border-[#52b788]/20">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Trophy className="h-5 w-5 text-[#ffd700]" />
                      <div>
                        <p className="text-xs text-[#5a7a68] dark:text-[#8fcc9e]">Tu posición actual</p>
                        <p className="font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">
                          #{me.rank} · {me.xp.toLocaleString()} XP
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-[#5a7a68] dark:text-[#8fcc9e]">Para subir</p>
                      <p className="font-bold text-[#2d7a4f] dark:text-[#52b788]">
                        +{((tab === "global" ? globalUsers : localUsers)[me.rank - 2]?.xp ?? 0) - me.xp} XP
                      </p>
                    </div>
                  </div>
                </GlassCard>
              );
            })()}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
