import { useState, useRef, useEffect } from "react";
import { GlassCard } from "../components/GlassCard";
import { Button } from "../components/ui/button";
import {
  Sparkles, Trophy, Leaf, Droplets, ShoppingBag,
  Camera, Pencil, Check, X, ChevronRight, Lock, Award, Star, GraduationCap,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
} from "recharts";
import { supabase, getUnlockedItems, getEquippedTitle, setEquippedTitleLocally, getEquippedPet, setEquippedPetLocally, getCachedProfileLocally, cacheProfileLocally, getLifetimeXp, recordLifetimeXp } from "../../lib/supabase";
import { triggerHapticSuccess, triggerHapticImpact, triggerHapticSelection } from "../../lib/haptics";
import { triggerBadgeConfetti } from "../../lib/confetti";
import { playSuccessSound } from "../../lib/audio";
import { EcoTooltip } from "../components/EcoTooltip";
import { PdfExportButton } from "../components/PdfExportButton";
import { MARACAIBO_UNIVERSITIES, UniversityCode, getUserUniversity, setUserUniversity, getUniversity, UniversityInfo } from "../../lib/universities";

// ── Catalogue ─────────────────────────────────────────────────────────────
const ALL_AVATARS = {
  fox:       { emoji: "🦊", name: "Zorro Guardián" },
  owl:       { emoji: "🦉", name: "Búho Sabio" },
  plant:     { emoji: "🌱", name: "Brote Místico" },
  turtle:    { emoji: "🐢", name: "Tortuga Eterna" },
  drop:      { emoji: "💧", name: "Gota Pura" },
  bear:      { emoji: "🐻", name: "Oso Robusto" },
  lion:      { emoji: "🦁", name: "León Solar" },
  eagle:     { emoji: "🦅", name: "Águila del Viento" },
  wolf:      { emoji: "🐺", name: "Lobo Guardián" },
  chameleon: { emoji: "🦎", name: "Camaleón Adaptativo" },
  panda:     { emoji: "🐼", name: "Panda Sostenible" },
  dragon:    { emoji: "🐉", name: "Dragón Verde" },
} as const;

const ALL_PETS = {
  butterfly: { emoji: "🦋", name: "Mariposa",       description: "Tu compañera inicial" },
  bee:       { emoji: "🐝", name: "Abeja",          description: "Trabajadora incansable" },
  ladybug:   { emoji: "🐞", name: "Mariquita",      description: "Trae buena suerte" },
  firefly:   { emoji: "✨", name: "Luciérnaga",     description: "Brilla en la oscuridad" },
  frog:      { emoji: "🐸", name: "Rana Verde",     description: "Guardiana del agua" },
  squirrel:  { emoji: "🐿️", name: "Ardilla Eco",    description: "Recolectora de semillas" },
  dolphin:   { emoji: "🐬", name: "Delfín Azul",    description: "Guardián del océano" },
  axolotl:   { emoji: "🦎", name: "Ajolote Real",   description: "Símbolo de regeneración" },
  koala:     { emoji: "🐨", name: "Koala Forestal", description: "Amante de los árboles" },
  phoenix:   { emoji: "🦅", name: "Fénix Verde",    description: "Renace con cada acción eco" },
  cat:       { emoji: "🐱", name: "Gato Solar",     description: "Cazador de sombras" },
  dog:       { emoji: "🐶", name: "Canino Leal",    description: "Compañero de aventuras" },
} as const;

const ALL_TITLES = {
  alma:      { emoji: "💚", name: "Alma Verde",          description: "Título inicial" },
  protector: { emoji: "🛡️", name: "El Protector",        description: "Guardián del campus" },
  maestro:   { emoji: "🎓", name: "Eco Maestro",         description: "Experto en ecología" },
  guardia:   { emoji: "🌿", name: "Guardián Ecológico",  description: "Defensor activo de la naturaleza" },
  campeon:   { emoji: "🏆", name: "Campeón Verde",       description: "Líder de la clasificación campus" },
  urbe_hero: { emoji: "⚡", name: "Héroe URBE",          description: "Orgullo universitario" },
  sabio:     { emoji: "🦉", name: "Sabio Sostenible",    description: "Conocimiento ambiental ancestral" },
  leyenda:   { emoji: "👑", name: "Leyenda Planeta",     description: "El máximo honor ecologista" },
  reciclador:{ emoji: "♻️", name: "Rey del Reciclaje",   description: "Maestro de las 3R" },
  hidro:     { emoji: "💧", name: "Señor del Agua",      description: "Protector hídrico del campus" },
} as const;

const BADGES_LIST = [
  { id: "pionero",   emoji: "🌟", title: "Primer Paso Verde", description: "Completaste tu primera acción ecológica en BioCampus URBE", unlocked: true },
  { id: "recicla",   emoji: "♻️", title: "Reciclador Estrella", description: "Reciclaste plástico, papel o vidrio en los puntos del campus", unlocked: true },
  { id: "sombra",    emoji: "🚶", title: "Caminante Sombreado", description: "Utilizaste las rutas peatonales ecológicas con sombra", unlocked: true },
  { id: "agua",      emoji: "💧", title: "Defensor del Agua", description: "Registraste o cuidaste puntos de agua en la universidad", unlocked: true },
  { id: "comunidad", emoji: "🏆", title: "Líder Comunitario", description: "Validaste acciones ecológicas en el Feed de la Comunidad", unlocked: true },
  { id: "maestro",   emoji: "🎓", title: "Eco Maestro", description: "Alcanza el Nivel 10 para reclamar esta insignia suprema", unlocked: false },
];

type AvatarKey = keyof typeof ALL_AVATARS;
type PetKey    = keyof typeof ALL_PETS;
type TitleKey  = keyof typeof ALL_TITLES;

const OWNED_PETS: PetKey[] = ["butterfly", "bee", "ladybug"];

// ── XP history data (last 7 days) ─────────────────────────────────────────
const XP_DATA = [
  { day: "Lun", xp: 120 },
  { day: "Mar", xp: 85 },
  { day: "Mié", xp: 200 },
  { day: "Jue", xp: 45 },
  { day: "Vie", xp: 175 },
  { day: "Sáb", xp: 90 },
  { day: "Dom", xp: 35 },
];
const MAX_XP = Math.max(...XP_DATA.map((d) => d.xp));

// Custom tooltip
function XPTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white/90 dark:bg-[#0f2e1f]/95 border border-[#52b788]/30 rounded-xl px-3 py-2 shadow-lg text-xs">
      <p className="font-bold text-[#2d7a4f] dark:text-[#52b788]">{label}</p>
      <p className="text-[#0f2e1f] dark:text-[#d8f3dc]">+{payload[0].value} XP</p>
    </div>
  );
}

// ── Component ─────────────────────────────────────────────────────────────
export function Profile() {
  const navigate = useNavigate();

  const [customImage, setCustomImage]       = useState<string | null>(null);
  const [equippedAvatar, setEquippedAvatar] = useState<AvatarKey>("fox");
  const [equippedPet, setEquippedPet]       = useState<PetKey>(() => getEquippedPet(null) as PetKey);
  const [equippedTitle, setEquippedTitle]   = useState<TitleKey>(() => getEquippedTitle(null) as TitleKey);
  const [ownedPetsList, setOwnedPetsList]   = useState<PetKey[]>(() => {
    const list = getUnlockedItems(null);
    const pets = list.filter((p: string) => (ALL_PETS as any)[p]) as PetKey[];
    return Array.from(new Set(["butterfly", ...pets]));
  });
  const [ownedTitlesList, setOwnedTitlesList] = useState<TitleKey[]>(() => {
    const list = getUnlockedItems(null);
    const titles = list.filter((t: string) => (ALL_TITLES as any)[t]) as TitleKey[];
    return Array.from(new Set(["alma", ...titles]));
  });

  const [displayName, setDisplayName]       = useState("Estudiante BioCampus");
  const [userId, setUserId]                 = useState<string | null>(null);
  const [userPoints, setUserPoints]         = useState(750);
  const [userKg, setUserKg]                 = useState(14.5);
  const [editingName, setEditingName]       = useState(false);
  const [draftName, setDraftName]           = useState(displayName);

  // Usar el XP histórico acumulado que nunca disminuye por compras en la tienda
  const lifetimeXP = getLifetimeXp(userId, userPoints);

  const [showAvatarPicker, setShowAvatarPicker] = useState(false);
  const [showPetSheet, setShowPetSheet]         = useState(false);
  const [showTitleSheet, setShowTitleSheet]     = useState(false);
  const [showCertModal, setShowCertModal]       = useState(false);
  const [selectedBadge, setSelectedBadge]       = useState<typeof BADGES_LIST[number] | null>(null);
  const [animatingBadgeId, setAnimatingBadgeId] = useState<string | null>(null);
  const [xpView, setXpView]                     = useState<"week" | "month">("week");
  const [userUniversity, setUserUniversityState] = useState<UniversityInfo>(() => getUserUniversity(null));
  const [showUniversitySheet, setShowUniversitySheet] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const profileContainerRef = useRef<HTMLDivElement>(null);
  const xpChartCardRef = useRef<HTMLDivElement>(null);

  // Escuchar compras recientes o apertura de menú para refrescar títulos y mascotas desbloqueadas
  useEffect(() => {
    const refreshUnlocked = () => {
      supabase.auth.getUser().then(({ data: { user } }) => {
        const uId = user?.id || null;
        const list = getUnlockedItems(null, uId);
        const pets = list.filter((p: string) => (ALL_PETS as any)[p]) as PetKey[];
        const titles = list.filter((t: string) => (ALL_TITLES as any)[t]) as TitleKey[];
        setOwnedPetsList(Array.from(new Set(["butterfly", ...pets])));
        setOwnedTitlesList(Array.from(new Set(["alma", ...titles])));
      }).catch(() => {});
    };

    if (showTitleSheet || showPetSheet) {
      refreshUnlocked();
    }

    window.addEventListener("biocampus_items_updated", refreshUnlocked);
    return () => window.removeEventListener("biocampus_items_updated", refreshUnlocked);
  }, [showTitleSheet, showPetSheet]);


  useEffect(() => {
    async function loadProfile() {
      if (!import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL === "YOUR_SUPABASE_URL") return;
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          setUserId(user.id);
          // Instant cached fallback
          const cached = getCachedProfileLocally(user.id);
          if (cached) {
            if (cached.full_name) { setDisplayName(cached.full_name); setDraftName(cached.full_name); }
            if (cached.points !== undefined) {
              setUserPoints(cached.points);
              recordLifetimeXp(user.id, cached.points);
            }
            if (cached.kg_recycled !== undefined) setUserKg(cached.kg_recycled);
            if (cached.university) {
              setUserUniversityState(getUniversity(cached.university));
            }
          }

          const { data: profile } = await supabase
            .from("profiles")
            .select("*")
            .eq("id", user.id)
            .single();

          if (profile) {
            cacheProfileLocally(profile, user.id);
            if (profile.full_name) {
              setDisplayName(profile.full_name);
              setDraftName(profile.full_name);
            }
            if (profile.points !== undefined) {
              setUserPoints(profile.points);
              recordLifetimeXp(user.id, profile.points);
            }
            if (profile.kg_recycled !== undefined) setUserKg(profile.kg_recycled);
            if (profile.university) {
              const uni = getUniversity(profile.university);
              setUserUniversityState(uni);
              setUserUniversity(uni.code, user.id);
            } else {
              setUserUniversityState(getUserUniversity(user.id));
            }

            if (profile.avatar_url) {
              if (profile.avatar_url.startsWith("data:image") || profile.avatar_url.startsWith("http")) {
                setCustomImage(profile.avatar_url);
              } else if (ALL_AVATARS[profile.avatar_url as AvatarKey]) {
                setEquippedAvatar(profile.avatar_url as AvatarKey);
                setCustomImage(null);
              } else {
                const matchedKey = (Object.keys(ALL_AVATARS) as AvatarKey[]).find(
                  (k) => ALL_AVATARS[k].emoji === profile.avatar_url
                );
                if (matchedKey) setEquippedAvatar(matchedKey);
                setCustomImage(null);
              }
            }

            const activePet = getEquippedPet(profile.equipped_pet, user.id) as PetKey;
            if (ALL_PETS[activePet]) {
              setEquippedPet(activePet);
            }

            const activeTitle = getEquippedTitle(profile.equipped_title, user.id) as TitleKey;
            if (ALL_TITLES[activeTitle]) {
              setEquippedTitle(activeTitle);
            }

            const itemsList = getUnlockedItems(profile?.unlocked_pets, user.id);
            const unlockedPets = itemsList.filter((p: string) => ALL_PETS[p as PetKey]) as PetKey[];
            if (unlockedPets.length > 0) {
              setOwnedPetsList(Array.from(new Set(["butterfly", ...unlockedPets])));
            }

            const unlockedTitles = itemsList.filter((t: string) => ALL_TITLES[t as TitleKey]) as TitleKey[];
            if (unlockedTitles.length > 0) {
              setOwnedTitlesList(Array.from(new Set(["alma", ...unlockedTitles])));
            }
          }
        } else {
          setUserUniversityState(getUserUniversity(null));
        }
      } catch (err) {
        console.error("Error al cargar perfil de Supabase:", err);
      }
    }
    loadProfile();

    const handleUniChanged = () => {
      setUserUniversityState(getUserUniversity(userId));
    };
    window.addEventListener("biocampus_university_changed", handleUniChanged);
    return () => window.removeEventListener("biocampus_university_changed", handleUniChanged);
  }, [userId]);

  const changeUniversity = async (code: UniversityCode) => {
    const uni = getUniversity(code);
    setUserUniversityState(uni);
    setShowUniversitySheet(false);
    await setUserUniversity(code, userId);
    toast.success(`Campus universitario actualizado a ${uni.shortName} ✓`);
  };


  const stats = [
    { label: "Cantidad Reciclada", value: `${Math.round(userKg)}`, icon: Leaf },
    { label: "Plantas Regadas", value: 67,            icon: Droplets },
    { label: "XP Total",        value: `${lifetimeXP} XP`, icon: Sparkles },
    { label: "Racha",           value: "12 días",     icon: Trophy },
  ];

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error("La imagen no debe superar 5 MB"); return; }

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const MAX_SIZE = 350;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_SIZE) {
            height *= MAX_SIZE / width;
            width = MAX_SIZE;
          }
        } else {
          if (height > MAX_SIZE) {
            width *= MAX_SIZE / height;
            height = MAX_SIZE;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx?.drawImage(img, 0, 0, width, height);

        const base64Url = canvas.toDataURL("image/jpeg", 0.82);
        setCustomImage(base64Url);

        if (import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_URL !== "YOUR_SUPABASE_URL") {
          supabase.auth.getUser().then(({ data: { user } }) => {
            if (user) {
              supabase
                .from("profiles")
                .update({ avatar_url: base64Url })
                .eq("id", user.id)
                .then(({ error }) => {
                  if (error) {
                    console.error("Error al guardar foto en Supabase:", error);
                    toast.error("Error al guardar la foto en el servidor");
                  } else {
                    toast.success("Foto de perfil guardada en tu cuenta ✓");
                  }
                });
            }
          });
        } else {
          toast.success("Foto de perfil actualizada ✓");
        }
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const equipAvatar = async (key: AvatarKey) => {
    setEquippedAvatar(key);
    setCustomImage(null);
    setShowAvatarPicker(false);
    toast.success(`${ALL_AVATARS[key].emoji} ${ALL_AVATARS[key].name} equipado ✓`);

    if (import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_URL !== "YOUR_SUPABASE_URL") {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          await supabase.from("profiles").update({ avatar_url: key }).eq("id", user.id);
        }
      } catch (err) {
        console.error("Error al guardar avatar en Supabase:", err);
      }
    }
  };

  const saveName = async () => {
    const cleanName = draftName.trim();
    if (cleanName) {
      setDisplayName(cleanName);
      if (import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_URL !== "YOUR_SUPABASE_URL") {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          await supabase.from("profiles").update({ full_name: cleanName }).eq("id", user.id);
        }
      }
    }
    setEditingName(false);
  };

  const equipPet = async (key: PetKey) => {
    if (key === equippedPet) { setShowPetSheet(false); return; }
    setEquippedPet(key);
    setShowPetSheet(false);
    setEquippedPetLocally(key, null);
    toast.success(`${ALL_PETS[key].emoji} ${ALL_PETS[key].name} equipada ✓`);

    try {
      window.dispatchEvent(new Event("biocampus_items_updated"));
    } catch (e) {}

    if (import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_URL !== "YOUR_SUPABASE_URL") {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          setEquippedPetLocally(key, user.id);
          const { error } = await supabase.from("profiles").update({ equipped_pet: key }).eq("id", user.id);
          if (error) {
            console.warn("Aviso al guardar mascota en Supabase:", error);
          }
        }
      } catch (err) {
        console.error("Error al guardar mascota en Supabase:", err);
      }
    }
  };

  const equipTitle = async (key: TitleKey) => {
    if (key === equippedTitle) { setShowTitleSheet(false); return; }
    setEquippedTitle(key);
    setShowTitleSheet(false);
    setEquippedTitleLocally(key, null);
    toast.success(`${ALL_TITLES[key].emoji} ${ALL_TITLES[key].name} equipado ✓`);

    try {
      window.dispatchEvent(new Event("biocampus_items_updated"));
    } catch (e) {}

    if (import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_URL !== "YOUR_SUPABASE_URL") {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          setEquippedTitleLocally(key, user.id);
          const { error } = await supabase.from("profiles").update({ equipped_title: key }).eq("id", user.id);
          if (error) {
            console.warn("Aviso al guardar título en Supabase:", error);
          }
        }
      } catch (err) {
        console.error("Error al guardar título en Supabase:", err);
      }
    }
  };

  const removeCustomImage = async () => {
    setCustomImage(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    toast.success("Foto de perfil eliminada ✓");

    if (import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_URL !== "YOUR_SUPABASE_URL") {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const { error } = await supabase
            .from("profiles")
            .update({ avatar_url: equippedAvatar })
            .eq("id", user.id);
          if (error) {
            console.error("Error al eliminar foto en Supabase:", error);
          }
        }
      } catch (err) {
        console.error("Error al actualizar avatar en Supabase:", err);
      }
    }
  };

  return (
    <>
      <div ref={profileContainerRef} className="space-y-6">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between gap-3 flex-wrap">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-3xl font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">Mi Perfil</h1>
              <EcoTooltip
                title="Identidad Ecológica y Progreso"
                position="bottom"
                align="start"
                icon="info"
                content="Aquí puedes personalizar tu foto de perfil o avatar, equipar tu mascota compañera, seleccionar tu título honorífico y consultar tu historial de insignias."
              />
            </div>
            <p className="text-[#5a7a68] dark:text-[#8fcc9e] mt-1">Tu identidad ecológica</p>
          </div>

          <PdfExportButton
            targetRef={profileContainerRef}
            title="Reporte Oficial de Perfil Ecológico"
            subtitle="Credenciales Universitarias, Nivel, Racha y Logros"
            fileName="Reporte_Perfil_Estudiante"
            metadata={[
              { label: "Estudiante", value: displayName },
              { label: "Nivel", value: `Nivel ${userLevel}` },
              { label: "Puntos XP", value: `${userPoints.toLocaleString()} XP` },
              { label: "Universidad", value: userUniversity.shortName },
            ]}
            variant="button"
            size="sm"
            label="Reporte PDF"
          />
        </motion.div>




        {/* ── Hero Card ── */}
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.45 }}>
          <GlassCard className="p-8 bg-gradient-to-br from-[#2d7a4f]/10 to-[#52b788]/10 relative overflow-hidden">
            <div className="absolute inset-0 opacity-[0.04] select-none pointer-events-none text-8xl leading-none overflow-hidden">
              🌿🌿🌿🌿🌿🌿🌿🌿
            </div>
            <div className="relative">
              <div className="flex justify-center mb-5 relative">
                <div className="relative">
                  <motion.div
                    whileHover={{ scale: 1.04 }}
                    className="w-32 h-32 rounded-full bg-gradient-to-br from-[#2d7a4f] to-[#52b788] flex items-center justify-center shadow-2xl border-4 border-white/50 dark:border-white/20 overflow-hidden cursor-pointer"
                    onClick={() => !customImage && setShowAvatarPicker((v) => !v)}
                  >
                    {customImage
                      ? <img src={customImage} alt="Foto" className="w-full h-full object-cover" />
                      : <span className="text-7xl select-none">{ALL_AVATARS[equippedAvatar].emoji}</span>}
                  </motion.div>
                  <motion.button whileTap={{ scale: 0.9 }} onClick={() => fileInputRef.current?.click()}
                    className="absolute bottom-0 right-0 w-10 h-10 rounded-full bg-gradient-to-br from-[#2d7a4f] to-[#52b788] flex items-center justify-center shadow-lg border-2 border-white/80 dark:border-white/30">
                    <Camera className="h-4 w-4 text-white" />
                  </motion.button>
                  <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
                </div>

                <motion.div key={equippedPet} initial={{ scale: 0, rotate: -20 }} animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: "spring", stiffness: 300, damping: 14 }} className="absolute -right-2 top-0">
                  <motion.div animate={{ y: [0, -10, 0], rotate: [0, 5, -5, 0] }}
                    transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                    className="text-4xl cursor-pointer" onClick={() => setShowPetSheet(true)}>
                    {ALL_PETS[equippedPet].emoji}
                  </motion.div>
                </motion.div>
              </div>

              {customImage && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-center mb-3">
                  <button onClick={removeCustomImage}
                    className="flex items-center gap-1.5 text-xs text-[#5a7a68] dark:text-[#8fcc9e] hover:text-red-500 transition-colors">
                    <X className="h-3 w-3" /> Quitar foto
                  </button>
                </motion.div>
              )}


              {showAvatarPicker && !customImage && (
                <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
                  className="mb-4 p-3 rounded-2xl bg-white/40 dark:bg-white/10 backdrop-blur-sm">
                  <p className="text-xs text-center text-[#5a7a68] dark:text-[#8fcc9e] mb-2 font-semibold font-mono">Elige un avatar</p>
                  <div className="flex justify-center gap-3 flex-wrap">
                    {(Object.entries(ALL_AVATARS) as [AvatarKey, typeof ALL_AVATARS[AvatarKey]][]).map(([key, av]) => (
                      <button key={key} onClick={() => equipAvatar(key)}
                        className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl transition-all ${
                          equippedAvatar === key ? "bg-gradient-to-br from-[#2d7a4f] to-[#52b788] ring-2 ring-[#52b788] scale-110" : "bg-white/50 dark:bg-white/10 hover:scale-105"}`}>
                        {av.emoji}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}


              <div className="text-center">
                {editingName ? (
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <input autoFocus value={draftName} onChange={(e) => setDraftName(e.target.value)}
                      onKeyDown={(e) => { if (e.key === "Enter") saveName(); if (e.key === "Escape") setEditingName(false); }}
                      className="text-center font-bold text-lg bg-white/60 dark:bg-white/10 rounded-xl px-3 py-1.5 text-[#0f2e1f] dark:text-[#d8f3dc] outline-none border border-[#52b788]/40 w-48" maxLength={32} />
                    <button onClick={saveName} className="text-[#52b788]"><Check className="h-5 w-5" /></button>
                    <button onClick={() => setEditingName(false)} className="text-[#5a7a68]"><X className="h-4 w-4" /></button>
                  </div>
                ) : (
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <h2 className="text-2xl font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">{displayName}</h2>
                    <button onClick={() => { setDraftName(displayName); setEditingName(true); }}
                      className="text-[#5a7a68] dark:text-[#8fcc9e] hover:text-[#2d7a4f] dark:hover:text-[#52b788] transition-colors">
                      <Pencil className="h-4 w-4" />
                    </button>
                  </div>
                )}
                <div className="flex flex-wrap items-center justify-center gap-2 mb-2">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setShowTitleSheet(true)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-[#ffd700]/20 to-[#cd7f32]/20 border border-[#ffd700]/40 cursor-pointer hover:border-[#ffd700] transition-all"
                  >
                    <Sparkles className="h-4 w-4 text-[#ffd700]" />
                    <span className="font-bold text-xs text-[#ffd700]">{ALL_TITLES[equippedTitle]?.name || "Alma Verde"}</span>
                    <ChevronRight className="h-3.5 w-3.5 text-[#ffd700]/70" />
                  </motion.button>

                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setShowUniversitySheet(true)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/70 dark:bg-white/10 border border-[#52b788]/40 hover:border-[#52b788] transition-all cursor-pointer text-xs font-bold text-[#0f2e1f] dark:text-[#d8f3dc] shadow-xs"
                    title="Toca para cambiar de universidad en Maracaibo"
                  >
                    <span className="text-base leading-none">{userUniversity.emoji}</span>
                    <span className="text-[#2d7a4f] dark:text-[#52b788]">{userUniversity.shortName}</span>
                    <Pencil className="h-3 w-3 text-[#5a7a68] dark:text-[#8fcc9e]" />
                  </motion.button>
                </div>

                <div className="flex items-center justify-center gap-1.5 mb-2">
                  <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#52b788]/15 text-[#2d7a4f] dark:text-[#52b788] max-w-[280px] truncate">
                    📍 {userUniversity.campusName}
                  </span>
                </div>

                <p className="text-sm text-[#5a7a68] dark:text-[#8fcc9e] mt-1">Nivel {Math.max(1, Math.floor(lifetimeXP / 100))} • {lifetimeXP} XP</p>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    triggerHapticSuccess();
                    setShowCertModal(true);
                  }}
                  className="mt-3.5 inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-gradient-to-r from-[#2d7a4f] to-[#52b788] text-white font-bold text-xs shadow-md hover:shadow-lg transition-all cursor-pointer"
                >
                  <span>📜 Ver Credencial Ecológica</span>
                </motion.button>
              </div>
            </div>
          </GlassCard>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4">
          {stats.map((stat, i) => {
            const Icon = stat.icon;
            return (
              <motion.div key={stat.label} initial={{ opacity: 0, scale: 0.85, y: 12 }} animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ delay: 0.2 + i * 0.08, type: "spring", stiffness: 220 }}>
                <GlassCard className="p-5">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#2d7a4f] to-[#52b788] flex items-center justify-center mb-2">
                    <Icon className="h-5 w-5 text-white" />
                  </div>
                  <div className="text-2xl font-bold text-[#2d7a4f] dark:text-[#52b788]">{stat.value}</div>
                  <div className="text-xs text-[#5a7a68] dark:text-[#8fcc9e]">{stat.label}</div>
                </GlassCard>
              </motion.div>
            );
          })}
        </div>

        {/* ── XP History Chart ── */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.42 }}>
          <GlassCard ref={xpChartCardRef} className="p-5">
            <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
              <div>
                <h3 className="font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">Historial de XP</h3>
                <p className="text-xs text-[#5a7a68] dark:text-[#8fcc9e] mt-0.5">Evolución de puntos ganados</p>
              </div>
              {/* Week / Month toggle and PDF Export */}
              <div className="flex items-center gap-2">
                <div className="flex bg-white/50 dark:bg-white/10 rounded-xl p-0.5 text-xs font-semibold">
                  {(["week", "month"] as const).map((v) => (
                    <button key={v} onClick={() => setXpView(v)}
                      className={`px-3 py-1.5 rounded-lg transition-all ${xpView === v ? "bg-gradient-to-r from-[#2d7a4f] to-[#52b788] text-white shadow" : "text-[#5a7a68] dark:text-[#8fcc9e]"}`}>
                      {v === "week" ? "7d" : "30d"}
                    </button>
                  ))}
                </div>

                <PdfExportButton
                  targetRef={xpChartCardRef}
                  title="Reporte de Historial de Puntos XP"
                  subtitle="Evolución y Ganancia Semanal/Mensual de Puntos Ecológicos"
                  fileName="Reporte_Historial_XP"
                  metadata={[
                    { label: "Estudiante", value: displayName },
                    { label: "Periodo", value: xpView === "week" ? "Últimos 7 días" : "Últimos 30 días" },
                    { label: "Puntos Totales", value: `${userPoints.toLocaleString()} XP` },
                  ]}
                  variant="icon"
                  label="PDF"
                />
              </div>
            </div>

            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={XP_DATA} barSize={22} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#5a7a68" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "#5a7a68" }} axisLine={false} tickLine={false} />
                <Tooltip content={<XPTooltip />} cursor={{ fill: "rgba(82,183,136,0.08)", radius: 8 }} />
                <Bar dataKey="xp" radius={[6, 6, 0, 0]}>
                  {XP_DATA.map((entry, i) => (
                    <Cell key={i} fill={entry.xp === MAX_XP ? "#2d7a4f" : "#8fcc9e"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>

            <div className="flex items-center justify-between mt-3 pt-3 border-t border-[#d8f3dc]/50 dark:border-[#163f28]/50">
              <div className="text-center">
                <p className="text-xs text-[#5a7a68] dark:text-[#8fcc9e]">Total semana</p>
                <p className="font-bold text-[#2d7a4f] dark:text-[#52b788]">750 XP</p>
              </div>
              <div className="text-center">
                <p className="text-xs text-[#5a7a68] dark:text-[#8fcc9e]">Mejor día</p>
                <p className="font-bold text-[#2d7a4f] dark:text-[#52b788]">Mié · 200 XP</p>
              </div>
              <div className="text-center">
                <p className="text-xs text-[#5a7a68] dark:text-[#8fcc9e]">Promedio/día</p>
                <p className="font-bold text-[#2d7a4f] dark:text-[#52b788]">107 XP</p>
              </div>
            </div>
          </GlassCard>
        </motion.div>

        {/* Equipped items */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }}>
          <h2 className="text-xl font-bold text-[#0f2e1f] dark:text-[#d8f3dc] mb-4">Equipado</h2>
          <div className="space-y-3">
            <GlassCard className="p-4">
              <div className="flex items-center gap-3">
                <span className="text-4xl">{ALL_AVATARS[equippedAvatar].emoji}</span>
                <div>
                  <h3 className="font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">{ALL_AVATARS[equippedAvatar].name}</h3>
                  <p className="text-xs text-[#5a7a68] dark:text-[#8fcc9e]">Avatar</p>
                </div>
              </div>
            </GlassCard>
            <motion.div whileTap={{ scale: 0.98 }}>
              <GlassCard className="p-4 cursor-pointer hover:bg-white/60 dark:hover:bg-white/10 transition-colors" onClick={() => setShowPetSheet(true)}>
                <div className="flex items-center gap-3">
                  <motion.span key={equippedPet} initial={{ scale: 0.6, rotate: -15 }} animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: "spring", stiffness: 280, damping: 14 }} className="text-4xl">
                    {ALL_PETS[equippedPet].emoji}
                  </motion.span>
                  <div className="flex-1">
                    <h3 className="font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">{ALL_PETS[equippedPet].name}</h3>
                    <p className="text-xs text-[#5a7a68] dark:text-[#8fcc9e]">Mascota · Toca para cambiar</p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[#5a7a68] dark:text-[#8fcc9e]" />
                </div>
              </GlassCard>
            </motion.div>
            <motion.div whileTap={{ scale: 0.98 }}>
              <GlassCard className="p-4 cursor-pointer hover:bg-white/60 dark:hover:bg-white/10 transition-colors" onClick={() => setShowTitleSheet(true)}>
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{ALL_TITLES[equippedTitle]?.emoji || "💚"}</span>
                  <div className="flex-1">
                    <h3 className="font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">{ALL_TITLES[equippedTitle]?.name || "Alma Verde"}</h3>
                    <p className="text-xs text-[#5a7a68] dark:text-[#8fcc9e]">Título · Toca para cambiar</p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[#5a7a68] dark:text-[#8fcc9e]" />
                </div>
              </GlassCard>
            </motion.div>
          </div>
        </motion.div>

        {/* Shop button */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.65 }}>
          <Button onClick={() => navigate("/app/shop")}
            className="w-full h-14 rounded-xl bg-gradient-to-r from-[#2d7a4f] to-[#52b788] hover:from-[#1f5a38] hover:to-[#2d7a4f] text-white shadow-lg">
            <ShoppingBag className="mr-2 h-5 w-5" />
            Ir a la Tienda
          </Button>
        </motion.div>

        {/* Achievements / Insignias */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.72 }}>
          <GlassCard className="p-6">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-1.5">
                <h3 className="font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">Insignias y Logros</h3>
                <EcoTooltip
                  title="Insignias Ecológicas"
                  position="top"
                  align="start"
                  icon="info"
                  size={15}
                  content="Desbloqueas insignias conmemorativas al alcanzar hitos: tu primer reciclaje, rutas sombreadas, validaciones comunitarias y nivel de maestría."
                />
              </div>
              <span className="text-xs text-[#52b788] font-bold">5 / 6 Desbloqueados</span>
            </div>
            <p className="text-xs text-[#5a7a68] dark:text-[#8fcc9e] mb-4">Toca cualquier insignia para celebrar tu logro y ver detalles.</p>
            <div className="grid grid-cols-3 gap-3">
              {BADGES_LIST.map((badge, i) => {
                const isAnimating = animatingBadgeId === badge.id;
                return (
                  <motion.div
                    key={badge.id}
                    initial={{ opacity: 0, scale: 0.8, y: 10 }}
                    animate={
                      isAnimating
                        ? badge.unlocked
                          ? { scale: [1, 1.18, 0.92, 1.06, 1], rotate: [0, -8, 8, -4, 0] }
                          : { x: [0, -8, 8, -6, 6, -3, 3, 0] }
                        : { opacity: 1, scale: 1, y: 0, x: 0 }
                    }
                    transition={
                      isAnimating
                        ? { duration: 0.45, ease: "easeInOut" }
                        : { delay: 0.75 + i * 0.08, type: "spring", stiffness: 260, damping: 20 }
                    }
                    whileHover={{ scale: 1.05, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => {
                      setAnimatingBadgeId(badge.id);
                      setTimeout(() => setAnimatingBadgeId(null), 550);
                      setSelectedBadge(badge);
                      if (badge.unlocked) {
                        triggerHapticSuccess();
                      } else {
                        triggerHapticImpact();
                      }
                    }}
                    className={`p-3 rounded-2xl border flex flex-col items-center text-center cursor-pointer select-none relative overflow-hidden ${
                      badge.unlocked
                        ? "bg-gradient-to-br from-[#2d7a4f]/20 via-[#52b788]/15 to-[#ffd700]/10 border-[#52b788]/40 shadow-sm hover:shadow-md hover:border-[#52b788]"
                        : "bg-white/30 dark:bg-white/5 border-white/20 opacity-60 grayscale hover:opacity-80"
                    }`}
                  >
                    {badge.unlocked && (
                      <div className="absolute -top-6 -right-6 w-12 h-12 bg-amber-400/20 rounded-full blur-xl pointer-events-none" />
                    )}

                    <motion.span
                      className="text-3xl mb-1.5 inline-block drop-shadow-sm"
                      animate={isAnimating && badge.unlocked ? { scale: [1, 1.3, 1] } : {}}
                      transition={{ duration: 0.35 }}
                    >
                      {badge.emoji}
                    </motion.span>

                    <div className="h-8 flex items-center justify-center mb-1">
                      <p className="text-xs font-bold text-[#0f2e1f] dark:text-[#d8f3dc] leading-tight line-clamp-2 text-center">
                        {badge.title}
                      </p>
                    </div>

                    <span
                      className={`text-[9px] font-semibold px-2 py-0.5 rounded-full flex items-center gap-1 ${
                        badge.unlocked
                          ? "bg-[#52b788]/20 text-[#2d7a4f] dark:text-[#52b788]"
                          : "bg-gray-500/20 text-gray-400 dark:text-gray-400"
                      }`}
                    >
                      {badge.unlocked ? (
                        <>
                          <Check className="w-2.5 h-2.5 inline" /> Desbloqueada
                        </>
                      ) : (
                        <>
                          <Lock className="w-2.5 h-2.5 inline" /> Bloqueada
                        </>
                      )}
                    </span>
                  </motion.div>
                );
              })}
            </div>
          </GlassCard>
        </motion.div>

      </div>

      {/* ── Pet Selector Sheet ── */}
      {showPetSheet && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 z-50 flex items-end justify-center"
          onClick={() => setShowPetSheet(false)}>
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
          <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md bg-white dark:bg-[#0f2e1f] rounded-t-3xl shadow-2xl flex flex-col max-h-[85vh] overflow-hidden">
            <div className="flex justify-center pt-3 pb-1 flex-shrink-0">
              <div className="w-10 h-1.5 rounded-full bg-[#d8f3dc] dark:bg-[#163f28]" />
            </div>
            <div className="px-6 pt-3 pb-4 border-b border-[#d8f3dc] dark:border-[#163f28] flex-shrink-0">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">Mis Mascotas</h3>
                  <p className="text-sm text-[#5a7a68] dark:text-[#8fcc9e] mt-0.5">{ownedPetsList.length} de {Object.keys(ALL_PETS).length} desbloqueadas</p>
                </div>
                <button onClick={() => setShowPetSheet(false)} className="w-8 h-8 rounded-full bg-[#f0fdf4] dark:bg-[#163f28] flex items-center justify-center">
                  <X className="h-4 w-4 text-[#5a7a68] dark:text-[#8fcc9e]" />
                </button>
              </div>
            </div>
            <div className="px-6 py-4 space-y-3 flex-1 overflow-y-auto overscroll-contain">
              {(Object.entries(ALL_PETS) as [PetKey, typeof ALL_PETS[PetKey]][]).map(([key, pet], i) => {
                const isOwned = ownedPetsList.includes(key);
                const isEquipped = equippedPet === key;
                return (
                  <motion.div key={key} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.04, type: "spring", stiffness: 240 }}>
                    <div
                      onClick={() => {
                        if (isOwned) {
                          equipPet(key);
                        } else {
                          setShowPetSheet(false);
                          navigate("/app/shop");
                          toast.info(`La mascota ${pet.name} se adquiere en la Tienda.`);
                        }
                      }}
                      className={`w-full flex items-center gap-4 p-4 rounded-2xl transition-all text-left cursor-pointer ${
                        isEquipped ? "bg-gradient-to-r from-[#2d7a4f]/15 to-[#52b788]/10 border-2 border-[#52b788]/50"
                        : isOwned ? "bg-[#f0fdf4] dark:bg-[#163f28] hover:bg-[#d8f3dc] dark:hover:bg-[#1f5a38] border border-[#52b788]/20"
                        : "bg-[#f8f8f8] dark:bg-[#0a1f14] opacity-60 hover:opacity-80"}`}
                    >
                      <motion.div animate={isEquipped ? { y: [0, -4, 0] } : {}} transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
                        className={`w-14 h-14 rounded-2xl flex items-center justify-center text-3xl flex-shrink-0 shadow-sm ${
                          isEquipped ? "bg-gradient-to-br from-[#2d7a4f] to-[#52b788]" : isOwned ? "bg-white dark:bg-[#0f2e1f]" : "bg-[#e8e8e8] dark:bg-[#0f2e1f]"}`}>
                        {pet.emoji}
                      </motion.div>
                      <div className="flex-1 min-w-0">
                        <p className={`font-bold ${isEquipped ? "text-[#2d7a4f] dark:text-[#52b788]" : "text-[#0f2e1f] dark:text-[#d8f3dc]"}`}>{pet.name}</p>
                        <p className="text-xs text-[#5a7a68] dark:text-[#8fcc9e] mt-0.5">{pet.description}</p>
                      </div>
                      <div className="flex-shrink-0">
                        {isEquipped ? (
                          <span className="flex items-center gap-1 text-xs font-bold text-[#2d7a4f] dark:text-[#52b788] bg-[#52b788]/15 px-2.5 py-1 rounded-full">
                            <Check className="h-3 w-3" /> Equipada
                          </span>
                        ) : isOwned ? (
                          <span className="text-xs font-bold text-[#2d7a4f] dark:text-[#52b788] bg-[#52b788]/20 border border-[#52b788]/40 px-3 py-1 rounded-full">
                            Equipar
                          </span>
                        ) : (
                          <span className="text-xs text-[#5a7a68] dark:text-[#8fcc9e]">🔒 Tienda</span>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
            <div className="px-6 py-3 border-t border-[#d8f3dc] dark:border-[#163f28] flex-shrink-0 bg-white dark:bg-[#0f2e1f]">
              <button onClick={() => { setShowPetSheet(false); navigate("/app/shop"); }}
                className="w-full py-3 rounded-2xl border-2 border-dashed border-[#52b788]/40 text-sm text-[#52b788] font-semibold hover:border-[#52b788] hover:bg-[#52b788]/5 transition-all">
                🛍️ Conseguir más mascotas en la Tienda
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}

      {/* ── Title Selector Sheet ── */}
      {showTitleSheet && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 z-50 flex items-end justify-center"
          onClick={() => setShowTitleSheet(false)}>
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
          <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md bg-white dark:bg-[#0f2e1f] rounded-t-3xl shadow-2xl flex flex-col max-h-[85vh] overflow-hidden">
            <div className="flex justify-center pt-3 pb-1 flex-shrink-0">
              <div className="w-10 h-1.5 rounded-full bg-[#d8f3dc] dark:bg-[#163f28]" />
            </div>
            <div className="px-6 pt-3 pb-4 border-b border-[#d8f3dc] dark:border-[#163f28] flex-shrink-0">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">Mis Títulos</h3>
                  <p className="text-sm text-[#5a7a68] dark:text-[#8fcc9e] mt-0.5">{ownedTitlesList.length} de {Object.keys(ALL_TITLES).length} desbloqueados</p>
                </div>
                <button onClick={() => setShowTitleSheet(false)} className="w-8 h-8 rounded-full bg-[#f0fdf4] dark:bg-[#163f28] flex items-center justify-center">
                  <X className="h-4 w-4 text-[#5a7a68] dark:text-[#8fcc9e]" />
                </button>
              </div>
            </div>
            <div className="px-6 py-4 space-y-3 flex-1 overflow-y-auto overscroll-contain">
              {(Object.entries(ALL_TITLES) as [TitleKey, typeof ALL_TITLES[TitleKey]][]).map(([key, titleObj], i) => {
                const isOwned = ownedTitlesList.includes(key);
                const isEquipped = equippedTitle === key;
                return (
                  <motion.div key={key} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.04, type: "spring", stiffness: 240 }}>
                    <div
                      onClick={() => {
                        if (isOwned) {
                          equipTitle(key);
                        } else {
                          setShowTitleSheet(false);
                          navigate("/app/shop");
                          toast.info(`El título ${titleObj.name} se adquiere en la Tienda.`);
                        }
                      }}
                      className={`w-full flex items-center gap-4 p-4 rounded-2xl transition-all text-left cursor-pointer ${
                        isEquipped ? "bg-gradient-to-r from-[#2d7a4f]/15 to-[#52b788]/10 border-2 border-[#52b788]/50"
                        : isOwned ? "bg-[#f0fdf4] dark:bg-[#163f28] hover:bg-[#d8f3dc] dark:hover:bg-[#1f5a38] border border-[#52b788]/20"
                        : "bg-[#f8f8f8] dark:bg-[#0a1f14] opacity-60 hover:opacity-80"}`}
                    >
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0 shadow-sm ${
                        isEquipped ? "bg-gradient-to-br from-[#2d7a4f] to-[#52b788]" : isOwned ? "bg-white dark:bg-[#0f2e1f]" : "bg-[#e8e8e8] dark:bg-[#0f2e1f]"}`}>
                        {titleObj.emoji}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={`font-bold ${isEquipped ? "text-[#2d7a4f] dark:text-[#52b788]" : "text-[#0f2e1f] dark:text-[#d8f3dc]"}`}>{titleObj.name}</p>
                        <p className="text-xs text-[#5a7a68] dark:text-[#8fcc9e] mt-0.5">{titleObj.description}</p>
                      </div>
                      <div className="flex-shrink-0">
                        {isEquipped ? (
                          <span className="flex items-center gap-1 text-xs font-bold text-[#2d7a4f] dark:text-[#52b788] bg-[#52b788]/15 px-2.5 py-1 rounded-full">
                            <Check className="h-3 w-3" /> Equipado
                          </span>
                        ) : isOwned ? (
                          <span className="text-xs font-bold text-[#2d7a4f] dark:text-[#52b788] bg-[#52b788]/20 border border-[#52b788]/40 px-3 py-1 rounded-full">
                            Equipar
                          </span>
                        ) : (
                          <span className="text-xs text-[#5a7a68] dark:text-[#8fcc9e]">🔒 Tienda</span>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
            <div className="px-6 py-3 border-t border-[#d8f3dc] dark:border-[#163f28] flex-shrink-0 bg-white dark:bg-[#0f2e1f]">
              <button onClick={() => { setShowTitleSheet(false); navigate("/app/shop"); }}
                className="w-full py-3 rounded-2xl border-2 border-dashed border-[#52b788]/40 text-sm text-[#52b788] font-semibold hover:border-[#52b788] hover:bg-[#52b788]/5 transition-all">
                🛍️ Conseguir más títulos en la Tienda
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}

      {/* ── University Selector Sheet ── */}
      {showUniversitySheet && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 z-50 flex items-end justify-center"
          onClick={() => setShowUniversitySheet(false)}>
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
          <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md bg-white dark:bg-[#0f2e1f] rounded-t-3xl shadow-2xl flex flex-col max-h-[85vh] overflow-hidden">
            <div className="flex justify-center pt-3 pb-1 flex-shrink-0">
              <div className="w-10 h-1.5 rounded-full bg-[#d8f3dc] dark:bg-[#163f28]" />
            </div>
            <div className="px-6 pt-3 pb-4 border-b border-[#d8f3dc] dark:border-[#163f28] flex-shrink-0">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-[#0f2e1f] dark:text-[#d8f3dc] flex items-center gap-2">
                    <GraduationCap className="h-5 w-5 text-[#2d7a4f] dark:text-[#52b788]" />
                    Universidad en Maracaibo
                  </h3>
                  <p className="text-xs text-[#5a7a68] dark:text-[#8fcc9e] mt-0.5">
                    Elige tu campus para adaptar los mapas y zonas de reciclaje
                  </p>
                </div>
                <button onClick={() => setShowUniversitySheet(false)} className="w-8 h-8 rounded-full bg-[#f0fdf4] dark:bg-[#163f28] flex items-center justify-center">
                  <X className="h-4 w-4 text-[#5a7a68] dark:text-[#8fcc9e]" />
                </button>
              </div>
            </div>
            <div className="px-6 py-4 space-y-3 flex-1 overflow-y-auto overscroll-contain">
              {MARACAIBO_UNIVERSITIES.map((uni, i) => {
                const isSelected = userUniversity.code === uni.code;
                return (
                  <motion.div key={uni.code} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.03, type: "spring", stiffness: 240 }}>
                    <div
                      onClick={() => changeUniversity(uni.code)}
                      className={`w-full flex items-center gap-3.5 p-3.5 rounded-2xl transition-all text-left cursor-pointer ${
                        isSelected
                          ? "bg-gradient-to-r from-[#2d7a4f]/15 to-[#52b788]/10 border-2 border-[#52b788]/60 shadow-sm"
                          : "bg-[#f0fdf4] dark:bg-[#163f28] hover:bg-[#d8f3dc] dark:hover:bg-[#1f5a38] border border-[#52b788]/20"
                      }`}
                    >
                      <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0 bg-white dark:bg-[#0f2e1f] shadow-xs">
                        {uni.emoji}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className={`font-bold text-sm ${isSelected ? "text-[#2d7a4f] dark:text-[#52b788]" : "text-[#0f2e1f] dark:text-[#d8f3dc]"}`}>
                            {uni.shortName}
                          </p>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#52b788]/20 text-[#2d7a4f] dark:text-[#52b788]">
                            {uni.badge}
                          </span>
                        </div>
                        <p className="text-xs text-[#5a7a68] dark:text-[#8fcc9e] truncate mt-0.5">
                          {uni.campusName}
                        </p>
                        <p className="text-[11px] text-[#5a7a68]/80 dark:text-[#8fcc9e]/80 truncate">
                          📍 {uni.address}
                        </p>
                      </div>
                      <div className="flex-shrink-0">
                        {isSelected ? (
                          <span className="flex items-center gap-1 text-xs font-bold text-[#2d7a4f] dark:text-[#52b788] bg-[#52b788]/20 px-2.5 py-1 rounded-full">
                            <Check className="h-3 w-3" /> Asignada
                          </span>
                        ) : (
                          <span className="text-xs font-semibold text-[#2d7a4f] dark:text-[#52b788] bg-white/70 dark:bg-white/10 px-2.5 py-1 rounded-full border border-[#52b788]/30">
                            Elegir
                          </span>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
            <div className="px-6 py-3 border-t border-[#d8f3dc] dark:border-[#163f28] flex-shrink-0 bg-white dark:bg-[#0f2e1f] text-center">
              <p className="text-xs text-[#5a7a68] dark:text-[#8fcc9e]">
                🌱 BioCampus adapta automáticamente mapas y rutas a tu universidad
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}

      {/* ── Certificado Ecológico Digital Modal ── */}
      {showCertModal && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          onClick={() => setShowCertModal(false)}
        >
          <div className="absolute inset-0 bg-black/60 backdrop-blur-md" />
          <motion.div
            initial={{ scale: 0.88, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.88, y: 20 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-sm bg-gradient-to-br from-[#081a11] via-[#0f2e1f] to-[#163f28] rounded-3xl p-6 shadow-2xl border border-[#52b788]/40 text-center overflow-hidden"
          >
            {/* Background glowing pattern */}
            <div className="absolute -top-12 -right-12 w-32 h-32 bg-[#52b788]/20 rounded-full blur-2xl pointer-events-none" />

            <button
              onClick={() => setShowCertModal(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white/80 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#52b788]/20 border border-[#52b788]/40 text-[#52b788] text-[10px] font-bold tracking-widest uppercase mb-3">
              🌿 BioCampus {userUniversity.shortName} · Credencial Digital
            </div>

            <div className="w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br from-[#2d7a4f] to-[#52b788] flex items-center justify-center text-5xl shadow-xl border-2 border-white/20 mb-3 overflow-hidden">
              {customImage ? (
                <img src={customImage} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                <span>{ALL_AVATARS[equippedAvatar].emoji}</span>
              )}
            </div>

            <h3 className="text-xl font-extrabold text-white">{displayName}</h3>
            <p className="text-xs font-bold text-[#ffd700] mt-0.5">
              🏆 {ALL_TITLES[equippedTitle]?.name || "Alma Verde"}
            </p>
            <p className="text-[11px] font-semibold text-[#8fcc9e] mt-1 flex items-center justify-center gap-1">
              <span>{userUniversity.emoji}</span>
              <span>{userUniversity.name}</span>
            </p>

            <div className="grid grid-cols-3 gap-2 my-4 p-3 rounded-2xl bg-white/5 border border-white/10 text-center">
              <div>
                <p className="text-base font-extrabold text-[#52b788]">{Math.max(1, Math.floor(userPoints / 100))}</p>
                <p className="text-[9px] text-[#8fcc9e] uppercase font-bold">Nivel</p>
              </div>
              <div>
                <p className="text-base font-extrabold text-[#52b788]">{userPoints}</p>
                <p className="text-[9px] text-[#8fcc9e] uppercase font-bold">XP Total</p>
              </div>
              <div>
                <p className="text-base font-extrabold text-[#52b788]">{Math.round(userKg)}</p>
                <p className="text-[9px] text-[#8fcc9e] uppercase font-bold">Cantidad Reciclada</p>
              </div>
            </div>

            {/* QR verification code */}
            <div className="bg-white p-2.5 rounded-2xl inline-block my-1 shadow-inner">
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${encodeURIComponent(
                  `BioCampus-Verify:${displayName}:${userUniversity.shortName}:${userPoints}XP`
                )}`}
                alt="Validación QR"
                className="w-24 h-24"
              />
            </div>
            <p className="text-[10px] text-[#8fcc9e] mt-1 font-mono">ID de Verificación Ecológica · {userUniversity.shortName}</p>

            <button
              onClick={() => {
                triggerHapticSuccess();
                navigator.clipboard.writeText(
                  `🌱 ¡Soy ${displayName} de ${userUniversity.shortName} (${userUniversity.campusName}) en BioCampus Maracaibo! Mi cantidad reciclada es de ${Math.round(userKg)}kg en el campus y he acumulado ${userPoints}XP (Nivel ${Math.max(
                    1,
                    Math.floor(userPoints / 100)
                  )}). ¡Cuidemos juntos el ambiente de nuestra universidad!`
                );
                toast.success("¡Credencial copiada al portapapeles! 📋");
              }}
              className="mt-4 w-full py-3 rounded-2xl bg-gradient-to-r from-[#2d7a4f] to-[#52b788] text-white font-bold text-xs shadow-lg hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Copiar y Compartir Logro 🚀</span>
            </button>
          </motion.div>
        </motion.div>
      )}

      {/* ── Badge Detail Modal ── */}
      <AnimatePresence>
        {selectedBadge && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            onClick={() => setSelectedBadge(null)}
          >
            <motion.div
              initial={{ scale: 0.85, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.85, opacity: 0, y: 20 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-3xl bg-white dark:bg-[#0f2e1f] border border-[#52b788]/30 p-6 shadow-2xl text-center relative overflow-hidden"
            >
              {/* Radial Glow */}
              <div
                className={`absolute top-0 left-1/2 -translate-x-1/2 w-48 h-48 rounded-full blur-3xl -z-10 ${
                  selectedBadge.unlocked ? "bg-amber-400/25 dark:bg-[#52b788]/25" : "bg-gray-400/15"
                }`}
              />

              <button
                onClick={() => setSelectedBadge(null)}
                className="absolute top-4 right-4 p-1.5 rounded-full bg-gray-100 dark:bg-white/10 text-gray-500 hover:text-gray-700 dark:text-gray-300"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Badge Icon Circle */}
              <div className="relative mx-auto w-24 h-24 mb-4 flex items-center justify-center">
                <motion.div
                  initial={{ scale: 0, rotate: -30 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: "spring", stiffness: 280, damping: 18 }}
                  className={`w-full h-full rounded-full flex items-center justify-center border-4 text-5xl shadow-xl ${
                    selectedBadge.unlocked
                      ? "bg-gradient-to-br from-amber-100 via-emerald-100 to-emerald-200 dark:from-[#2d7a4f]/50 dark:to-[#52b788]/30 border-amber-400 dark:border-[#52b788]"
                      : "bg-gray-100 dark:bg-white/5 border-gray-300 dark:border-gray-700 grayscale opacity-70"
                  }`}
                >
                  {selectedBadge.emoji}
                </motion.div>
                {selectedBadge.unlocked && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.2, type: "spring" }}
                    className="absolute -bottom-1 -right-1 bg-amber-400 text-amber-950 p-1.5 rounded-full shadow-lg"
                  >
                    <Sparkles className="w-4 h-4 fill-amber-950" />
                  </motion.div>
                )}
              </div>

              {/* Title & Badge Status */}
              <h3 className="text-xl font-extrabold text-[#0f2e1f] dark:text-[#d8f3dc] mb-1">
                {selectedBadge.title}
              </h3>

              <div className="flex items-center justify-center gap-2 mb-4">
                <span
                  className={`text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1.5 ${
                    selectedBadge.unlocked
                      ? "bg-[#52b788]/20 text-[#2d7a4f] dark:text-[#52b788] border border-[#52b788]/30"
                      : "bg-gray-200 dark:bg-white/10 text-gray-500 dark:text-gray-400"
                  }`}
                >
                  {selectedBadge.unlocked ? (
                    <>
                      <Award className="w-3.5 h-3.5 text-amber-500" /> Insignia Desbloqueada
                    </>
                  ) : (
                    <>
                      <Lock className="w-3.5 h-3.5 text-gray-400" /> Insignia Bloqueada
                    </>
                  )}
                </span>
              </div>

              {/* Description */}
              <p className="text-sm text-[#5a7a68] dark:text-[#8fcc9e] mb-6 leading-relaxed bg-black/5 dark:bg-white/5 p-3.5 rounded-2xl border border-black/5 dark:border-white/5">
                {selectedBadge.description}
              </p>

              {/* Button */}
              {selectedBadge.unlocked ? (
                <div className="space-y-2 w-full">
                  <Button
                    onClick={() => {
                      triggerBadgeConfetti();
                      triggerHapticSuccess();
                      playSuccessSound();
                      toast.success(`🎉 ¡Celebrando ${selectedBadge.title}!`, { id: `badge-celebration-${selectedBadge.id}` });
                      setSelectedBadge(null);
                    }}
                    className="w-full h-12 rounded-xl bg-gradient-to-r from-[#2d7a4f] to-[#52b788] hover:from-[#1f5a38] hover:to-[#2d7a4f] text-white font-bold shadow-lg shadow-[#52b788]/25 active:scale-[0.98] transition-all"
                  >
                    <Sparkles className="mr-2 h-4 w-4" />
                    ¡Celebrar Logro! 🎉
                  </Button>
                  <button
                    type="button"
                    onClick={() => setSelectedBadge(null)}
                    className="w-full py-1.5 text-xs font-semibold text-[#5a7a68] dark:text-[#8fcc9e] hover:text-[#2d7a4f] dark:hover:text-white transition-colors"
                  >
                    Cerrar
                  </button>
                </div>
              ) : (
                <Button
                  onClick={() => setSelectedBadge(null)}
                  variant="outline"
                  className="w-full h-12 rounded-xl border-[#52b788]/40 text-[#2d7a4f] dark:text-[#52b788] font-bold active:scale-[0.98] transition-all"
                >
                  Entendido
                </Button>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </>
  );
}



