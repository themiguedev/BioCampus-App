import { GlassCard } from "../components/GlassCard";
import { RankRow } from "../components/RankRow";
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

const users: User[] = [
  { id: "l1", name: "Andrea Torres",  avatar: "🦋", level: 22, xp: 6750, rank: 1 },
  { id: "l2", name: "Miguel Flores",  avatar: "🦁", level: 20, xp: 6230, rank: 2 },
  { id: "l3", name: "Sofía Rojas",    avatar: "🌺", level: 19, xp: 5890, rank: 3 },
  { id: "l4", name: "Diego Castro",   avatar: "🐬", level: 17, xp: 5340, rank: 4 },
  { id: "l5", name: "Valeria Méndez", avatar: "🦚", level: 16, xp: 4920, rank: 5 },
  { id: "l6", name: "Luis Fuentes",   avatar: "🌿", level: 14, xp: 4470, rank: 6 },
  { id: "l7", name: "Tú",             avatar: "🐱", level: 12, xp: 750,  rank: 7, isCurrentUser: true },
];

const MEDAL = {
  1: { bg: "from-[#ffd700] to-[#ffe259]", crown: "👑", height: "h-28", textColor: "text-[#7a5800]" },
  2: { bg: "from-[#c0c0c0] to-[#e0e0e0]", crown: "🥈", height: "h-20", textColor: "text-[#5a5a5a]" },
  3: { bg: "from-[#cd7f32] to-[#e5a55d]", crown: "🥉", height: "h-14", textColor: "text-[#6b3a10]" },
};

const PODIUM_ORDER = [1, 0, 2]; // indices: left=2nd, center=1st, right=3rd

function PodiumCard({ user }: { user: User }) {
  const medal = MEDAL[user.rank as 1 | 2 | 3];
  const isFirst = user.rank === 1;

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 * user.rank, type: "spring", stiffness: 180, damping: 16 }}
      className="flex flex-col items-center gap-2"
    >
      {/* Crown (1st only, floats) */}
      {isFirst && (
        <motion.div
          animate={{ y: [0, -5, 0] }}
          transition={{ repeat: Infinity, duration: 2.2, ease: "easeInOut" }}
          className="text-3xl"
        >
          👑
        </motion.div>
      )}

      {/* Avatar bubble */}
      <motion.div
        whileHover={{ scale: 1.07 }}
        className={`${isFirst ? "w-20 h-20" : "w-14 h-14"} relative rounded-2xl bg-gradient-to-br ${medal.bg} flex items-center justify-center shadow-xl`}
        style={{ fontSize: isFirst ? "2.5rem" : "1.75rem" }}
      >
        {user.avatar}
        {!isFirst && (
          <span className="absolute -bottom-1.5 -right-1.5 text-base">{medal.crown}</span>
        )}
      </motion.div>

      {/* Name + XP */}
      <div className="text-center">
        <p className={`font-bold leading-tight ${isFirst ? "text-sm" : "text-xs"} text-[#0f2e1f] dark:text-[#d8f3dc]`}>
          {user.name.split(" ")[0]}
        </p>
        <p className={`font-bold ${isFirst ? "text-sm" : "text-xs"} text-[#2d7a4f] dark:text-[#52b788]`}>
          {user.xp.toLocaleString()} XP
        </p>
      </div>

      {/* Platform */}
      <div className={`w-full ${medal.height} rounded-t-xl bg-gradient-to-b ${medal.bg} flex items-start justify-center pt-2 shadow-lg`}>
        <span className={`font-black text-lg opacity-60 ${medal.textColor}`}>{user.rank}</span>
      </div>
    </motion.div>
  );
}

export function Ranking() {
  const top3 = users.slice(0, 3);
  const rest  = users.slice(3);
  const me    = users.find((u) => u.isCurrentUser)!;

  return (
    <div className="space-y-5">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">
          Clasificación 🏆
        </h1>
        <p className="text-[#5a7a68] dark:text-[#8fcc9e] mt-1">
          Ranking URBE · Maracaibo
        </p>
      </motion.div>

      {/* ── Podium ── */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.05, duration: 0.4 }}
      >
        <GlassCard className="p-5 pb-0 bg-gradient-to-br from-[#ffd700]/8 to-[#2d7a4f]/8 overflow-hidden">
          <p className="text-xs font-semibold text-[#5a7a68] dark:text-[#8fcc9e] text-center mb-4">
            🏫 Top 3 BioCampus URBE
          </p>
          <div className="flex items-end justify-center gap-3">
            {PODIUM_ORDER.map((idx) => (
              <div key={top3[idx].id} className="flex-1 max-w-[92px]">
                <PodiumCard user={top3[idx]} />
              </div>
            ))}
          </div>
        </GlassCard>
      </motion.div>

      {/* ── Positions 4+ ── */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.45 }}
      >
        <GlassCard className="p-4 space-y-2">
          <p className="text-xs font-semibold text-[#5a7a68] dark:text-[#8fcc9e] px-1 mb-3">
            Posiciones 4 en adelante
          </p>
          {rest.map((user, i) => (
            <motion.div
              key={user.id}
              initial={{ opacity: 0, x: -14 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 + i * 0.07 }}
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
      </motion.div>

      {/* ── My position summary ── */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.75 }}
      >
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
              <p className="text-xs text-[#5a7a68] dark:text-[#8fcc9e]">Para subir un puesto</p>
              <p className="font-bold text-[#2d7a4f] dark:text-[#52b788]">
                +{(users[me.rank - 2]?.xp ?? 0) - me.xp} XP
              </p>
            </div>
          </div>
        </GlassCard>
      </motion.div>
    </div>
  );
}
