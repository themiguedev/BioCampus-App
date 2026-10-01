import { useState, useEffect } from "react";
import { GlassCard } from "../components/GlassCard";
import { ActionBtn } from "../components/ActionBtn";
import { EmptyState } from "../components/EmptyState";
import { motion, AnimatePresence } from "motion/react";
import { CheckCircle2, Plus, X, Send, Sparkles, Filter, Trash2, MapPin } from "lucide-react";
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
  isUserCreated?: boolean;
}

const AVATAR_EMOJIS: Record<string, string> = {
  dragon: "🐉",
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
};

const CATEGORY_META = {
  reciclar: { emoji: "♻️", color: "from-[#52b788] to-[#2d7a4f]",  label: "Reciclaje" },
  regar:    { emoji: "💧", color: "from-[#60b4d0] to-[#2d7a8a]",  label: "Riego y Agua" },
  limpiar:  { emoji: "🧹", color: "from-[#8fcc9e] to-[#52b788]",  label: "Limpieza"  },
  otro:     { emoji: "🌿", color: "from-[#b7e4c7] to-[#8fcc9e]",  label: "Acción Verde" },
};

const REACTION_META = [
  { key: "leaf"  as const, emoji: "🌿", label: "Eco"   },
  { key: "heart" as const, emoji: "💚", label: "Me gusta" },
  { key: "clap"  as const, emoji: "👏", label: "Aplaudir" },
];

const QUICK_LOCATIONS = [
  "Plaza de los Estudiantes",
  "Bloque G · Laboratorios",
  "Bloque F · Aulas",
  "Biblioteca Dr. Nectario Andrade",
  "Cafetería Central URBE",
  "Jardín Central",
  "Canchas Techadas",
  "Bloque A · Rectorado",
  "Estacionamiento Norte (Av. Guajira)",
];

const INITIAL_REPORTS: Report[] = [
  {
    id: "rep-1",
    author: "Miguelangel Contreras",
    avatar: "🌱", // Se reemplazará dinámicamente con la foto real si está disponible
    role: "Líder Eco · Ing. en Computación (URBE)",
    location: "Plaza de los Estudiantes · Bloque G",
    text: "Acabamos de depositar 2.4 kg de botellas plásticas PET y tapas en el módulo de reciclaje de la Plaza de los Estudiantes tras la jornada de clases. ¡Poco a poco el campus se mantiene más limpio! 🥤♻️",
    timeAgo: "hace 18 min",
    category: "reciclar",
    xpReward: 35,
    validations: 14,
    validated: false,
    reactions: { leaf: 19, heart: 12, clap: 8 },
    myReactions: { leaf: false, heart: false, clap: false },
  },
  {
    id: "rep-2",
    author: "Prof. Jesús Barboza",
    avatar: "🐉",
    role: "Docente · Facultad de Ingeniería URBE",
    location: "Bloque F · Aulas Piso 2",
    text: "Inspección al cierre de turno: se verificó el apagado de proyectores multimedia y los 3 aires acondicionados en las aulas 201 y 204 que quedaron desocupadas. Ahorro de energía en horas pico. 🔌💡",
    timeAgo: "hace 45 min",
    category: "otro",
    xpReward: 30,
    validations: 21,
    validated: false,
    reactions: { leaf: 26, heart: 18, clap: 15 },
    myReactions: { leaf: false, heart: false, clap: false },
  },
  {
    id: "rep-3",
    author: "Diego González",
    avatar: "🌱",
    role: "Estudiante · Ing. Industrial (URBE)",
    location: "Biblioteca Dr. Nectario Andrade Labarca",
    text: "Traje 3.1 kg de guías de estudio, copias y borradores de proyectos del trimestre pasado al contenedor azul de reciclaje en la entrada de la Biblioteca. Recuerden no mezclar con vasos plásticos. 📄📚",
    timeAgo: "hace 1 h",
    category: "reciclar",
    xpReward: 25,
    validations: 16,
    validated: false,
    reactions: { leaf: 15, heart: 11, clap: 7 },
    myReactions: { leaf: false, heart: false, clap: false },
  },
  {
    id: "rep-4",
    author: "Coord. Servicios Generales URBE",
    avatar: "🏢",
    role: "Personal · Mantenimiento y Ornato",
    location: "Jardín Central · Áreas Verdes Bloque A y B",
    text: "Ciclo de riego por goteo matutino completado en las jardineras y palmeras del Jardín Central. Se aprovechó el agua almacenada del sistema de condensado de aires para proteger la vegetación ante el calor marabino. 💧🌴",
    timeAgo: "hace 2 h",
    category: "regar",
    xpReward: 40,
    validations: 32,
    validated: true,
    reactions: { leaf: 41, heart: 28, clap: 23 },
    myReactions: { leaf: false, heart: false, clap: false },
  },
  {
    id: "rep-5",
    author: "Gabriela Rincón - Brigada Verde",
    avatar: "🎨",
    role: "Estudiante · Diseño Gráfico (URBE)",
    location: "Cafetería Central y Canchas Techadas",
    text: "Jornada relámpago con compañeros de diseño: retiramos vasos descartables y servilletas de las mesas exteriores de la cafetería central. Separamos 1.6 kg de latas de aluminio para reciclaje. ¡Mantengamos limpio el cafetín! 🧹🥫",
    timeAgo: "hace 3 h",
    category: "limpiar",
    xpReward: 35,
    validations: 27,
    validated: false,
    reactions: { leaf: 33, heart: 20, clap: 16 },
    myReactions: { leaf: false, heart: false, clap: false },
  },
  {
    id: "rep-6",
    author: "Maikel Pirela",
    avatar: "💻",
    role: "Estudiante · Ing. de Sistemas (URBE)",
    location: "Laboratorios de Computación · Bloque G",
    text: "Campaña de reciclaje de cables USB en desuso, placas viejas y componentes defectuosos en el laboratorio de telemática. Se recolectaron 2.2 kg de chatarra electrónica para disposición adecuada y segura. 💻🔌",
    timeAgo: "hace 4 h",
    category: "reciclar",
    xpReward: 35,
    validations: 18,
    validated: false,
    reactions: { leaf: 22, heart: 14, clap: 10 },
    myReactions: { leaf: false, heart: false, clap: false },
  },
  {
    id: "rep-7",
    author: "Valeria Morales",
    avatar: "📐",
    role: "Estudiante · Arquitectura (URBE)",
    location: "Plaza de los Estudiantes · Árbol de la Amistad",
    text: "Siembra y abono orgánico en 6 nuevas jardineras con plantas de sombra alrededor del cafetín. Cada metro cuadrado verde reduce la sensación térmica en los pasillos de URBE. 🌿🌻",
    timeAgo: "hace 5 h",
    category: "regar",
    xpReward: 30,
    validations: 24,
    validated: false,
    reactions: { leaf: 35, heart: 29, clap: 18 },
    myReactions: { leaf: false, heart: false, clap: false },
  },
  {
    id: "rep-8",
    author: "Alejandro Villalobos",
    avatar: "🎙️",
    role: "Estudiante · Comunicación Social (URBE)",
    location: "Estacionamiento Norte · Entrada Av. Guajira",
    text: "Nos organizamos 4 compañeros para compartir vehículo (carpooling) desde San Francisco hacia el campus URBE hoy. Menos emisiones de CO₂ y menos tráfico mañanero 🚗💨🌿.",
    timeAgo: "hace 6 h",
    category: "otro",
    xpReward: 30,
    validations: 19,
    validated: false,
    reactions: { leaf: 27, heart: 22, clap: 14 },
    myReactions: { leaf: false, heart: false, clap: false },
  },
];

function resolveAvatarDisplay(avatar: string | null | undefined): { isImage: boolean; content: string } {
  if (!avatar) return { isImage: false, content: "🌱" };
  if (avatar.startsWith("data:image") || avatar.startsWith("http")) {
    return { isImage: true, content: avatar };
  }
  if (AVATAR_EMOJIS[avatar]) {
    return { isImage: false, content: AVATAR_EMOJIS[avatar] };
  }
  return { isImage: false, content: avatar };
}

export function CommunityFeed() {
  const [reports, setReports] = useState<Report[]>(INITIAL_REPORTS);
  const [totalXP, setTotalXP] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [activeFilter, setActiveFilter] = useState<"todos" | "reciclar" | "regar" | "limpiar" | "otro">("todos");

  // User state
  const [currentUserInfo, setCurrentUserInfo] = useState({
    id: null as string | null,
    name: "Estudiante URBE",
    avatar: "🌱",
    role: "Estudiante · BioCampus URBE",
  });

  // New report form state
  const [newLocation, setNewLocation] = useState("");
  const [newText, setNewText] = useState("");
  const [newCategory, setNewCategory] = useState<"reciclar" | "regar" | "limpiar" | "otro">("reciclar");

  // Load user profile and merge with persistent stored reports
  useEffect(() => {
    async function loadData() {
      let uid: string | null = null;
      let name = "Estudiante URBE";
      let avatar = "🌱";
      let role = "Estudiante · BioCampus URBE";
      let miguelAvatar: string | null = null;

      if (import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_URL !== "YOUR_SUPABASE_URL") {
        try {
          const { data: { user } } = await supabase.auth.getUser();
          if (user) {
            uid = user.id;
            const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single();
            if (profile) {
              name = profile.full_name || (profile.email ? profile.email.split("@")[0] : "Estudiante URBE");
              avatar = profile.avatar_url || "🌱";
              role = `Nivel ${profile.level || 1} · BioCampus URBE`;
            }
          }

          // Cargar avatar real de Miguelangel si existe en la base de datos
          const { data: migProfile } = await supabase
            .from("profiles")
            .select("avatar_url")
            .ilike("full_name", "%miguelangel%")
            .limit(1)
            .maybeSingle();

          if (migProfile?.avatar_url) {
            miguelAvatar = migProfile.avatar_url;
          }
        } catch (err) {
          console.error("Error al cargar perfil en comunidad:", err);
        }
      }

      setCurrentUserInfo({ id: uid, name, avatar, role });

      // Leer reportes persistentes del usuario en localStorage
      try {
        const savedReportsRaw = localStorage.getItem("biocampus_user_community_reports");
        const userReports: Report[] = savedReportsRaw ? JSON.parse(savedReportsRaw) : [];

        const savedValidationsRaw = localStorage.getItem("biocampus_community_validations");
        const validatedIds: string[] = savedValidationsRaw ? JSON.parse(savedValidationsRaw) : [];

        const savedReactionsRaw = localStorage.getItem("biocampus_community_reactions");
        const reactionsMap: Record<string, { leaf?: boolean; heart?: boolean; clap?: boolean }> = savedReactionsRaw
          ? JSON.parse(savedReactionsRaw)
          : {};

        // Actualizar foto real en los reportes iniciales si aplica
        const baseReports = INITIAL_REPORTS.map((r) => {
          if (r.author.includes("Miguelangel") && miguelAvatar) {
            return { ...r, avatar: miguelAvatar };
          }
          return r;
        });

        const all = [...userReports, ...baseReports];
        const merged = all.map((rep) => {
          const isValidated = validatedIds.includes(rep.id) || rep.validated;
          const myReactions = reactionsMap[rep.id] || rep.myReactions;
          return {
            ...rep,
            validated: isValidated,
            myReactions,
          };
        });

        setReports(merged);
      } catch (e) {
        console.error("Error al procesar caché de reportes comunitarios:", e);
      }
    }

    loadData();
  }, []);

  const handleValidate = async (id: string) => {
    const targetReport = reports.find((r) => r.id === id);
    if (!targetReport || targetReport.validated) return;

    triggerBadgeConfetti();
    triggerHapticSuccess();
    playEcoActionSound();

    const xpEarned = targetReport.xpReward;
    setTotalXP((xp) => xp + xpEarned);

    const updatedReports = reports.map((r) => {
      if (r.id === id) {
        return { ...r, validated: true, validations: r.validations + 1 };
      }
      return r;
    });

    setReports(updatedReports);

    // Guardar validación persistente
    try {
      const savedRaw = localStorage.getItem("biocampus_community_validations");
      const list: string[] = savedRaw ? JSON.parse(savedRaw) : [];
      if (!list.includes(id)) {
        list.push(id);
        localStorage.setItem("biocampus_community_validations", JSON.stringify(list));
      }
    } catch (e) {}

    // Sincronizar XP con Supabase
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
    const updated = reports.map((r) => {
      if (r.id !== reportId) return r;
      const already = r.myReactions[key];
      const newMyReactions = { ...r.myReactions, [key]: !already };
      return {
        ...r,
        reactions: { ...r.reactions, [key]: r.reactions[key] + (already ? -1 : 1) },
        myReactions: newMyReactions,
      };
    });

    setReports(updated);

    // Persistir reacciones del usuario
    try {
      const savedRaw = localStorage.getItem("biocampus_community_reactions");
      const map: Record<string, any> = savedRaw ? JSON.parse(savedRaw) : {};
      const target = updated.find((r) => r.id === reportId);
      if (target) {
        map[reportId] = target.myReactions;
        localStorage.setItem("biocampus_community_reactions", JSON.stringify(map));
      }
    } catch (e) {}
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
      id: `user-${Date.now()}`,
      author: currentUserInfo.name || "Estudiante URBE",
      avatar: currentUserInfo.avatar || "🌱",
      role: currentUserInfo.role || "Estudiante · BioCampus URBE",
      location: newLocation.trim(),
      text: newText.trim(),
      timeAgo: "hace un momento",
      category: newCategory,
      xpReward: 20,
      validations: 1,
      validated: true,
      reactions: { leaf: 1, heart: 1, clap: 0 },
      myReactions: { leaf: true, heart: true, clap: false },
      isUserCreated: true,
    };

    const newReportList = [createdReport, ...reports];
    setReports(newReportList);
    setTotalXP((xp) => xp + 20);

    // Guardar en localStorage para que persista
    try {
      const savedRaw = localStorage.getItem("biocampus_user_community_reports");
      const currentSaved: Report[] = savedRaw ? JSON.parse(savedRaw) : [];
      localStorage.setItem("biocampus_user_community_reports", JSON.stringify([createdReport, ...currentSaved]));
    } catch (e) {}

    // Sincronizar XP con Supabase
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
      description: "Tu acción ecológica ha sido publicada en el feed del campus URBE.",
    });

    setNewLocation("");
    setNewText("");
    setShowModal(false);
  };

  const handleDeleteUserReport = (id: string) => {
    const updated = reports.filter((r) => r.id !== id);
    setReports(updated);

    try {
      const savedRaw = localStorage.getItem("biocampus_user_community_reports");
      if (savedRaw) {
        const list: Report[] = JSON.parse(savedRaw);
        const filtered = list.filter((r) => r.id !== id);
        localStorage.setItem("biocampus_user_community_reports", JSON.stringify(filtered));
      }
    } catch (e) {}

    toast.info("Reporte eliminado del feed");
  };

  const filteredReports = activeFilter === "todos"
    ? reports
    : reports.filter((r) => r.category === activeFilter);

  const userAvatarResolved = resolveAvatarDisplay(currentUserInfo.avatar);

  return (
    <div className="space-y-5 pb-8">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">Comunidad URBE 🌍</h1>
            <p className="text-[#5a7a68] dark:text-[#8fcc9e] mt-1 text-sm">
              Valida acciones ecológicas del campus y gana XP
            </p>
          </div>
          {totalXP > 0 && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="flex items-center gap-1 bg-gradient-to-r from-[#ffd700] to-[#f4a800] text-[#0f2e1f] px-3.5 py-1.5 rounded-full text-sm font-bold shadow-lg"
            >
              🔥 +{totalXP} XP
            </motion.div>
          )}
        </div>
      </motion.div>

      {/* New report prompt card with real user avatar */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <GlassCard className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#52b788] to-[#2d7a4f] flex items-center justify-center text-white text-xl flex-shrink-0 overflow-hidden shadow-md">
              {userAvatarResolved.isImage ? (
                <img src={userAvatarResolved.content} alt="avatar" className="w-full h-full object-cover" />
              ) : (
                userAvatarResolved.content
              )}
            </div>
            <div
              onClick={() => setShowModal(true)}
              className="flex-1 h-11 rounded-xl bg-white/50 dark:bg-white/10 px-4 flex items-center text-sm text-[#5a7a68] dark:text-[#8fcc9e] cursor-pointer hover:bg-white/70 dark:hover:bg-white/15 transition-all truncate"
            >
              ¿Qué acción ecológica hiciste hoy en URBE?
            </div>
            <button
              onClick={() => setShowModal(true)}
              className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#2d7a4f] to-[#52b788] flex items-center justify-center shadow-lg text-white flex-shrink-0 active:scale-95 transition-transform"
              title="Publicar reporte"
            >
              <Plus className="h-5 w-5" />
            </button>
          </div>
        </GlassCard>
      </motion.div>

      {/* Category filter pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
        <button
          onClick={() => setActiveFilter("todos")}
          className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1 ${
            activeFilter === "todos"
              ? "bg-[#2d7a4f] text-white shadow-md"
              : "bg-white/60 dark:bg-white/10 text-[#5a7a68] dark:text-[#8fcc9e] hover:bg-white/80"
          }`}
        >
          <span>Todos</span>
          <span className="text-[10px] opacity-80">({reports.length})</span>
        </button>

        {(Object.keys(CATEGORY_META) as (keyof typeof CATEGORY_META)[]).map((cat) => {
          const meta = CATEGORY_META[cat];
          const count = reports.filter((r) => r.category === cat).length;
          const isActive = activeFilter === cat;
          return (
            <button
              key={cat}
              onClick={() => setActiveFilter(cat)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 ${
                isActive
                  ? "bg-[#2d7a4f] text-white shadow-md"
                  : "bg-white/60 dark:bg-white/10 text-[#5a7a68] dark:text-[#8fcc9e] hover:bg-white/80"
              }`}
            >
              <span>{meta.emoji}</span>
              <span>{meta.label}</span>
              {count > 0 && <span className="text-[10px] opacity-75">({count})</span>}
            </button>
          );
        })}
      </div>

      {/* Feed list */}
      {filteredReports.length === 0 ? (
        <EmptyState
          emoji="🌱"
          title="No hay reportes en esta categoría"
          body="Sé el primero en compartir una acción ecológica de esta categoría en URBE."
          actionLabel="Publicar acción"
          onAction={() => {
            setNewCategory(activeFilter === "todos" ? "reciclar" : activeFilter);
            setShowModal(true);
          }}
        />
      ) : (
        <div className="space-y-4">
          {filteredReports.map((report, index) => {
            const meta = CATEGORY_META[report.category] || CATEGORY_META.otro;
            const authorAvatar = resolveAvatarDisplay(report.avatar);

            return (
              <motion.div
                key={report.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 + index * 0.04 }}
              >
                <GlassCard className="p-5 space-y-4 relative overflow-hidden">
                  {/* Author Header */}
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#8fcc9e] to-[#2d7a4f] p-0.5 flex items-center justify-center text-xl shadow-md flex-shrink-0 overflow-hidden">
                      {authorAvatar.isImage ? (
                        <img src={authorAvatar.content} alt={report.author} className="w-full h-full object-cover rounded-[10px]" />
                      ) : (
                        <span>{authorAvatar.content}</span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="font-bold text-[#0f2e1f] dark:text-[#d8f3dc] text-sm truncate">{report.author}</p>
                        {report.isUserCreated && (
                          <span className="text-[9px] uppercase px-1.5 py-0.5 rounded-full bg-[#52b788]/20 text-[#2d7a4f] dark:text-[#52b788] font-bold">
                            Tú
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#5a7a68] dark:text-[#8fcc9e] truncate">{report.role}</p>
                    </div>

                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      <div className={`flex items-center gap-1 bg-gradient-to-r ${meta.color} text-white text-[10px] font-semibold px-2.5 py-1 rounded-full shadow-sm`}>
                        <span>{meta.emoji}</span>
                        <span>{meta.label}</span>
                      </div>
                      {report.isUserCreated && (
                        <button
                          onClick={() => handleDeleteUserReport(report.id)}
                          className="p-1 rounded-lg text-gray-400 hover:text-red-500 transition-colors"
                          title="Eliminar mi reporte"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Content & Location */}
                  <div>
                    <div className="flex items-center gap-1 text-[11px] text-[#52b788] font-semibold mb-1.5">
                      <MapPin className="w-3 h-3 text-[#52b788]" />
                      <span>{report.location}</span>
                      <span>·</span>
                      <span className="text-[#5a7a68] dark:text-[#8fcc9e]">{report.timeAgo}</span>
                    </div>
                    <p className="text-sm text-[#0f2e1f] dark:text-[#d8f3dc] leading-relaxed">
                      {report.text}
                    </p>
                  </div>

                  {/* Reactions row */}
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
                          <motion.span animate={active ? { scale: [1, 1.35, 1] } : {}} transition={{ duration: 0.3 }}>
                            {emoji}
                          </motion.span>
                          {count > 0 && <span>{count}</span>}
                        </motion.button>
                      );
                    })}
                  </div>

                  {/* Validations & CTA */}
                  <div className="flex items-center justify-between pt-1">
                    <div className="flex items-center gap-1.5 text-xs text-[#5a7a68] dark:text-[#8fcc9e]">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#52b788]" />
                      <span>{report.validations} validaciones</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-bold text-[#ffd700] bg-[#ffd700]/10 px-2 py-0.5 rounded-full">
                        +{report.xpReward} XP
                      </span>
                      <ActionBtn
                        variant={report.validated ? "outline" : "primary"}
                        disabled={report.validated}
                        onClick={() => handleValidate(report.id)}
                        className="text-xs px-4 py-2"
                      >
                        {report.validated ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5" /> Validado
                          </>
                        ) : (
                          "Validar"
                        )}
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
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-md"
              onClick={() => setShowModal(false)}
            />

            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-sm bg-white dark:bg-[#0f2e1f] rounded-3xl p-6 shadow-2xl border border-[#52b788]/30 max-h-[90vh] overflow-y-auto"
            >
              <button
                onClick={() => setShowModal(false)}
                className="absolute top-4 right-4 p-1.5 rounded-full text-gray-400 hover:text-gray-600 dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>

              <h3 className="text-xl font-bold text-[#0f2e1f] dark:text-[#d8f3dc] mb-4 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#52b788]" />
                Publicar Acción en URBE
              </h3>

              <form onSubmit={handleCreateReport} className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-[#5a7a68] dark:text-[#8fcc9e] block mb-1.5">
                    Categoría de la acción
                  </label>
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
                  <label className="text-xs font-bold text-[#5a7a68] dark:text-[#8fcc9e] block mb-1">
                    Ubicación en URBE
                  </label>
                  <div className="flex flex-wrap gap-1 mb-2 max-h-24 overflow-y-auto p-1">
                    {QUICK_LOCATIONS.map((loc) => (
                      <button
                        type="button"
                        key={loc}
                        onClick={() => setNewLocation(loc)}
                        className={`text-[10px] px-2 py-0.5 rounded-lg border transition-all ${
                          newLocation === loc
                            ? "bg-[#52b788]/25 border-[#52b788] text-[#2d7a4f] dark:text-[#52b788] font-bold"
                            : "border-gray-200 dark:border-white/10 text-gray-500 hover:bg-gray-50 dark:hover:bg-white/5"
                        }`}
                      >
                        {loc}
                      </button>
                    ))}
                  </div>
                  <input
                    type="text"
                    placeholder="Ej: Plaza de los Estudiantes, Bloque G..."
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    className="w-full p-3 rounded-xl border border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/5 text-sm text-[#0f2e1f] dark:text-[#d8f3dc] focus:outline-none focus:border-[#52b788]"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-[#5a7a68] dark:text-[#8fcc9e] block mb-1">
                    Descripción de la acción ecológica
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Ej: Depositamos 2 kg de botellas plásticas en el módulo de reciclaje..."
                    value={newText}
                    onChange={(e) => setNewText(e.target.value)}
                    className="w-full p-3 rounded-xl border border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/5 text-sm text-[#0f2e1f] dark:text-[#d8f3dc] focus:outline-none focus:border-[#52b788]"
                  />
                </div>

                <div className="bg-[#52b788]/10 rounded-xl p-2.5 text-xs text-[#2d7a4f] dark:text-[#8fcc9e] flex items-center gap-2">
                  <span className="text-base">👤</span>
                  <div className="truncate">
                    Publicando como: <span className="font-bold">{currentUserInfo.name}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-[#2d7a4f] to-[#52b788] text-white font-bold py-3.5 px-4 rounded-xl shadow-lg flex items-center justify-center gap-2 text-sm active:scale-[0.98] transition-transform"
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
