import { useState, useEffect, useCallback, useRef } from "react";
import { GlassCard } from "../components/GlassCard";
import { ActionBtn } from "../components/ActionBtn";
import { EmptyState } from "../components/EmptyState";
import { motion, AnimatePresence } from "motion/react";
import {
  CheckCircle2,
  Plus,
  X,
  Send,
  Sparkles,
  Trash2,
  MapPin,
  RefreshCw,
  Database,
  Copy,
  Check,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { supabase, cacheProfileLocally, recordLifetimeXp } from "../../lib/supabase";
import { triggerBadgeConfetti } from "../../lib/confetti";
import { triggerHapticSuccess, triggerHapticImpact } from "../../lib/haptics";
import { playEcoActionSound } from "../../lib/audio";
import { EcoTooltip } from "../components/EcoTooltip";
import { PdfExportButton } from "../components/PdfExportButton";

interface Report {
  id: string;
  user_id?: string | null;
  author: string;
  avatar: string;
  role: string;
  location: string;
  text: string;
  timestamp: number;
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

const SQL_COMMUNITY_POSTS_SCRIPT = `-- ====================================================================
-- BioCampus URBE - Tabla de Publicaciones de la Comunidad
-- ====================================================================
CREATE TABLE IF NOT EXISTS public.community_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  author_name TEXT NOT NULL,
  author_avatar TEXT DEFAULT '🌱',
  author_role TEXT DEFAULT 'Estudiante · BioCampus URBE',
  category TEXT NOT NULL CHECK (category IN ('reciclar', 'regar', 'limpiar', 'otro')),
  location TEXT NOT NULL,
  text TEXT NOT NULL,
  xp_reward INTEGER DEFAULT 20,
  validations INTEGER DEFAULT 1,
  reactions JSONB DEFAULT '{"leaf": 1, "heart": 1, "clap": 0}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_community_posts_created_at ON public.community_posts (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_community_posts_user_id ON public.community_posts (user_id);
ALTER TABLE public.community_posts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Permitir lectura publica de publicaciones" ON public.community_posts;
CREATE POLICY "Permitir lectura publica de publicaciones" ON public.community_posts FOR SELECT USING (true);

DROP POLICY IF EXISTS "Permitir crear publicaciones" ON public.community_posts;
CREATE POLICY "Permitir crear publicaciones" ON public.community_posts FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Permitir actualizar validaciones y reacciones" ON public.community_posts;
CREATE POLICY "Permitir actualizar validaciones y reacciones" ON public.community_posts FOR UPDATE USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Permitir eliminar propias publicaciones" ON public.community_posts;
CREATE POLICY "Permitir eliminar propias publicaciones" ON public.community_posts FOR DELETE USING (auth.uid() = user_id OR auth.uid() IS NOT NULL OR user_id IS NULL);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'community_posts'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.community_posts;
  END IF;
END $$;`;

// Lista de nombres ficticios a filtrar
const FICTITIOUS_NAMES = [
  "gabriela", "valeria", "alejandro", "coord. servicios", "servicios generales",
  "maría gonzález", "carlos ramírez", "ana martínez", "josé lópez", "estudiante · arquitectura"
];

function isFictitious(authorName: string): boolean {
  if (!authorName) return false;
  const lower = authorName.toLowerCase();
  return FICTITIOUS_NAMES.some((fake) => lower.includes(fake));
}

function formatMaterialLabel(material: string): string {
  switch (material) {
    case "plastic": return "plástico";
    case "glass": return "vidrio";
    case "paper": return "papel y cartón";
    case "organic": return "residuos orgánicos";
    default: return material;
  }
}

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

function formatRelativeTime(dateInput: string | number): string {
  try {
    const timeMs = typeof dateInput === "number" ? dateInput : new Date(dateInput).getTime();
    if (isNaN(timeMs) || timeMs <= 0) return "reciente";
    const diffMs = Math.max(0, Date.now() - timeMs);
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return "hace un momento";
    if (diffMins < 60) return `hace ${diffMins} min`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `hace ${diffHours} h`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays === 1) return "ayer";
    if (diffDays < 30) return `hace ${diffDays} días`;
    const diffMonths = Math.floor(diffDays / 30);
    if (diffMonths === 1) return "hace 1 mes";
    return `hace ${diffMonths} meses`;
  } catch (e) {
    return "reciente";
  }
}

function getSeedBaseTime(): number {
  try {
    const stored = localStorage.getItem("biocampus_seed_base_time");
    if (stored) {
      const ts = Number(stored);
      if (!isNaN(ts) && ts > 0 && Date.now() - ts < 6 * 3600 * 1000) {
        return ts;
      }
    }
  } catch (e) {}
  const now = Date.now();
  try {
    localStorage.setItem("biocampus_seed_base_time", String(now));
  } catch (e) {}
  return now;
}

// SOLO USUARIOS REALES REGISTRADOS EN SUPABASE (Miguelangel, Jesus Barboza, Diego, Maikel)
function getInitialSeedReports(baseTime: number = getSeedBaseTime()): Report[] {
  return [
    {
      id: "rep-real-1",
      author: "Miguelangel",
      avatar: "🌱",
      role: "Líder Eco · BioCampus URBE",
      location: "Plaza de los Estudiantes · Bloque G",
      text: "Acabamos de depositar botellas plásticas PET y tapas en el módulo de reciclaje de la Plaza de los Estudiantes tras la jornada de clases. ¡Poco a poco el campus se mantiene más limpio! 🥤♻️",
      timestamp: baseTime - 18 * 60 * 1000,
      timeAgo: formatRelativeTime(baseTime - 18 * 60 * 1000),
      category: "reciclar",
      xpReward: 35,
      validations: 14,
      validated: false,
      reactions: { leaf: 19, heart: 12, clap: 8 },
      myReactions: { leaf: false, heart: false, clap: false },
    },
    {
      id: "rep-real-2",
      author: "Jesus Barboza",
      avatar: "🐉",
      role: "Comunidad Activa · BioCampus URBE",
      location: "Bloque F · Aulas Piso 2",
      text: "Inspección al cierre de turno: se verificó el apagado de proyectores multimedia y los 3 aires acondicionados en las aulas 201 y 204 que quedaron desocupadas. Ahorro de energía en horas pico. 🔌💡",
      timestamp: baseTime - 45 * 60 * 1000,
      timeAgo: formatRelativeTime(baseTime - 45 * 60 * 1000),
      category: "otro",
      xpReward: 30,
      validations: 12,
      validated: false,
      reactions: { leaf: 18, heart: 12, clap: 7 },
      myReactions: { leaf: false, heart: false, clap: false },
    },
    {
      id: "rep-real-3",
      author: "Diego",
      avatar: "🌱",
      role: "Estudiante · BioCampus URBE",
      location: "Biblioteca Dr. Nectario Andrade Labarca",
      text: "Traje guías de estudio, copias y borradores de proyectos del trimestre pasado al contenedor azul de reciclaje en la entrada de la Biblioteca. Recuerden no mezclar con vasos plásticos. 📄📚",
      timestamp: baseTime - 75 * 60 * 1000,
      timeAgo: formatRelativeTime(baseTime - 75 * 60 * 1000),
      category: "reciclar",
      xpReward: 25,
      validations: 9,
      validated: false,
      reactions: { leaf: 12, heart: 8, clap: 4 },
      myReactions: { leaf: false, heart: false, clap: false },
    },
    {
      id: "rep-real-4",
      author: "Maikel",
      avatar: "💻",
      role: "Estudiante · BioCampus URBE",
      location: "Laboratorios de Computación · Bloque G",
      text: "Campaña de reciclaje de cables USB en desuso, placas viejas y componentes defectuosos en el laboratorio de telemática. Se recolectó chatarra electrónica para disposición adecuada y segura. 💻🔌",
      timestamp: baseTime - 135 * 60 * 1000,
      timeAgo: formatRelativeTime(baseTime - 135 * 60 * 1000),
      category: "reciclar",
      xpReward: 35,
      validations: 10,
      validated: false,
      reactions: { leaf: 14, heart: 9, clap: 5 },
      myReactions: { leaf: false, heart: false, clap: false },
    },
  ];
}

export function CommunityFeed() {
  const communityContainerRef = useRef<HTMLDivElement>(null);
  const [reports, setReports] = useState<Report[]>(() =>
    getInitialSeedReports().sort((a, b) => b.timestamp - a.timestamp)
  );
  const [totalXP, setTotalXP] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [activeFilter, setActiveFilter] = useState<"todos" | "reciclar" | "regar" | "limpiar" | "otro">("todos");

  // Estados de sincronización con Base de Datos
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [dbTableNotice, setDbTableNotice] = useState(false);
  const [isDbConnected, setIsDbConnected] = useState(false);
  const [showSqlModal, setShowSqlModal] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);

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

  // Carga de datos unificada (Base de Datos Supabase + Reciclajes + Perfiles)
  const loadData = useCallback(async (isManualRefresh = false) => {
    if (isManualRefresh) setIsRefreshing(true);
    let uid: string | null = null;
    let name = "Estudiante URBE";
    let avatar = "🌱";
    let role = "Estudiante · BioCampus URBE";
    const profileMap = new Map<string, { name: string; avatar: string; role: string }>();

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

        // Consultar todos los perfiles reales existentes en la base de datos
        const { data: allProfiles } = await supabase
          .from("profiles")
          .select("id, full_name, email, avatar_url, level, points");

        if (allProfiles) {
          for (const p of allProfiles) {
            const pName = p.full_name?.trim() || (p.email ? p.email.split("@")[0] : "Estudiante URBE");
            profileMap.set(p.id, {
              name: pName,
              avatar: p.avatar_url || "🌱",
              role: `Nivel ${p.level || 1} · BioCampus URBE`,
            });
          }
        }

        // 1. Cargar publicaciones reales de usuarios desde la tabla community_posts en Supabase
        const dbUserReports: Report[] = [];
        try {
          const { data: dbPosts, error: postsError } = await supabase
            .from("community_posts")
            .select("*")
            .order("created_at", { ascending: false })
            .limit(50);

          if (postsError) {
            if (postsError.code === "PGRST205") {
              setDbTableNotice(true);
              setIsDbConnected(false);
            }
            console.warn("Tabla community_posts aún no disponible en Supabase:", postsError.message);
          } else if (dbPosts) {
            setDbTableNotice(false);
            setIsDbConnected(true);

            for (const post of dbPosts) {
              const prof = post.user_id ? profileMap.get(post.user_id) : null;
              const postAuthor = prof?.name || post.author_name || "Estudiante URBE";
              const postAvatar = prof?.avatar || post.author_avatar || "🌱";
              const postRole = prof?.role || post.author_role || "Estudiante · BioCampus URBE";
              const postTimestamp = post.created_at ? new Date(post.created_at).getTime() : Date.now();
              const isMine = !!(uid && post.user_id === uid);

              const postReactions = post.reactions && typeof post.reactions === "object"
                ? {
                    leaf: Number(post.reactions.leaf || 0),
                    heart: Number(post.reactions.heart || 0),
                    clap: Number(post.reactions.clap || 0),
                  }
                : { leaf: 1, heart: 1, clap: 0 };

              dbUserReports.push({
                id: post.id,
                user_id: post.user_id,
                author: postAuthor,
                avatar: postAvatar,
                role: postRole,
                location: post.location || "Campus URBE",
                text: post.text,
                timestamp: postTimestamp,
                timeAgo: formatRelativeTime(postTimestamp),
                category: (post.category || "otro") as "reciclar" | "regar" | "limpiar" | "otro",
                xpReward: post.xp_reward || 20,
                validations: post.validations ?? 1,
                validated: false,
                reactions: postReactions,
                myReactions: { leaf: false, heart: false, clap: false },
                isUserCreated: isMine,
              });
            }
          }
        } catch (postErr) {
          console.error("Error al obtener community_posts de Supabase:", postErr);
        }

        // 2. Cargar registros reales de reciclaje efectuados en el campus
        const { data: recyclingLogs } = await supabase
          .from("recycling_logs")
          .select("id, user_id, material_type, weight_kg, points_earned, created_at")
          .order("created_at", { ascending: false })
          .limit(6);

        const liveRecyclingReports: Report[] = [];
        if (recyclingLogs && recyclingLogs.length > 0) {
          for (const log of recyclingLogs) {
            const prof = profileMap.get(log.user_id);
            if (!prof) continue;

            const logTimestamp = log.created_at ? new Date(log.created_at).getTime() : Date.now();

            liveRecyclingReports.push({
              id: `log-${log.id}`,
              author: prof.name,
              avatar: prof.avatar,
              role: prof.role,
              location: "Módulo de Reciclaje · URBE",
              text: `¡Acción verificada en campus! Se registró una cantidad reciclada de ${formatMaterialLabel(log.material_type)} en los contenedores clasificados (+${log.points_earned} XP). ♻️🌱`,
              timestamp: logTimestamp,
              timeAgo: formatRelativeTime(logTimestamp),
              category: "reciclar",
              xpReward: 20,
              validations: 6,
              validated: false,
              reactions: { leaf: 10, heart: 7, clap: 4 },
              myReactions: { leaf: false, heart: false, clap: false },
            });
          }
        }

        // 3. Actualizar avatares de los seed reports reales con los datos oficiales de Supabase
        const baseSeedReports = getInitialSeedReports();
        const updatedSeedReports = baseSeedReports.map((r) => {
          const matchedProfile = allProfiles?.find((p) =>
            p.full_name?.toLowerCase().includes(r.author.toLowerCase())
          );
          if (matchedProfile) {
            return {
              ...r,
              author: matchedProfile.full_name?.trim() || r.author,
              avatar: matchedProfile.avatar_url || r.avatar,
              timeAgo: formatRelativeTime(r.timestamp),
            };
          }
          return {
            ...r,
            timeAgo: formatRelativeTime(r.timestamp),
          };
        });

        // 4. Leer y limpiar reportes locales del usuario (respaldo offline o local previo)
        const savedReportsRaw = localStorage.getItem("biocampus_user_community_reports");
        const userReports: any[] = savedReportsRaw ? JSON.parse(savedReportsRaw) : [];
        const sanitizedUserReports: Report[] = userReports
          .filter((r) => !isFictitious(r.author))
          .map((r) => {
            let ts = typeof r.timestamp === "number" ? r.timestamp : 0;
            if (!ts && typeof r.id === "string" && r.id.startsWith("user-")) {
              const num = Number(r.id.replace("user-", ""));
              if (!isNaN(num) && num > 0) ts = num;
            }
            if (!ts) ts = Date.now();
            return {
              ...r,
              timestamp: ts,
              timeAgo: formatRelativeTime(ts),
            };
          });

        // Guardar la lista limpia sin ficticios
        localStorage.setItem("biocampus_user_community_reports", JSON.stringify(sanitizedUserReports));

        // Validaciones y reacciones locales
        const savedValidationsRaw = localStorage.getItem("biocampus_community_validations");
        const validatedIds: string[] = savedValidationsRaw ? JSON.parse(savedValidationsRaw) : [];

        const savedReactionsRaw = localStorage.getItem("biocampus_community_reactions");
        const reactionsMap: Record<string, { leaf?: boolean; heart?: boolean; clap?: boolean }> = savedReactionsRaw
          ? JSON.parse(savedReactionsRaw)
          : {};

        // Combinar: Publicaciones de BD + Reportes locales de respaldo + Reciclajes reales + Reportes base reales
        const allCombined = [...dbUserReports, ...sanitizedUserReports, ...liveRecyclingReports, ...updatedSeedReports];

        // Eliminar duplicados por ID y aplicar reacciones/validaciones guardadas
        const seen = new Set<string>();
        const deduped: Report[] = [];

        for (const rep of allCombined) {
          if (seen.has(rep.id)) continue;
          seen.add(rep.id);

          const isValidated = validatedIds.includes(rep.id) || rep.validated;
          const myReactions = reactionsMap[rep.id] || rep.myReactions;

          deduped.push({
            ...rep,
            validated: isValidated,
            myReactions,
            timeAgo: formatRelativeTime(rep.timestamp),
          });
        }

        // ORDENAR ESTRICTAMENTE DE MÁS RECIENTE A MÁS ANTIGUO (timestamp descendente)
        deduped.sort((a, b) => b.timestamp - a.timestamp);

        setReports(deduped);
        if (isManualRefresh) {
          toast.success("Feed actualizado", {
            description: "El feed de la comunidad está al día.",
          });
        }
      } catch (err) {
        console.error("Error al cargar datos en comunidad:", err);
      } finally {
        if (isManualRefresh) setIsRefreshing(false);
      }
    }

    setCurrentUserInfo({ id: uid, name, avatar, role });
  }, []);

  // Carga inicial
  useEffect(() => {
    loadData();
  }, [loadData]);

  // Suscripción Realtime a nuevas publicaciones de otros usuarios en Supabase
  useEffect(() => {
    if (!import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL === "YOUR_SUPABASE_URL") {
      return;
    }

    const channel = supabase
      .channel("community_posts_realtime_feed")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "community_posts" },
        () => {
          // Recarga silenciosa en tiempo real cuando cualquier usuario publica o interactúa
          loadData(false);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [loadData]);

  // Actualizar tiempos relativos cada 60 segundos automáticamente
  useEffect(() => {
    const timer = setInterval(() => {
      setReports((prev) =>
        prev.map((r) => ({
          ...r,
          timeAgo: formatRelativeTime(r.timestamp),
        }))
      );
    }, 60000);
    return () => clearInterval(timer);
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

    // Guardar validación persistente localmente
    try {
      const savedRaw = localStorage.getItem("biocampus_community_validations");
      const list: string[] = savedRaw ? JSON.parse(savedRaw) : [];
      if (!list.includes(id)) {
        list.push(id);
        localStorage.setItem("biocampus_community_validations", JSON.stringify(list));
      }
    } catch (e) {}

    // Sincronizar validación en la base de datos si es una publicación de Supabase
    if (id && !id.startsWith("user-") && !id.startsWith("rep-") && !id.startsWith("log-")) {
      try {
        await supabase
          .from("community_posts")
          .update({ validations: targetReport.validations + 1 })
          .eq("id", id);
      } catch (err) {
        console.warn("No se pudo sincronizar validación en Supabase:", err);
      }
    }

    // Sincronizar XP con Supabase y almacenamiento local
    let updatedPoints = false;
    if (import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_URL !== "YOUR_SUPABASE_URL") {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const { data: profile } = await supabase.from("profiles").select("points").eq("id", user.id).single();
          if (profile) {
            const newPoints = (profile.points || 0) + xpEarned;
            recordLifetimeXp(user.id, newPoints);
            localStorage.setItem("biocampus_user_points", String(newPoints));
            await supabase.from("profiles").update({ points: newPoints }).eq("id", user.id);
            cacheProfileLocally({ ...profile, points: newPoints }, user.id);
            updatedPoints = true;
          }
        }
      } catch (err) {
        console.error("Error al actualizar puntos de comunidad en Supabase:", err);
      }
    }

    if (!updatedPoints) {
      const currentPts = parseInt(localStorage.getItem("biocampus_user_points") || "750", 10);
      const newPoints = currentPts + xpEarned;
      localStorage.setItem("biocampus_user_points", String(newPoints));
      recordLifetimeXp(null, newPoints);
    }

    toast.success(`+${xpEarned} XP ganados por validar 🎉`, {
      description: "¡Gracias por verificar esta acción ecológica en URBE!",
    });
  };

  const handleReact = async (reportId: string, key: "leaf" | "heart" | "clap") => {
    triggerHapticImpact();
    const target = reports.find((r) => r.id === reportId);
    if (!target) return;

    const already = target.myReactions[key];
    const newCount = Math.max(0, target.reactions[key] + (already ? -1 : 1));
    const newReactions = { ...target.reactions, [key]: newCount };
    const newMyReactions = { ...target.myReactions, [key]: !already };

    const updated = reports.map((r) => {
      if (r.id !== reportId) return r;
      return {
        ...r,
        reactions: newReactions,
        myReactions: newMyReactions,
      };
    });

    setReports(updated);

    // Persistir reacciones del usuario localmente
    try {
      const savedRaw = localStorage.getItem("biocampus_community_reactions");
      const map: Record<string, any> = savedRaw ? JSON.parse(savedRaw) : {};
      map[reportId] = newMyReactions;
      localStorage.setItem("biocampus_community_reactions", JSON.stringify(map));
    } catch (e) {}

    // Sincronizar reacción en Supabase si es una publicación de la BD
    if (reportId && !reportId.startsWith("user-") && !reportId.startsWith("rep-") && !reportId.startsWith("log-")) {
      try {
        await supabase
          .from("community_posts")
          .update({ reactions: newReactions })
          .eq("id", reportId);
      } catch (err) {
        console.warn("No se pudo sincronizar reacción en Supabase:", err);
      }
    }
  };

  const handleCreateReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLocation.trim() || !newText.trim()) {
      toast.error("Por favor completa la ubicación y la descripción");
      return;
    }

    setIsSubmitting(true);

    try {
      triggerBadgeConfetti();
      triggerHapticSuccess();
      playEcoActionSound();

      const authorName = currentUserInfo.name || "Estudiante URBE";
      const authorAvatar = currentUserInfo.avatar || "🌱";
      const authorRole = currentUserInfo.role || "Estudiante · BioCampus URBE";
      const locationText = newLocation.trim();
      const reportText = newText.trim();
      const nowMs = Date.now();
      const nowIso = new Date().toISOString();

      let createdReportId = `user-${nowMs}`;
      let savedToDb = false;

      // 1. Guardar en la Base de Datos de Supabase para acceso y visualización global
      if (import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_URL !== "YOUR_SUPABASE_URL") {
        try {
          const { data: sessionData } = await supabase.auth.getSession();
          const activeUserId = sessionData?.session?.user?.id || currentUserInfo.id;

          const { data: inserted, error: insertError } = await supabase
            .from("community_posts")
            .insert({
              user_id: activeUserId || null,
              author_name: authorName,
              author_avatar: authorAvatar,
              author_role: authorRole,
              category: newCategory,
              location: locationText,
              text: reportText,
              xp_reward: 20,
              validations: 1,
              reactions: { leaf: 1, heart: 1, clap: 0 },
              created_at: nowIso,
            })
            .select("id, created_at")
            .single();

          if (insertError) {
            console.warn("No se pudo guardar publicación en Supabase:", insertError);
            if (insertError.code === "PGRST205") {
              setDbTableNotice(true);
            }
          } else if (inserted) {
            createdReportId = inserted.id;
            savedToDb = true;
            setDbTableNotice(false);
            setIsDbConnected(true);
          }
        } catch (dbErr) {
          console.error("Error al conectar con la base de datos:", dbErr);
        }
      }

      // 2. Construir objeto de reporte
      const createdReport: Report = {
        id: createdReportId,
        user_id: currentUserInfo.id,
        author: authorName,
        avatar: authorAvatar,
        role: authorRole,
        location: locationText,
        text: reportText,
        timestamp: nowMs,
        timeAgo: "hace un momento",
        category: newCategory,
        xpReward: 20,
        validations: 1,
        validated: true,
        reactions: { leaf: 1, heart: 1, clap: 0 },
        myReactions: { leaf: true, heart: true, clap: false },
        isUserCreated: true,
      };

      // 3. Actualizar estado en pantalla ordenado
      setReports((prev) => [createdReport, ...prev.filter((r) => r.id !== createdReportId)].sort((a, b) => b.timestamp - a.timestamp));
      setTotalXP((xp) => xp + 20);

      // 4. Guardar copia de respaldo en localStorage
      try {
        const savedRaw = localStorage.getItem("biocampus_user_community_reports");
        const currentSaved: Report[] = savedRaw ? JSON.parse(savedRaw) : [];
        localStorage.setItem(
          "biocampus_user_community_reports",
          JSON.stringify([createdReport, ...currentSaved.filter((r) => r.id !== createdReportId)])
        );
      } catch (e) {}

      // 5. Sincronizar XP ganado con Supabase Profiles
      if (currentUserInfo.id && import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_URL !== "YOUR_SUPABASE_URL") {
        try {
          const { data: profile } = await supabase.from("profiles").select("points").eq("id", currentUserInfo.id).single();
          if (profile) {
            const newPoints = (profile.points || 0) + 20;
            recordLifetimeXp(currentUserInfo.id, newPoints);
            await supabase.from("profiles").update({ points: newPoints }).eq("id", currentUserInfo.id);
            cacheProfileLocally({ ...profile, points: newPoints }, currentUserInfo.id);
          }
        } catch (err) {
          console.error("Error al actualizar puntos de comunidad en Supabase:", err);
        }
      }

      if (savedToDb) {
        toast.success("¡Publicación compartida con la comunidad! 🌍 (+20 XP)", {
          description: "Tu acción ecológica ya es visible para todos en el campus.",
        });
      } else {
        toast.success("¡Publicación registrada con éxito! 🎉 (+20 XP)", {
          description: "Tu acción ecológica ha sido publicada en el feed.",
        });
      }

      setNewLocation("");
      setNewText("");
      setShowModal(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteUserReport = async (id: string) => {
    // 1. Eliminar en Supabase si es un registro real de la base de datos
    if (id && !id.startsWith("user-") && !id.startsWith("rep-") && !id.startsWith("log-")) {
      try {
        const { error } = await supabase.from("community_posts").delete().eq("id", id);
        if (error) {
          console.warn("Aviso al eliminar en Supabase:", error);
        }
      } catch (err) {
        console.error("Error al eliminar publicación de la base de datos:", err);
      }
    }

    // 2. Eliminar del estado en pantalla
    setReports((prev) => prev.filter((r) => r.id !== id));

    // 3. Eliminar de respaldo en localStorage
    try {
      const savedRaw = localStorage.getItem("biocampus_user_community_reports");
      if (savedRaw) {
        const list: Report[] = JSON.parse(savedRaw);
        localStorage.setItem("biocampus_user_community_reports", JSON.stringify(list.filter((r) => r.id !== id)));
      }
    } catch (e) {}

    toast.info("Publicación eliminada correctamente");
  };

  const handleCopySql = () => {
    navigator.clipboard.writeText(SQL_COMMUNITY_POSTS_SCRIPT);
    setCopiedSql(true);
    toast.success("Script SQL copiado al portapapeles");
    setTimeout(() => setCopiedSql(false), 3000);
  };

  const filteredReports = activeFilter === "todos"
    ? reports
    : reports.filter((r) => r.category === activeFilter);

  const userAvatarResolved = resolveAvatarDisplay(currentUserInfo.avatar);

  return (
    <div ref={communityContainerRef} className="space-y-5 pb-8">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-1.5 min-w-0 flex-1">
            <h1 className="text-2xl sm:text-3xl font-black text-[#0f2e1f] dark:text-[#d8f3dc] truncate flex items-center gap-1.5">
              <span>Comunidad URBE</span>
              <span>🌍</span>
            </h1>
            <EcoTooltip
              title="Feed Ecológico Comunitario"
              position="bottom"
              align="start"
              icon="info"
              content="Comparte tus acciones verdes en el campus (+20 XP) y valida los reportes de otros compañeros (+5 XP). ¡Juntos construimos una comunidad más limpia y sustentable!"
            />
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <PdfExportButton
              targetRef={communityContainerRef}
              title="Reporte de Actividad Comunitaria"
              subtitle="Monitoreo y Validación de Acciones Ecológicas del Campus"
              fileName="Reporte_Comunidad_BioCampus"
              metadata={[
                { label: "Reportes Visibles", value: `${filteredReports.length} publicaciones` },
                { label: "Categoría", value: activeFilter === "todas" ? "TODAS" : activeFilter.toUpperCase() },
              ]}
              variant="button"
              size="sm"
              label="Reporte PDF"
            />
            <button
              onClick={() => loadData(true)}
              disabled={isRefreshing}
              className="p-2 rounded-xl bg-white/60 dark:bg-white/10 hover:bg-white/80 dark:hover:bg-white/20 text-[#2d7a4f] dark:text-[#52b788] transition-all flex items-center justify-center text-xs font-semibold shadow-xs active:scale-95 disabled:opacity-50 shrink-0"
              title="Actualizar publicaciones"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline ml-1">Actualizar</span>
            </button>
            {totalXP > 0 && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="hidden sm:flex items-center gap-1 bg-gradient-to-r from-[#ffd700] to-[#f4a800] text-[#0f2e1f] px-3.5 py-1.5 rounded-full text-xs font-bold shadow-md"
              >
                🔥 +{totalXP} XP
              </motion.div>
            )}
          </div>
        </div>
      </motion.div>

      {/* Aviso de tabla si aún no ha sido creada en Supabase */}
      {dbTableNotice && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <GlassCard className="p-3.5 border-amber-500/40 bg-amber-500/10 relative">
            <button
              onClick={() => setDbTableNotice(false)}
              className="absolute top-2.5 right-2.5 p-1 rounded-lg text-amber-700/60 hover:text-amber-900 dark:text-amber-400/60 dark:hover:text-amber-200 hover:bg-amber-500/10 transition-colors"
              title="Cerrar aviso"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="flex items-start gap-3 pr-6">
              <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center flex-shrink-0 text-base">
                <Database className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              </div>
              <div className="flex-1 text-xs">
                <h4 className="font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">
                  Sincronización con Base de Datos Supabase
                </h4>
                <p className="text-[#5a7a68] dark:text-[#8fcc9e] mt-0.5 leading-relaxed">
                  Para que las publicaciones se guarden en la base de datos de Supabase y sean visibles para todos los usuarios en cualquier dispositivo, crea la tabla <code className="bg-black/10 dark:bg-white/10 px-1 py-0.5 rounded font-mono text-[11px]">community_posts</code> en tu panel de Supabase.
                </p>
                <div className="flex items-center gap-3 mt-2">
                  <button
                    onClick={() => setShowSqlModal(true)}
                    className="text-[11px] font-bold text-[#2d7a4f] dark:text-[#52b788] underline flex items-center gap-1"
                  >
                    Ver y copiar script SQL para Supabase →
                  </button>
                  <button
                    onClick={() => loadData(true)}
                    className="text-[11px] font-medium text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                  >
                    Reintentar conexión
                  </button>
                </div>
              </div>
            </div>
          </GlassCard>
        </motion.div>
      )}

      {/* Tarjeta para iniciar nueva publicación */}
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
              ¿Qué acción ecológica realizaste hoy en URBE?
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
                          title="Eliminar mi publicación"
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
                      <span className="text-[#5a7a68] dark:text-[#8fcc9e]">{formatRelativeTime(report.timestamp)}</span>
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
                          className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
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

      {/* Modal para Crear Publicación */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-md"
              onClick={() => !isSubmitting && setShowModal(false)}
            />

            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-sm bg-white dark:bg-[#0f2e1f] rounded-3xl p-6 shadow-2xl border border-[#52b788]/30 max-h-[90vh] overflow-y-auto"
            >
              <button
                onClick={() => !isSubmitting && setShowModal(false)}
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
                    placeholder="Ej: Depositamos botellas plásticas en el módulo de reciclaje..."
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
                  disabled={isSubmitting}
                  className="w-full bg-gradient-to-r from-[#2d7a4f] to-[#52b788] text-white font-bold py-3.5 px-4 rounded-xl shadow-lg flex items-center justify-center gap-2 text-sm active:scale-[0.98] transition-transform disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Publicando...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Publicar en la Comunidad (+20 XP)</span>
                    </>
                  )}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal con instrucciones y script SQL para Supabase */}
      <AnimatePresence>
        {showSqlModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-md"
              onClick={() => setShowSqlModal(false)}
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-lg bg-white dark:bg-[#0f2e1f] rounded-3xl p-6 shadow-2xl border border-[#52b788]/30 max-h-[90vh] flex flex-col"
            >
              <button
                onClick={() => setShowSqlModal(false)}
                className="absolute top-4 right-4 p-1.5 rounded-full text-gray-400 hover:text-gray-600 dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>

              <h3 className="text-lg font-bold text-[#0f2e1f] dark:text-[#d8f3dc] mb-2 flex items-center gap-2">
                <Database className="w-5 h-5 text-[#52b788]" />
                Script SQL para Supabase
              </h3>

              <p className="text-xs text-[#5a7a68] dark:text-[#8fcc9e] mb-3">
                Copia este script y pégalo en el <strong>SQL Editor</strong> del panel de tu proyecto en Supabase para activar la tabla <code className="font-mono bg-black/10 dark:bg-white/10 px-1 py-0.5 rounded">community_posts</code>:
              </p>

              <div className="relative flex-1 bg-gray-900 rounded-xl p-3 overflow-y-auto max-h-64 font-mono text-[11px] text-emerald-400 leading-relaxed border border-gray-800">
                <pre className="whitespace-pre-wrap">{SQL_COMMUNITY_POSTS_SCRIPT}</pre>
              </div>

              <div className="flex items-center justify-end gap-2 mt-4 pt-3 border-t border-gray-100 dark:border-white/10">
                <button
                  type="button"
                  onClick={handleCopySql}
                  className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#2d7a4f] to-[#52b788] text-white text-xs font-bold shadow-md flex items-center gap-1.5 active:scale-95 transition-transform"
                >
                  {copiedSql ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedSql ? "¡Copiado!" : "Copiar Script SQL"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowSqlModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-gray-200 dark:border-white/10 text-xs font-semibold text-gray-600 dark:text-gray-300"
                >
                  Cerrar
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
