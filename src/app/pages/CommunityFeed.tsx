import { useState } from "react";
import { GlassCard } from "../components/GlassCard";
import { ActionBtn } from "../components/ActionBtn";
import { EmptyState } from "../components/EmptyState";
import { motion, AnimatePresence } from "motion/react";
import { CheckCircle2, Plus, X, Send, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { supabase, cacheProfileLocally, recordLifetimeXp } from "../../lib/supabase";
import { triggerBadgeConfetti } from "../../lib/confetti";
import { triggerHapticSuccess, triggerHapticImpact } from "../../lib/haptics";
import { playEcoActionSound } from "../../lib/audio";

interface Report {
  id: string;
  author: string;
  avatar: string;
  role: string;
  location: string;
  text: string;
  timeAgo: string;
  category: "reciclar" | "regar" | "limpiar" | "otro";
  xpReward: number;
  validations: number;
  validated: boolean;
  reactions: { leaf: number; heart: number; clap: number };
  myReactions: { leaf: boolean; heart: boolean; clap: boolean };
}

const CATEGORY_META = {
  reciclar: { emoji: "♻️", color: "from-[#52b788] to-[#2d7a4f]",  label: "Reciclaje" },
  regar:    { emoji: "💧", color: "from-[#60b4d0] to-[#2d7a8a]",  label: "Riego"     },
  limpiar:  { emoji: "🧹", color: "from-[#8fcc9e] to-[#52b788]",  label: "Limpieza"  },
  otro:     { emoji: "🌿", color: "from-[#b7e4c7] to-[#8fcc9e]",  label: "Acción Verde" },
};

const REACTION_META = [
  { key: "leaf"  as const, emoji: "🌿", label: "Eco"   },
  { key: "heart" as const, emoji: "💚", label: "Me gusta" },
  { key: "clap"  as const, emoji: "👏", label: "Aplaudir" },
];

const INITIAL_REPORTS: Report[] = [
  {
    id: "1", author: "María González", avatar: "🦊", role: "Estudiante · Ingeniería",
    location: "Bloque G", text: "La papelera de reciclaje del Bloque G está llena. ¡Necesita vaciado urgente para mantener el orden!",
    timeAgo: "hace 5 min", category: "reciclar", xpReward: 25, validations: 4, validated: false,
    reactions: { leaf: 3, heart: 1, clap: 0 }, myReactions: { leaf: false, heart: false, clap: false },
  },
  {
    id: "2", author: "Carlos Ramírez", avatar: "🐺", role: "Docente · Sistemas",
    location: "Jardín Central", text: "Regué las plantas del jardín central esta mañana. El naranjo está floreciendo bien esta semana 🌸",
    timeAgo: "hace 18 min", category: "regar", xpReward: 30, validations: 7, validated: false,
    reactions: { leaf: 8, heart: 5, clap: 2 }, myReactions: { leaf: false, heart: false, clap: false },
  },
  {
    id: "3", author: "Ana Martínez", avatar: "🦋", role: "Estudiante · Arquitectura",
    location: "Cancha Deportiva", text: "Limpié la zona de la cancha después del receso. Recogí aproximadamente 2 kg de desechos plásticos.",
    timeAgo: "hace 42 min", category: "limpiar", xpReward: 40, validations: 12, validated: false,
    reactions: { leaf: 14, heart: 9, clap: 7 }, myReactions: { leaf: false, heart: false, clap: false },
  },
  {
    id: "4", author: "José López", avatar: "🦅", role: "Personal · Mantenimiento",
    location: "Biblioteca", text: "Instalamos nuevos contenedores diferenciados en la entrada de la biblioteca. Verde para vidrio, azul para papel.",
    timeAgo: "hace 1 h", category: "reciclar", xpReward: 50, validations: 21, validated: true,
    reactions: { leaf: 20, heart: 15, clap: 11 }, myReactions: { leaf: false, heart: false, clap: false },
  },
];

export function CommunityFeed() {
  const [reports, setReports] = useState<Report[]>(INITIAL_REPORTS);
  const [totalXP, setTotalXP] = useState(0);
  const [showModal, setShowModal] = useState(false);

  // New report form state
  const [newLocation, setNewLocation] = useState("");
  const [newText, setNewText] = useState("");
  const [newCategory, setNewCategory] = useState<"reciclar" | "regar" | "limpiar" | "otro">("reciclar");

  const handleValidate = async (id: string) => {
    const targetReport = reports.find((r) => r.id === id);
    if (!targetReport || targetReport.validated) return;

    triggerBadgeConfetti();
    triggerHapticSuccess();
    playEcoActionSound();

    const xpEarned = targetReport.xpReward;
    setTotalXP((xp) => xp + xpEarned);

    setReports((prev) =>
      prev.map((r) => {
        if (r.id === id) {
          return { ...r, validated: true, validations: r.validations + 1 };
        }
        return r;
      })
    );

    // Sync XP with Supabase
    if (import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_URL !== "YOUR_SUPABASE_URL") {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const { data: profile } = await supabase.from("profiles").select("points").eq("id", user.id).single();
          if (profile) {
            const newPoints = (profile.points || 0) + xpEarned;
            recordLifetimeXp(user.id, newPoints);
            await supabase.from("profiles").update({ points: newPoints }).eq("id", user.id);
            cacheProfileLocally({ ...profile, points: newPoints }, user.id);
          }
        }
      } catch (err) {
        console.error("Error al actualizar puntos de comunidad en Supabase:", err);
      }
    }

    toast.success(`+${xpEarned} XP ganados por validar 🎉`, {
      description: "¡Gracias por verificar esta acción ecológica en URBE!",
    });
  };

  const handleReact = (reportId: string, key: "leaf" | "heart" | "clap") => {
    triggerHapticImpact();
    setReports((prev) =>
      prev.map((r) => {
        if (r.id !== reportId) return r;
        const already = r.myReactions[key];
        return {
          ...r,
          reactions: { ...r.reactions, [key]: r.reactions[key] + (already ? -1 : 1) },
          myReactions: { ...r.myReactions, [key]: !already },
        };
      })
    );
  };

  const handleCreateReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLocation.trim() || !newText.trim()) {
      toast.error("Por favor completa la ubicación y la descripción");
      return;
    }

    triggerBadgeConfetti();
    triggerHapticSuccess();
    playEcoActionSound();

    const createdReport: Report = {
      id: String(Date.now()),
      author: "Tú (Estudiante URBE)",
      avatar: "🦊",
      role: "Estudiante · BioCampus",
      location: newLocation.trim(),
      text: newText.trim(),
      timeAgo: "hace un momento",
      category: newCategory,
      xpReward: 20,
      validations: 1,
      validated: true,
      reactions: { leaf: 1, heart: 1, clap: 0 },
      myReactions: { leaf: true, heart: true, clap: false },
    };

    setReports([createdReport, ...reports]);
    setTotalXP((xp) => xp + 20);

    // Sync XP to Supabase
    if (import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_URL !== "YOUR_SUPABASE_URL") {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const { data: profile } = await supabase.from("profiles").select("points").eq("id", user.id).single();
          if (profile) {
            const newPoints = (profile.points || 0) + 20;
            recordLifetimeXp(user.id, newPoints);
            await supabase.from("profiles").update({ points: newPoints }).eq("id", user.id);
            cacheProfileLocally({ ...profile, points: newPoints }, user.id);
          }
        }
      } catch (err) {
        console.error("Error al publicar reporte en Supabase:", err);
      }
    }

    toast.success("¡Reporte publicado con éxito! 🎉 (+20 XP)", {
      description: "Tu acción ecológica ha sido publicada en el feed del campus.",
    });

    setNewLocation("");
    setNewText("");
    setShowModal(false);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">Comunidad 🌍</h1>
            <p className="text-[#5a7a68] dark:text-[#8fcc9e] mt-1">Valida reportes y gana XP</p>
          </div>
          {totalXP > 0 && (
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}
              className="flex items-center gap-1 bg-gradient-to-r from-[#ffd700] to-[#f4a800] text-[#0f2e1f] px-3 py-1.5 rounded-full text-sm font-bold shadow-lg">
              🔥 +{totalXP} XP
            </motion.div>
          )}
        </div>
      </motion.div>

      {/* New report prompt */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <GlassCard className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#52b788] to-[#2d7a4f] flex items-center justify-center text-white text-xl flex-shrink-0">🦊</div>
            <div
              onClick={() => setShowModal(true)}
              className="flex-1 h-10 rounded-xl bg-white/50 dark:bg-white/10 px-4 flex items-center text-sm text-[#5a7a68] dark:text-[#8fcc9e] cursor-pointer hover:bg-white/70 dark:hover:bg-white/15 transition-all"
            >
              Reporta una acción ecológica...
            </div>
            <button
              onClick={() => setShowModal(true)}
              className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#2d7a4f] to-[#52b788] flex items-center justify-center shadow-lg text-white flex-shrink-0 active:scale-95 transition-transform"
            >
              <Plus className="h-5 w-5" />
            </button>
          </div>
        </GlassCard>
      </motion.div>

      {/* Feed or empty state */}
      {reports.length === 0 ? (
        <EmptyState
          emoji="🌱"
          title="El feed está vacío"
          body="Aún no hay reportes ecológicos. ¡Sé el primero en registrar una acción en el campus!"
          actionLabel="Crear reporte"
          onAction={() => setShowModal(true)}
        />
      ) : (
        <div className="space-y-4">
          {reports.map((report, index) => {
            const meta = CATEGORY_META[report.category] || CATEGORY_META.otro;
            return (
              <motion.div key={report.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 + index * 0.08 }}>
                <GlassCard className="p-5 space-y-4">
                  {/* Author */}
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#8fcc9e] to-[#2d7a4f] flex items-center justify-center text-xl shadow-md flex-shrink-0">
                      {report.avatar}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-[#0f2e1f] dark:text-[#d8f3dc] text-sm truncate">{report.author}</p>
                      <p className="text-xs text-[#5a7a68] dark:text-[#8fcc9e] truncate">{report.role}</p>
                    </div>
                    <div className={`flex items-center gap-1 bg-gradient-to-r ${meta.color} text-white text-[10px] font-semibold px-2.5 py-1 rounded-full shadow-sm flex-shrink-0`}>
                      <span>{meta.emoji}</span><span>{meta.label}</span>
                    </div>
                  </div>

                  {/* Content */}
                  <div>
                    <p className="text-[11px] text-[#52b788] font-semibold mb-1.5">📍 {report.location} · {report.timeAgo}</p>
                    <p className="text-sm text-[#0f2e1f] dark:text-[#d8f3dc] leading-relaxed">{report.text}</p>
                  </div>

                  {/* ── Reactions row ── */}
                  <div className="flex items-center gap-2 pt-1 border-t border-[#d8f3dc]/40 dark:border-[#163f28]/40">
                    {REACTION_META.map(({ key, emoji }) => {
                      const active = report.myReactions[key];
                      const count = report.reactions[key];
                      return (
                        <motion.button
                          key={key}
                          whileTap={{ scale: 0.85 }}
                          onClick={() => handleReact(report.id, key)}
                          className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold transition-all ${
                            active
                              ? "bg-gradient-to-r from-[#2d7a4f]/20 to-[#52b788]/20 border border-[#52b788]/40 text-[#2d7a4f] dark:text-[#52b788]"
                              : "bg-white/40 dark:bg-white/10 text-[#5a7a68] dark:text-[#8fcc9e] hover:bg-white/60 dark:hover:bg-white/15"
                          }`}
                        >
                          <motion.span
                            animate={active ? { scale: [1, 1.4, 1] } : {}}
                            transition={{ duration: 0.3 }}
                          >
                            {emoji}
                          </motion.span>
                          {count > 0 && <span>{count}</span>}
                        </motion.button>
                      );
                    })}
                  </div>

                  {/* Validate row */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-xs text-[#5a7a68] dark:text-[#8fcc9e]">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#52b788]" />
                      <span>{report.validations} validaciones</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-bold text-[#ffd700] bg-[#ffd700]/10 px-2 py-0.5 rounded-full">+{report.xpReward} XP</span>
                      <ActionBtn
                        variant={report.validated ? "outline" : "primary"}
                        disabled={report.validated}
                        onClick={() => handleValidate(report.id)}
                        className="text-xs px-4 py-2"
                      >
                        {report.validated ? <><CheckCircle2 className="h-3.5 w-3.5" /> Validado</> : "Validar"}
                      </ActionBtn>
                    </div>
                  </div>
                </GlassCard>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* New Report Modal */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/60 backdrop-blur-md" onClick={() => setShowModal(false)} />

            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-sm bg-white dark:bg-[#0f2e1f] rounded-3xl p-6 shadow-2xl border border-[#52b788]/30">
              <button onClick={() => setShowModal(false)} className="absolute top-4 right-4 p-1 rounded-full text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>

              <h3 className="text-xl font-bold text-[#0f2e1f] dark:text-[#d8f3dc] mb-4 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#52b788]" />
                Publicar Reporte Ecológico
              </h3>

              <form onSubmit={handleCreateReport} className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-[#5a7a68] dark:text-[#8fcc9e] block mb-1">Categoría</label>
                  <div className="grid grid-cols-2 gap-2">
                    {(Object.keys(CATEGORY_META) as (keyof typeof CATEGORY_META)[]).map((cat) => (
                      <button
                        type="button"
                        key={cat}
                        onClick={() => setNewCategory(cat)}
                        className={`py-2 px-3 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 transition-all ${
                          newCategory === cat
                            ? "bg-[#52b788]/20 border-[#52b788] text-[#2d7a4f] dark:text-[#52b788]"
                            : "border-gray-200 dark:border-white/10 text-gray-600 dark:text-gray-300"
                        }`}
                      >
                        <span>{CATEGORY_META[cat].emoji}</span>
                        <span>{CATEGORY_META[cat].label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-[#5a7a68] dark:text-[#8fcc9e] block mb-1">Ubicación en URBE</label>
                  <input
                    type="text"
                    placeholder="Ej: Bloque F, Cafetería Central..."
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    className="w-full p-3 rounded-xl border border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/5 text-sm text-[#0f2e1f] dark:text-[#d8f3dc] focus:outline-none focus:border-[#52b788]"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-[#5a7a68] dark:text-[#8fcc9e] block mb-1">Descripción de la acción</label>
                  <textarea
                    rows={3}
                    placeholder="Describe la acción ecológica o reporte..."
                    value={newText}
                    onChange={(e) => setNewText(e.target.value)}
                    className="w-full p-3 rounded-xl border border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/5 text-sm text-[#0f2e1f] dark:text-[#d8f3dc] focus:outline-none focus:border-[#52b788]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-[#2d7a4f] to-[#52b788] text-white font-bold py-3.5 px-4 rounded-xl shadow-lg flex items-center justify-center gap-2 text-sm"
                >
                  <Send className="w-4 h-4" />
                  <span>Publicar en la Comunidad (+20 XP)</span>
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
