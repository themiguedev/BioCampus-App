import { useState } from "react";
import { GlassCard } from "../components/GlassCard";
import { RankRow } from "../components/RankRow";
import { EmptyState } from "../components/EmptyState";
import { Trophy, X, Leaf, Droplets, Sparkles } from "lucide-react";
import { motion } from "motion/react";

interface User {
  id: string;
  name: string;
  avatar: string;
  level: number;
  xp: number;
  rank: number;
  title: string;
  pet: string;
  stats: { recycled: number; watered: number; streak: number };
  achievements: string[];
  isCurrentUser?: boolean;
}

const users: User[] = [
  { id: "l1", name: "Andrea Torres",  avatar: "🦋", level: 22, xp: 6750, rank: 1, title: "Eco Maestra",    pet: "🐝", stats: { recycled: 312, watered: 145, streak: 30 }, achievements: ["🏆","🌟","💚","♻️","🌱"] },
  { id: "l2", name: "Miguel Flores",  avatar: "🦁", level: 20, xp: 6230, rank: 2, title: "El Protector",   pet: "🦋", stats: { recycled: 278, watered: 120, streak: 22 }, achievements: ["🏆","🌟","💚","♻️"] },
  { id: "l3", name: "Sofía Rojas",    avatar: "🌺", level: 19, xp: 5890, rank: 3, title: "Alma Verde",     pet: "🐞", stats: { recycled: 245, watered: 98,  streak: 18 }, achievements: ["🌟","💚","♻️","🌱"] },
  { id: "l4", name: "Diego Castro",   avatar: "🐬", level: 17, xp: 5340, rank: 4, title: "Héroe Verde",    pet: "🐸", stats: { recycled: 198, watered: 87,  streak: 14 }, achievements: ["💚","♻️","🌱"] },
  { id: "l5", name: "Valeria Méndez", avatar: "🦚", level: 16, xp: 4920, rank: 5, title: "Alma Verde",     pet: "✨", stats: { recycled: 176, watered: 74,  streak: 11 }, achievements: ["💚","♻️"] },
  { id: "l6", name: "Luis Fuentes",   avatar: "🌿", level: 14, xp: 4470, rank: 6, title: "Alma Verde",     pet: "🦋", stats: { recycled: 145, watered: 62,  streak: 8  }, achievements: ["♻️","🌱"] },
  { id: "l7", name: "Tú",             avatar: "🐱", level: 12, xp: 750,  rank: 7, title: "Alma Verde",     pet: "🦋", stats: { recycled: 145, watered: 67,  streak: 12 }, achievements: ["🌱"], isCurrentUser: true },
];

const MEDAL = {
  1: { bg: "from-[#ffd700] to-[#ffe259]", crown: "👑", height: "h-28", textColor: "text-[#7a5800]" },
  2: { bg: "from-[#c0c0c0] to-[#e0e0e0]", crown: "🥈", height: "h-20", textColor: "text-[#5a5a5a]" },
  3: { bg: "from-[#cd7f32] to-[#e5a55d]", crown: "🥉", height: "h-14", textColor: "text-[#6b3a10]" },
};
const PODIUM_ORDER = [1, 0, 2];

// ── Podium card ───────────────────────────────────────────────────────────
function PodiumCard({ user, onSelect }: { user: User; onSelect: (u: User) => void }) {
  const medal = MEDAL[user.rank as 1 | 2 | 3];
  const isFirst = user.rank === 1;
  return (
    <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 * user.rank, type: "spring", stiffness: 180, damping: 16 }}
      className="flex flex-col items-center gap-2">
      {isFirst && (
        <motion.div animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 2.2, ease: "easeInOut" }} className="text-3xl">👑</motion.div>
      )}
      <motion.button whileHover={{ scale: 1.07 }} whileTap={{ scale: 0.95 }} onClick={() => onSelect(user)}
        className={`${isFirst ? "w-20 h-20" : "w-14 h-14"} relative rounded-2xl bg-gradient-to-br ${medal.bg} flex items-center justify-center shadow-xl`}
        style={{ fontSize: isFirst ? "2.5rem" : "1.75rem" }}>
        {user.avatar}
        {!isFirst && <span className="absolute -bottom-1.5 -right-1.5 text-base">{medal.crown}</span>}
      </motion.button>
      <div className="text-center">
        <p className={`font-bold leading-tight ${isFirst ? "text-sm" : "text-xs"} text-[#0f2e1f] dark:text-[#d8f3dc]`}>{user.name.split(" ")[0]}</p>
        <p className={`font-bold ${isFirst ? "text-sm" : "text-xs"} text-[#2d7a4f] dark:text-[#52b788]`}>{user.xp.toLocaleString()} XP</p>
      </div>
      <div className={`w-full ${medal.height} rounded-t-xl bg-gradient-to-b ${medal.bg} flex items-start justify-center pt-2 shadow-lg`}>
        <span className={`font-black text-lg opacity-60 ${medal.textColor}`}>{user.rank}</span>
      </div>
    </motion.div>
  );
}

// ── Public profile modal ──────────────────────────────────────────────────
function PublicProfileModal({ user, onClose }: { user: User; onClose: () => void }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 z-50 flex items-end justify-center"
      onClick={onClose}>
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
      <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} transition={{ type: "spring", stiffness: 320, damping: 30 }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md bg-white dark:bg-[#0f2e1f] rounded-t-3xl shadow-2xl pb-8">
        {/* Handle */}
        <div className="flex justify-center pt-3 pb-2"><div className="w-10 h-1.5 rounded-full bg-[#d8f3dc] dark:bg-[#163f28]" /></div>

        {/* Close */}
        <button onClick={onClose} className="absolute top-4 right-4 w-8 h-8 rounded-full bg-[#f0fdf4] dark:bg-[#163f28] flex items-center justify-center">
          <X className="h-4 w-4 text-[#5a7a68] dark:text-[#8fcc9e]" />
        </button>

        <div className="px-6 pt-2 space-y-5">
          {/* Hero */}
          <div className="flex flex-col items-center text-center gap-2">
            <motion.div initial={{ scale: 0.7 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 260, damping: 16 }}
              className="w-24 h-24 rounded-full bg-gradient-to-br from-[#2d7a4f] to-[#52b788] flex items-center justify-center text-5xl shadow-xl border-4 border-white/40 dark:border-white/10 relative">
              {user.avatar}
              {/* floating pet */}
              <motion.div animate={{ y: [0, -6, 0] }} transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                className="absolute -top-1 -right-1 text-2xl">{user.pet}</motion.div>
            </motion.div>
            <h3 className="text-xl font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">{user.name}</h3>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-[#ffd700]/20 to-[#cd7f32]/20 border border-[#ffd700]/30">
              <Sparkles className="h-3.5 w-3.5 text-[#ffd700]" />
              <span className="text-sm font-bold text-[#ffd700]">{user.title}</span>
            </div>
            <p className="text-sm text-[#5a7a68] dark:text-[#8fcc9e]">Nivel {user.level} · {user.xp.toLocaleString()} XP · Puesto #{user.rank}</p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { icon: Leaf,     label: "Reciclajes", value: user.stats.recycled },
              { icon: Droplets, label: "Plantas",    value: user.stats.watered  },
              { icon: Trophy,   label: "Racha",      value: `${user.stats.streak}d` },
            ].map((s) => {
              const Icon = s.icon;
              return (
                <div key={s.label} className="bg-[#f0fdf4] dark:bg-[#163f28] rounded-2xl p-3 text-center">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#2d7a4f] to-[#52b788] flex items-center justify-center mx-auto mb-1.5">
                    <Icon className="h-4 w-4 text-white" />
                  </div>
                  <p className="font-bold text-[#2d7a4f] dark:text-[#52b788] text-sm">{s.value}</p>
                  <p className="text-[10px] text-[#5a7a68] dark:text-[#8fcc9e]">{s.label}</p>
                </div>
              );
            })}
          </div>

          {/* Achievements */}
          <div>
            <p className="text-xs font-semibold text-[#5a7a68] dark:text-[#8fcc9e] mb-2">Logros</p>
            <div className="flex gap-2 flex-wrap">
              {user.achievements.map((a, i) => (
                <motion.div key={i} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: i * 0.06, type: "spring" }}
                  className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#2d7a4f]/15 to-[#52b788]/15 flex items-center justify-center text-2xl">
                  {a}
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ── Main component ────────────────────────────────────────────────────────
export function Ranking() {
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const top3 = users.slice(0, 3);
  const rest  = users.slice(3);
  const me    = users.find((u) => u.isCurrentUser)!;

  return (
    <>
      <div className="space-y-5">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-3xl font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">Clasificación 🏆</h1>
          <p className="text-[#5a7a68] dark:text-[#8fcc9e] mt-1">Ranking URBE · Maracaibo</p>
        </motion.div>

        {/* Podium */}
        <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.05 }}>
          <GlassCard className="p-5 pb-0 bg-gradient-to-br from-[#ffd700]/8 to-[#2d7a4f]/8 overflow-hidden">
            <p className="text-xs font-semibold text-[#5a7a68] dark:text-[#8fcc9e] text-center mb-4">
              🏫 Top 3 BioCampus URBE · Toca para ver perfil
            </p>
            <div className="flex items-end justify-center gap-3">
              {PODIUM_ORDER.map((idx) => (
                <div key={top3[idx].id} className="flex-1 max-w-[92px]">
                  <PodiumCard user={top3[idx]} onSelect={setSelectedUser} />
                </div>
              ))}
            </div>
          </GlassCard>
        </motion.div>

        {/* List 4+ */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}>
          <GlassCard className="p-4 space-y-2">
            <p className="text-xs font-semibold text-[#5a7a68] dark:text-[#8fcc9e] px-1 mb-3">Posiciones 4 en adelante</p>
            {rest.length === 0 ? (
              <EmptyState emoji="🌱" title="Sin más participantes" body="Invita a tus compañeros a unirse a BioCampus para llenar el ranking." />
            ) : (
              rest.map((user, i) => (
                <motion.div key={user.id} initial={{ opacity: 0, x: -14 }} animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + i * 0.07 }}>
                  <div onClick={() => !user.isCurrentUser && setSelectedUser(user)}
                    className={!user.isCurrentUser ? "cursor-pointer" : ""}>
                    <RankRow rank={user.rank} name={user.name} avatar={user.avatar} level={user.level} xp={user.xp} isCurrentUser={user.isCurrentUser} />
                  </div>
                </motion.div>
              ))
            )}
          </GlassCard>
        </motion.div>

        {/* My position */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.75 }}>
          <GlassCard className="p-4 bg-gradient-to-r from-[#2d7a4f]/10 to-[#52b788]/10 border border-[#52b788]/20">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Trophy className="h-5 w-5 text-[#ffd700]" />
                <div>
                  <p className="text-xs text-[#5a7a68] dark:text-[#8fcc9e]">Tu posición actual</p>
                  <p className="font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">#{me.rank} · {me.xp.toLocaleString()} XP</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs text-[#5a7a68] dark:text-[#8fcc9e]">Para subir un puesto</p>
                <p className="font-bold text-[#2d7a4f] dark:text-[#52b788]">+{(users[me.rank - 2]?.xp ?? 0) - me.xp} XP</p>
              </div>
            </div>
          </GlassCard>
        </motion.div>
      </div>

      {/* Public profile modal */}
      {selectedUser && <PublicProfileModal user={selectedUser} onClose={() => setSelectedUser(null)} />}
    </>
  );
}
