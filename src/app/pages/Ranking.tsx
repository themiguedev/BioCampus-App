import { useState, useEffect, useRef } from "react";
import { GlassCard } from "../components/GlassCard";
import { RankRow } from "../components/RankRow";
import { EmptyState } from "../components/EmptyState";
import { Trophy, X, Leaf, Droplets, Sparkles, Swords, Users, GraduationCap, Globe } from "lucide-react";
import { motion } from "motion/react";
import { supabase, getEquippedPet, getEquippedTitle, getLifetimeXp, recordAllUsersLifetimeXp } from "../../lib/supabase";
import { DuelModal } from "../components/DuelModal";
import { EcoTooltip } from "../components/EcoTooltip";
import { getUniversity, getUserUniversity, UniversityCode } from "../../lib/universities";
import { UniversityUsersChart } from "../components/charts/UniversityUsersChart";
import { AllUniversitiesChart } from "../components/charts/AllUniversitiesChart";
import { getUniversityStatsData, UniversityStatsDataset, UniversityUserStat } from "../../lib/universityStats";
import { triggerHapticSelection } from "../../lib/haptics";
import { PdfExportButton } from "../components/PdfExportButton";

interface User {
  id: string;
  name: string;
  avatar: string;
  level: number;
  xp: number;
  rank: number;
  title: string;
  pet: string;
  petName: string;
  university?: string;
  stats: { recycled: number; watered: number; streak: number };
  achievements: string[];
  isCurrentUser?: boolean;
}

const AVATAR_EMOJIS: Record<string, string> = {
  fox: "🦊",
  owl: "🦉",
  plant: "🌱",
  turtle: "🐢",
  drop: "💧",
  bear: "🐻",
  lion: "🦁",
  eagle: "🦅",
  wolf: "🐺",
  chameleon: "🦎",
  panda: "🐼",
  dragon: "🐉",
};

export const PET_DATA: Record<string, { emoji: string; name: string }> = {
  butterfly: { emoji: "🦋", name: "Mariposa" },
  bee:       { emoji: "🐝", name: "Abeja" },
  ladybug:   { emoji: "🐞", name: "Mariquita" },
  firefly:   { emoji: "✨", name: "Luciérnaga" },
  frog:      { emoji: "🐸", name: "Rana Verde" },
  squirrel:  { emoji: "🐿️", name: "Ardilla Eco" },
  dolphin:   { emoji: "🐬", name: "Delfín Azul" },
  axolotl:   { emoji: "🦎", name: "Ajolote Real" },
  koala:     { emoji: "🐨", name: "Koala Forestal" },
  phoenix:   { emoji: "🦅", name: "Fénix Verde" },
  cat:       { emoji: "🐱", name: "Gato Solar" },
  dog:       { emoji: "🐶", name: "Canino Leal" },
};

export function resolvePet(rawPet?: string | null): { emoji: string; name: string } {
  if (!rawPet) return { emoji: "🦋", name: "Mariposa" };
  const lower = rawPet.toLowerCase().trim();
  if (PET_DATA[lower]) return PET_DATA[lower];
  const foundByEmoji = Object.values(PET_DATA).find((p) => p.emoji === rawPet);
  if (foundByEmoji) return foundByEmoji;
  const foundByName = Object.values(PET_DATA).find((p) => p.name.toLowerCase() === lower);
  if (foundByName) return foundByName;
  return { emoji: "🦋", name: "Mariposa" };
}

const TITLE_NAMES: Record<string, string> = {
  alma: "Alma Verde",
  protector: "El Protector",
  maestro: "Eco Maestro",
  guardia: "Guardián Ecológico",
  campeon: "Campeón Verde",
  urbe_hero: "Héroe URBE",
  sabio: "Sabio Sostenible",
  leyenda: "Leyenda Planeta",
  reciclador: "Rey del Reciclaje",
  hidro: "Señor del Agua",
  "Alma Verde": "Alma Verde",
  "El Protector": "El Protector",
  "Eco Maestro": "Eco Maestro",
  "Guardián Ecológico": "Guardián Ecológico",
  "Campeón Verde": "Campeón Verde",
  "Héroe URBE": "Héroe URBE",
  "Sabio Sostenible": "Sabio Sostenible",
  "Leyenda Planeta": "Leyenda Planeta",
  "Rey del Reciclaje": "Rey del Reciclaje",
  "Señor del Agua": "Señor del Agua",
};

const MEDAL = {
  1: { bg: "from-[#ffd700] to-[#ffe259]", crown: "👑", height: "h-28", textColor: "text-[#7a5800]" },
  2: { bg: "from-[#c0c0c0] to-[#e0e0e0]", crown: "🥈", height: "h-20", textColor: "text-[#5a5a5a]" },
  3: { bg: "from-[#cd7f32] to-[#e5a55d]", crown: "🥉", height: "h-14", textColor: "text-[#6b3a10]" },
};
const PODIUM_ORDER = [1, 0, 2];

// ── Podium card ───────────────────────────────────────────────────────────
function PodiumCard({ user, onSelect }: { user: User; onSelect: (u: User) => void }) {
  const medal = MEDAL[user.rank as 1 | 2 | 3] || MEDAL[1];
  const isFirst = user.rank === 1;
  const isImage = user.avatar?.startsWith("data:image") || user.avatar?.startsWith("http");

  return (
    <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 * user.rank, type: "spring", stiffness: 180, damping: 16 }}
      className="flex flex-col items-center gap-1.5 w-full">
      {isFirst ? (
        <motion.div animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 2.2, ease: "easeInOut" }} className="text-3xl">👑</motion.div>
      ) : (
        <div className="h-5" />
      )}
      <div className="relative">
        <motion.button whileHover={{ scale: 1.07 }} whileTap={{ scale: 0.95 }} onClick={() => onSelect(user)}
          className={`${isFirst ? "w-20 h-20" : "w-16 h-16"} relative rounded-2xl bg-gradient-to-br ${medal.bg} p-1 flex items-center justify-center shadow-xl cursor-pointer`}
        >
          {/* Inner container with overflow-hidden for the avatar image / emoji */}
          <div
            className="w-full h-full rounded-xl overflow-hidden flex items-center justify-center bg-black/15"
            style={{ fontSize: isFirst ? "2.5rem" : "1.85rem" }}
          >
            {isImage ? (
              <img src={user.avatar} alt="avatar" className="w-full h-full object-cover" />
            ) : (
              user.avatar
            )}
          </div>
        </motion.button>

        {/* Medal crown for 2nd and 3rd rank, placed outside overflow-hidden at bottom-left */}
        {!isFirst && (
          <span
            className="absolute -bottom-1 -left-1.5 w-6 h-6 rounded-full bg-white/95 dark:bg-[#163f28] shadow-md border border-slate-300 dark:border-slate-600 flex items-center justify-center text-xs pointer-events-none z-10"
          >
            {medal.crown}
          </span>
        )}

        {/* Floating Pet Companion badge placed outside overflow-hidden at top-right */}
        {user.pet && (
          <motion.div
            animate={{ y: [0, -3, 0], scale: [1, 1.06, 1] }}
            transition={{ repeat: Infinity, duration: 2.4, ease: "easeInOut" }}
            className={`absolute -top-2.5 -right-2.5 ${isFirst ? "w-9 h-9 text-xl" : "w-8 h-8 text-base"} rounded-full bg-white dark:bg-[#0f2e1f] border-2 border-[#52b788] shadow-lg flex items-center justify-center cursor-pointer z-20`}
            onClick={(e) => {
              e.stopPropagation();
              onSelect(user);
            }}
            title={`Mascota acompañante: ${user.petName}`}
          >
            {user.pet}
          </motion.div>
        )}
      </div>

      <div className="text-center flex flex-col items-center">
        <p className={`font-bold leading-tight ${isFirst ? "text-sm" : "text-xs"} text-[#0f2e1f] dark:text-[#d8f3dc] truncate max-w-[88px]`}>
          {user.name.split(" ")[0]}
        </p>
        <p className={`font-bold ${isFirst ? "text-sm" : "text-xs"} text-[#2d7a4f] dark:text-[#52b788]`}>
          {user.xp.toLocaleString()} XP
        </p>

        {/* Dedicated Pet companion chip so the pet and its name are prominently appreciated */}
        {user.pet && (
          <div
            onClick={() => onSelect(user)}
            className="inline-flex items-center gap-1 px-1.5 py-0.5 mt-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 shadow-xs cursor-pointer hover:bg-emerald-500/25 active:scale-95 transition-all whitespace-nowrap shrink-0"
            title={`Mascota acompañante: ${user.petName}`}
          >
            <span className="text-xs leading-none">{user.pet}</span>
            <span className="text-[10px] font-semibold text-[#2d7a4f] dark:text-[#52b788] max-w-[58px] truncate leading-none">
              {user.petName || "Mascota"}
            </span>
          </div>
        )}
      </div>

      <div className={`w-full ${medal.height} rounded-t-xl bg-gradient-to-b ${medal.bg} flex items-start justify-center pt-2 shadow-lg`}>
        <span className={`font-black text-lg opacity-60 ${medal.textColor}`}>{user.rank}</span>
      </div>
    </motion.div>
  );
}

// ── Public profile modal ──────────────────────────────────────────────────
function PublicProfileModal({ user, onClose, onChallenge }: { user: User; onClose: () => void; onChallenge?: (user: User) => void }) {
  const isImage = user.avatar?.startsWith("data:image") || user.avatar?.startsWith("http");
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
        <button onClick={onClose} data-modal-close className="absolute top-4 right-4 w-8 h-8 rounded-full bg-[#f0fdf4] dark:bg-[#163f28] flex items-center justify-center">
          <X className="h-4 w-4 text-[#5a7a68] dark:text-[#8fcc9e]" />
        </button>

        <div className="px-6 pt-2 space-y-5">
          {/* Hero */}
          <div className="flex flex-col items-center text-center gap-2">
            <div className="relative">
              <motion.div initial={{ scale: 0.7 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 260, damping: 16 }}
                className="w-24 h-24 rounded-full bg-gradient-to-br from-[#2d7a4f] to-[#52b788] flex items-center justify-center text-5xl shadow-xl border-4 border-white/40 dark:border-white/10 overflow-hidden">
                {isImage ? (
                  <img src={user.avatar} alt="avatar" className="w-full h-full object-cover rounded-full" />
                ) : (
                  user.avatar
                )}
              </motion.div>
              {/* floating pet companion badge */}
              {user.pet && (
                <motion.div
                  animate={{ y: [0, -4, 0], scale: [1, 1.1, 1] }}
                  transition={{ repeat: Infinity, duration: 2.2, ease: "easeInOut" }}
                  className="absolute -bottom-1 -right-1 w-10 h-10 rounded-full bg-white dark:bg-[#163f28] border-2 border-[#52b788] shadow-lg flex items-center justify-center text-2xl z-20"
                  title={`Mascota: ${user.petName}`}
                >
                  {user.pet}
                </motion.div>
              )}
            </div>

            <h3 className="text-xl font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">{user.name}</h3>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-[#ffd700]/20 to-[#cd7f32]/20 border border-[#ffd700]/30">
              <Sparkles className="h-3.5 w-3.5 text-[#ffd700]" />
              <span className="text-sm font-bold text-[#ffd700]">{user.title}</span>
            </div>
            <p className="text-sm text-[#5a7a68] dark:text-[#8fcc9e]">Nivel {user.level} · {user.xp.toLocaleString()} XP · Puesto #{user.rank}</p>

            {/* Tarjeta destacada de Mascota Acompañante */}
            <div className="flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-[#52b788]/10 dark:bg-white/5 border border-[#52b788]/30 shadow-sm w-full max-w-xs mt-1">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#2d7a4f]/20 to-[#52b788]/20 flex items-center justify-center text-2xl">
                {user.pet}
              </div>
              <div className="text-left flex-1">
                <span className="text-[10px] uppercase font-bold tracking-wider text-[#5a7a68] dark:text-[#8fcc9e] block">
                  Mascota Acompañante
                </span>
                <span className="text-xs font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">
                  {user.petName}
                </span>
              </div>
            </div>

            {/* Tarjeta destacada de Universidad en Maracaibo (solo visible al abrir más información del usuario) */}
            {user.university && (
              <div className="flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-blue-500/10 dark:bg-white/5 border border-blue-500/30 shadow-sm w-full max-w-xs">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600/20 to-emerald-600/20 flex items-center justify-center text-2xl shrink-0">
                  {getUniversity(user.university).emoji}
                </div>
                <div className="text-left flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-[#5a7a68] dark:text-[#8fcc9e] block">
                      Universidad · Maracaibo
                    </span>
                    <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-full bg-[#52b788]/20 text-[#2d7a4f] dark:text-[#52b788]">
                      {getUniversity(user.university).badge}
                    </span>
                  </div>
                  <span className="text-xs font-bold text-[#0f2e1f] dark:text-[#d8f3dc] truncate block">
                    {getUniversity(user.university).name}
                  </span>
                  <span className="text-[10px] text-[#5a7a68] dark:text-[#8fcc9e] truncate block">
                    📍 {getUniversity(user.university).campusName}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Retar a Duelo CTA */}
          {!user.isCurrentUser && onChallenge && (
            <button
              onClick={() => onChallenge(user)}
              className="w-full bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white font-bold py-3 px-4 rounded-2xl shadow-lg flex items-center justify-center gap-2 text-xs transition-all active:scale-[0.98]"
            >
              <Swords className="w-4 h-4 text-white" />
              <span>Retar a Duelo Eco de 24h (+50 XP) ⚔️</span>
            </button>
          )}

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
  const [usersList, setUsersList] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [duelOpponent, setDuelOpponent] = useState<User | null>(null);

  // Pestañas de Clasificación: Estudiantes, Por Universidad (según la cuenta), Todas las Universidades
  const [rankingTab, setRankingTab] = useState<"students" | "university" | "all_universities">("students");
  const [statsData, setStatsData] = useState<UniversityStatsDataset | null>(null);
  const [selectedUniCode, setSelectedUniCode] = useState<UniversityCode>("URBE");
  const [accountUni, setAccountUni] = useState(getUserUniversity(null));

  const handleStartChallenge = (opponent: User) => {
    setSelectedUser(null);
    setDuelOpponent(opponent);
  };

  const handleSelectUniversityUser = (u: UniversityUserStat) => {
    const found = usersList.find((ul) => ul.id === u.id);
    if (found) {
      setSelectedUser(found);
    } else {
      setSelectedUser({
        id: u.id,
        name: u.name,
        avatar: u.avatar,
        level: Math.max(1, Math.floor(u.xp / 100)),
        xp: u.xp,
        rank: u.rank,
        title: "Eco Estudiante",
        pet: "🦋",
        petName: "Mariposa",
        university: u.universityCode,
        stats: { recycled: Math.floor(u.kg * 2), watered: 3, streak: 2 },
        achievements: ["🌱"],
        isCurrentUser: u.isCurrentUser,
      });
    }
  };

  useEffect(() => {
    async function fetchRanking() {
      setLoading(true);
      let currentUserId: string | null = null;
      let realUsers: User[] = [];

      if (import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_URL !== "YOUR_SUPABASE_URL") {
        try {
          const { data: session } = await supabase.auth.getSession();
          currentUserId = session?.session?.user?.id || null;

          const { data, error } = await supabase
            .from("profiles")
            .select("*")
            .order("points", { ascending: false })
            .limit(50);

          if (!error && data && data.length > 0) {
            // Guardar en memoria/historial los puntos máximos de todos los usuarios
            recordAllUsersLifetimeXp(data);

            const mapped: User[] = data.map((p) => {
              const isMe = p.id === currentUserId;
              let avatar = p.avatar_url;
              if (!avatar) {
                avatar = "🌱";
              } else if (AVATAR_EMOJIS[avatar]) {
                avatar = AVATAR_EMOJIS[avatar];
              }

              const activeRawTitle = isMe ? getEquippedTitle(p.equipped_title, p.id) : p.equipped_title;
              let title = activeRawTitle ? (TITLE_NAMES[activeRawTitle] || activeRawTitle) : (p.level > 10 ? "Eco Maestro" : "Alma Verde");

              const activeRawPet = isMe ? getEquippedPet(p.equipped_pet, p.id) : p.equipped_pet;
              const petData = resolvePet(activeRawPet);

              // Consultar el historial acumulado de XP (nunca disminuye al gastar puntos en la tienda)
              const historicalXp = getLifetimeXp(p.id, p.points || 0);
              const computedLevel = Math.max(1, Math.floor(historicalXp / 100));

              return {
                id: p.id,
                name: p.full_name || (p.email ? p.email.split("@")[0] : "Estudiante"),
                avatar,
                level: computedLevel,
                xp: historicalXp,
                rank: 1, // Se calcula ordenando por historial de XP
                title,
                pet: petData.emoji,
                petName: petData.name,
                university: isMe ? (p.university || getUserUniversity(p.id).code) : (p.university || "URBE"),
                stats: {
                  recycled: Math.floor((p.kg_recycled || 0) * 2) || 0,
                  watered: 5,
                  streak: 3,
                },
                achievements: ["🌱", "💚"],
                isCurrentUser: isMe,
              };
            });

            // Ordenar por experiencia histórica acumulada descendente
            mapped.sort((a, b) => b.xp - a.xp);
            mapped.forEach((u, idx) => {
              u.rank = idx + 1;
            });
            realUsers = mapped;
          }
        } catch (err) {
          console.error("Error al cargar ranking exclusivo de Supabase:", err);
        }
      }

      setUsersList(realUsers);

      // Cargar agregados de universidades y gráficos
      try {
        const meUser = realUsers.find((u) => u.isCurrentUser);
        const stats = await getUniversityStatsData(
          currentUserId,
          meUser?.xp || 0,
          meUser?.stats?.recycled ? meUser.stats.recycled / 2 : 0,
          meUser?.name || "Tú"
        );
        setStatsData(stats);
        setAccountUni(stats.accountUniversity);
        setSelectedUniCode(stats.accountUniversity.code);
      } catch (err) {
        console.warn("Error cargando university stats en ranking:", err);
      }

      setLoading(false);
    }
    fetchRanking();

    window.addEventListener("biocampus_items_updated", fetchRanking);
    return () => window.removeEventListener("biocampus_items_updated", fetchRanking);
  }, []);

  const rankingContainerRef = useRef<HTMLDivElement>(null);
  const top3 = usersList.slice(0, 3);
  const rest  = usersList.slice(3);
  const me    = usersList.find((u) => u.isCurrentUser);

  return (
    <>
      <div ref={rankingContainerRef} className="space-y-5 pb-12">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2">
              <h1 className="text-3xl font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">Clasificación 🏆</h1>
              <EcoTooltip
                title="Clasificación y Gráficas de Maracaibo"
                position="bottom"
                align="start"
                icon="info"
                content="Descubre la clasificación individual de estudiantes, el gráfico general por universidad según tu cuenta y la comparativa de todas las universidades de Maracaibo."
              />
            </div>

            <PdfExportButton
              targetRef={rankingContainerRef}
              title="Reporte Oficial de Clasificación y Ranking"
              subtitle="Tabla de Posiciones y Rendimiento Ecológico Universitario"
              fileName="Reporte_Ranking_BioCampus"
              metadata={[
                { label: "Pestaña", value: rankingTab.toUpperCase() },
                { label: "Universidad", value: accountUni.shortName },
                { label: "Estudiantes", value: `${usersList.length} usuarios` },
              ]}
              variant="button"
              size="sm"
              label="Reporte PDF"
            />
          </div>
          <p className="text-[#5a7a68] dark:text-[#8fcc9e] mt-1">
            Clasificación ecológica individual y universitaria en Maracaibo
          </p>
        </motion.div>

        {/* Pestañas de Navegación de Clasificación */}
        <div className="flex bg-black/5 dark:bg-white/10 p-1 rounded-2xl gap-1 text-xs font-semibold overflow-x-auto no-scrollbar">
          <button
            onClick={() => {
              triggerHapticSelection();
              setRankingTab("students");
            }}
            className={`flex-1 py-2 px-2 sm:px-3 rounded-xl transition-all whitespace-nowrap flex items-center justify-center gap-1.5 ${
              rankingTab === "students"
                ? "bg-gradient-to-r from-[#2d7a4f] to-[#52b788] text-white shadow-md font-bold"
                : "text-[#5a7a68] dark:text-[#8fcc9e] hover:bg-black/5 dark:hover:bg-white/5"
            }`}
          >
            <Users className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Estudiantes</span>
          </button>

          <button
            onClick={() => {
              triggerHapticSelection();
              setRankingTab("university");
            }}
            className={`flex-1 py-2 px-2 sm:px-3 rounded-xl transition-all whitespace-nowrap flex items-center justify-center gap-1.5 ${
              rankingTab === "university"
                ? "bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md font-bold"
                : "text-[#5a7a68] dark:text-[#8fcc9e] hover:bg-black/5 dark:hover:bg-white/5"
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate sm:hidden">Por {accountUni.shortName}</span>
            <span className="truncate hidden sm:inline">Por Universidad ({accountUni.shortName})</span>
          </button>

          <button
            onClick={() => {
              triggerHapticSelection();
              setRankingTab("all_universities");
            }}
            className={`flex-1 py-2 px-2 sm:px-3 rounded-xl transition-all whitespace-nowrap flex items-center justify-center gap-1.5 ${
              rankingTab === "all_universities"
                ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md font-bold"
                : "text-[#5a7a68] dark:text-[#8fcc9e] hover:bg-black/5 dark:hover:bg-white/5"
            }`}
          >
            <Globe className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate sm:hidden">Todas</span>
            <span className="truncate hidden sm:inline">Todas las Universidades</span>
          </button>
        </div>

        {/* CONTENIDO SEGÚN LA PESTAÑA */}
        {rankingTab === "university" && statsData && (
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
            <UniversityUsersChart
              usersByUniversity={statsData.universityUsersMap}
              accountUniversityCode={accountUni.code}
              selectedUniversityCode={selectedUniCode}
              onUniversityChange={(code) => setSelectedUniCode(code)}
              onSelectUser={handleSelectUniversityUser}
            />
          </motion.div>
        )}

        {rankingTab === "all_universities" && statsData && (
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
            <AllUniversitiesChart
              universities={statsData.universitiesAggregate}
              accountUniversityCode={accountUni.code}
              onSelectUniversity={(code) => {
                setSelectedUniCode(code as UniversityCode);
                setRankingTab("university");
              }}
            />
          </motion.div>
        )}

        {rankingTab === "students" && (
          loading ? (
            <GlassCard className="p-8 text-center text-[#5a7a68] dark:text-[#8fcc9e]">
              <Sparkles className="h-6 w-6 animate-spin mx-auto mb-2 text-[#52b788]" />
              <p className="text-sm">Cargando clasificación de la comunidad...</p>
            </GlassCard>
          ) : usersList.length === 0 ? (
            <EmptyState
              emoji="🌱"
              title="Sin usuarios registrados aún"
              body="No hay usuarios en la base de datos. ¡Sé el primero en registrarte y acumular XP!"
            />
          ) : (
            <>
              {/* Podium for available top users */}
              {top3.length > 0 && (
                <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.05 }}>
                  <GlassCard className="p-5 pb-0 bg-gradient-to-br from-[#ffd700]/8 to-[#2d7a4f]/8 overflow-hidden">
                    <p className="text-xs font-semibold text-[#5a7a68] dark:text-[#8fcc9e] text-center mb-4">
                      🏫 Top Comunidad BioCampus · Toca para ver perfil
                    </p>
                    <div className="flex items-end justify-center gap-2 sm:gap-3">
                      {PODIUM_ORDER.map((idx) => (
                        <div key={top3[idx]?.id || idx} className="flex-1 max-w-[102px]">
                          {top3[idx] ? (
                            <PodiumCard user={top3[idx]} onSelect={setSelectedUser} />
                          ) : (
                            <div className="h-12" />
                          )}
                        </div>
                      ))}
                    </div>
                  </GlassCard>
                </motion.div>
              )}

              {/* Rest list if 4+ users exist */}
              {rest.length > 0 && (
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
                <GlassCard className="p-4 space-y-2">
                  <p className="text-xs font-semibold text-[#5a7a68] dark:text-[#8fcc9e] px-1 mb-3">Más posiciones en la comunidad</p>
                  {rest.map((user) => (
                    <motion.div key={user.id} initial={{ opacity: 0, x: -14 }} animate={{ opacity: 1, x: 0 }}>
                      <div onClick={() => !user.isCurrentUser && setSelectedUser(user)}
                        className={!user.isCurrentUser ? "cursor-pointer" : ""}>
                        <RankRow
                          rank={user.rank}
                          name={user.name}
                          avatar={user.avatar}
                          level={user.level}
                          xp={user.xp}
                          title={user.title}
                          pet={user.pet}
                          petName={user.petName}
                          isCurrentUser={user.isCurrentUser}
                        />
                      </div>
                    </motion.div>
                  ))}
                </GlassCard>
              </motion.div>
            )}

            {/* My position */}
            {me && (
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }}>
                <GlassCard className="p-4 bg-gradient-to-r from-[#2d7a4f]/10 to-[#52b788]/10 border border-[#52b788]/20">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <Trophy className="h-5 w-5 text-[#ffd700]" />
                        {me.pet && (
                          <span className="absolute -bottom-1 -right-1 text-xs" title={me.petName}>
                            {me.pet}
                          </span>
                        )}
                      </div>
                      <div>
                        <p className="text-xs text-[#5a7a68] dark:text-[#8fcc9e]">
                          Tu posición actual {me.pet && `· ${me.pet} ${me.petName}`}
                        </p>
                        <p className="font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">#{me.rank} · {me.xp.toLocaleString()} XP</p>
                      </div>
                    </div>
                    {me.rank > 1 && usersList[me.rank - 2] && (
                      <div className="text-right">
                        <p className="text-xs text-[#5a7a68] dark:text-[#8fcc9e]">Para subir un puesto</p>
                        <p className="font-bold text-[#2d7a4f] dark:text-[#52b788]">
                          +{usersList[me.rank - 2].xp - me.xp + 1} XP
                        </p>
                      </div>
                    )}
                  </div>
                </GlassCard>
              </motion.div>
            )}
          </>
        ))}
      </div>

      {/* Public profile modal */}
      {selectedUser && (
        <PublicProfileModal
          user={selectedUser}
          onClose={() => setSelectedUser(null)}
          onChallenge={handleStartChallenge}
        />
      )}

      {/* Duel Modal */}
      <DuelModal
        open={!!duelOpponent}
        opponent={duelOpponent}
        onClose={() => setDuelOpponent(null)}
      />
    </>
  );
}
