import { useState, useRef } from "react";
import { GlassCard } from "../components/GlassCard";
import { Button } from "../components/ui/button";
import {
  Sparkles, Trophy, Leaf, Droplets, ShoppingBag,
  Camera, Pencil, Check, X, ChevronRight,
} from "lucide-react";
import { motion } from "motion/react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
} from "recharts";

// ── Catalogue ─────────────────────────────────────────────────────────────
const ALL_AVATARS = {
  fox:    { emoji: "🦊", name: "Zorro Guardián" },
  plant:  { emoji: "🌱", name: "Brote Místico" },
  drop:   { emoji: "💧", name: "Gota Pura" },
  owl:    { emoji: "🦉", name: "Búho Sabio" },
  turtle: { emoji: "🐢", name: "Tortuga Eterna" },
} as const;

const ALL_PETS = {
  butterfly: { emoji: "🦋", name: "Mariposa",   description: "Tu compañera inicial" },
  bee:       { emoji: "🐝", name: "Abeja",       description: "Trabajadora incansable" },
  ladybug:   { emoji: "🐞", name: "Mariquita",   description: "Trae buena suerte" },
  firefly:   { emoji: "✨", name: "Luciérnaga",  description: "Brilla en la oscuridad" },
  frog:      { emoji: "🐸", name: "Rana Verde",  description: "Guardiana del agua" },
} as const;

type AvatarKey = keyof typeof ALL_AVATARS;
type PetKey    = keyof typeof ALL_PETS;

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
  const [equippedPet, setEquippedPet]       = useState<PetKey>("butterfly");
  const [equippedTitle]                     = useState("Alma Verde");

  const [displayName, setDisplayName]       = useState("Estudiante BioCampus");
  const [editingName, setEditingName]       = useState(false);
  const [draftName, setDraftName]           = useState(displayName);

  const [showAvatarPicker, setShowAvatarPicker] = useState(false);
  const [showPetSheet, setShowPetSheet]         = useState(false);
  const [xpView, setXpView]                     = useState<"week" | "month">("week");

  const fileInputRef = useRef<HTMLInputElement>(null);

  const stats = [
    { label: "Reciclajes",      value: 145,       icon: Leaf },
    { label: "Plantas Regadas", value: 67,         icon: Droplets },
    { label: "XP Total",        value: "750",      icon: Sparkles },
    { label: "Racha",           value: "12 días",  icon: Trophy },
  ];

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error("La imagen no debe superar 5 MB"); return; }
    setCustomImage(URL.createObjectURL(file));
    toast.success("Foto de perfil actualizada ✓");
  };

  const saveName = () => {
    if (draftName.trim()) setDisplayName(draftName.trim());
    setEditingName(false);
  };

  const equipPet = (key: PetKey) => {
    if (key === equippedPet) { setShowPetSheet(false); return; }
    setEquippedPet(key);
    setShowPetSheet(false);
    toast.success(`${ALL_PETS[key].emoji} ${ALL_PETS[key].name} equipada`);
  };

  return (
    <>
      <div className="space-y-6">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-3xl font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">Mi Perfil</h1>
          <p className="text-[#5a7a68] dark:text-[#8fcc9e] mt-1">Tu identidad ecológica</p>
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
                  <button onClick={() => { setCustomImage(null); toast.success("Foto eliminada"); }}
                    className="flex items-center gap-1.5 text-xs text-[#5a7a68] dark:text-[#8fcc9e] hover:text-red-500 transition-colors">
                    <X className="h-3 w-3" /> Quitar foto
                  </button>
                </motion.div>
              )}

              {showAvatarPicker && !customImage && (
                <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
                  className="mb-4 p-3 rounded-2xl bg-white/40 dark:bg-white/10 backdrop-blur-sm">
                  <p className="text-xs text-center text-[#5a7a68] dark:text-[#8fcc9e] mb-2 font-semibold">Elige un avatar</p>
                  <div className="flex justify-center gap-3 flex-wrap">
                    {(Object.entries(ALL_AVATARS) as [AvatarKey, typeof ALL_AVATARS[AvatarKey]][]).map(([key, av]) => (
                      <button key={key} onClick={() => { setEquippedAvatar(key); setShowAvatarPicker(false); }}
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
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-[#ffd700]/20 to-[#cd7f32]/20 border border-[#ffd700]/30">
                  <Sparkles className="h-4 w-4 text-[#ffd700]" />
                  <span className="font-bold text-[#ffd700]">{equippedTitle}</span>
                </div>
                <p className="text-sm text-[#5a7a68] dark:text-[#8fcc9e] mt-3">Nivel 12 • 750 XP</p>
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
          <GlassCard className="p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">Historial de XP</h3>
                <p className="text-xs text-[#5a7a68] dark:text-[#8fcc9e] mt-0.5">Evolución de puntos ganados</p>
              </div>
              {/* Week / Month toggle */}
              <div className="flex bg-white/50 dark:bg-white/10 rounded-xl p-0.5 text-xs font-semibold">
                {(["week", "month"] as const).map((v) => (
                  <button key={v} onClick={() => setXpView(v)}
                    className={`px-3 py-1.5 rounded-lg transition-all ${xpView === v ? "bg-gradient-to-r from-[#2d7a4f] to-[#52b788] text-white shadow" : "text-[#5a7a68] dark:text-[#8fcc9e]"}`}>
                    {v === "week" ? "7d" : "30d"}
                  </button>
                ))}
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

        {/* Achievements */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.72 }}>
          <GlassCard className="p-6">
            <h3 className="font-bold text-[#0f2e1f] dark:text-[#d8f3dc] mb-4">Logros Recientes</h3>
            <div className="flex gap-3 overflow-x-auto pb-2">
              {["🏆", "🌟", "💚", "♻️", "🌱"].map((emoji, i) => (
                <motion.div key={i} initial={{ opacity: 0, scale: 0, rotate: -15 }} animate={{ opacity: 1, scale: 1, rotate: 0 }}
                  transition={{ delay: 0.75 + i * 0.08, type: "spring", stiffness: 260 }}
                  whileHover={{ scale: 1.15, rotate: 5 }}
                  className="flex-shrink-0 w-16 h-16 rounded-xl bg-gradient-to-br from-[#2d7a4f]/20 to-[#52b788]/20 flex items-center justify-center text-3xl cursor-pointer">
                  {emoji}
                </motion.div>
              ))}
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
            className="relative w-full max-w-md bg-white dark:bg-[#0f2e1f] rounded-t-3xl shadow-2xl pb-8 overflow-hidden">
            <div className="flex justify-center pt-3 pb-1">
              <div className="w-10 h-1.5 rounded-full bg-[#d8f3dc] dark:bg-[#163f28]" />
            </div>
            <div className="px-6 pt-3 pb-5 border-b border-[#d8f3dc] dark:border-[#163f28]">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">Mis Mascotas</h3>
                  <p className="text-sm text-[#5a7a68] dark:text-[#8fcc9e] mt-0.5">{OWNED_PETS.length} de {Object.keys(ALL_PETS).length} desbloqueadas</p>
                </div>
                <button onClick={() => setShowPetSheet(false)} className="w-8 h-8 rounded-full bg-[#f0fdf4] dark:bg-[#163f28] flex items-center justify-center">
                  <X className="h-4 w-4 text-[#5a7a68] dark:text-[#8fcc9e]" />
                </button>
              </div>
            </div>
            <div className="px-6 pt-5 space-y-3">
              {(Object.entries(ALL_PETS) as [PetKey, typeof ALL_PETS[PetKey]][]).map(([key, pet], i) => {
                const isOwned = OWNED_PETS.includes(key);
                const isEquipped = equippedPet === key;
                return (
                  <motion.div key={key} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.06, type: "spring", stiffness: 240 }}>
                    <motion.button whileTap={isOwned ? { scale: 0.97 } : {}} onClick={() => isOwned && equipPet(key)} disabled={!isOwned}
                      className={`w-full flex items-center gap-4 p-4 rounded-2xl transition-all text-left ${
                        isEquipped ? "bg-gradient-to-r from-[#2d7a4f]/15 to-[#52b788]/10 border-2 border-[#52b788]/50"
                        : isOwned ? "bg-[#f0fdf4] dark:bg-[#163f28] hover:bg-[#d8f3dc] dark:hover:bg-[#1f5a38]"
                        : "bg-[#f8f8f8] dark:bg-[#0a1f14] opacity-50 cursor-not-allowed"}`}>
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
                          <span className="text-xs text-[#5a7a68] dark:text-[#8fcc9e] bg-[#f0fdf4] dark:bg-[#163f28] px-2.5 py-1 rounded-full">Equipar</span>
                        ) : (
                          <span className="text-xs text-[#5a7a68] dark:text-[#8fcc9e]">🔒 Tienda</span>
                        )}
                      </div>
                    </motion.button>
                  </motion.div>
                );
              })}
            </div>
            <div className="px-6 pt-5">
              <button onClick={() => { setShowPetSheet(false); navigate("/app/shop"); }}
                className="w-full py-3.5 rounded-2xl border-2 border-dashed border-[#52b788]/40 text-sm text-[#52b788] font-semibold hover:border-[#52b788] hover:bg-[#52b788]/5 transition-all">
                🛍️ Conseguir más mascotas en la Tienda
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </>
  );
}
