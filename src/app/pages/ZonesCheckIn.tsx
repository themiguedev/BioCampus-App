import { useState, useEffect, useRef } from "react";
import { GlassCard } from "../components/GlassCard";
import { ActionBtn } from "../components/ActionBtn";
import { BlockRecognitionModal } from "../components/BlockRecognitionModal";
import { motion, AnimatePresence } from "motion/react";
import { Camera, MapPin, CheckCircle2, Clock, Sparkles, Building2 } from "lucide-react";
import { toast } from "sonner";
import { supabase, recordLifetimeXp, cacheProfileLocally } from "../../lib/supabase";
import { incrementQuestProgress } from "../../lib/quests";
import { EcoTooltip } from "../components/EcoTooltip";
import { getUserUniversity, getCampusMapData, UniversityInfo } from "../../lib/universities";
import { PdfExportButton } from "../components/PdfExportButton";

interface Zone {
  id: string;
  name: string;
  emoji: string;
  description: string;
  xpReward: number;
  gradient: string;
  checkedIn: boolean;
  cooldownMinutes: number | null;
  activeUsers: number;
}

const initialZones: Zone[] = [
  {
    id: "bloque-a",
    name: "Bloque A",
    emoji: "🏛️",
    description: "Administración y Rectorado",
    xpReward: 30,
    gradient: "from-[#2d7a4f] to-[#52b788]",
    checkedIn: false,
    cooldownMinutes: null,
    activeUsers: 8,
  },
  {
    id: "bloque-g",
    name: "Bloque G",
    emoji: "🔬",
    description: "Laboratorios de Ciencias e Ingeniería",
    xpReward: 35,
    gradient: "from-[#52b788] to-[#8fcc9e]",
    checkedIn: true,
    cooldownMinutes: 47,
    activeUsers: 14,
  },
  {
    id: "biblioteca",
    name: "Biblioteca",
    emoji: "📚",
    description: "Biblioteca Central URBE",
    xpReward: 25,
    gradient: "from-[#8fcc9e] to-[#b7e4c7]",
    checkedIn: false,
    cooldownMinutes: null,
    activeUsers: 22,
  },
  {
    id: "jardin-central",
    name: "Jardín Central",
    emoji: "🌳",
    description: "Área verde principal y caminerías",
    xpReward: 50,
    gradient: "from-[#1f5a38] to-[#2d7a4f]",
    checkedIn: false,
    cooldownMinutes: null,
    activeUsers: 5,
  },
  {
    id: "cafeteria",
    name: "Cafetería Principal",
    emoji: "☕",
    description: "Zona de descanso y alimentación",
    xpReward: 20,
    gradient: "from-[#cd7f32] to-[#e5a55d]",
    checkedIn: false,
    cooldownMinutes: null,
    activeUsers: 31,
  },
  {
    id: "cancha",
    name: "Cancha Deportiva",
    emoji: "⚽",
    description: "Área deportiva techada",
    xpReward: 30,
    gradient: "from-[#52b788] to-[#2d7a4f]",
    checkedIn: false,
    cooldownMinutes: null,
    activeUsers: 17,
  },
];

export function ZonesCheckIn() {
  const zonesContainerRef = useRef<HTMLDivElement>(null);
  const [userUni, setUserUni] = useState<UniversityInfo>(() => getUserUniversity(null));
  const [zones, setZones] = useState<Zone[]>(() => {
    const uni = getUserUniversity(null);
    return (getCampusMapData(uni.code).zones as Zone[]) || initialZones;
  });

  useEffect(() => {
    const syncUni = () => {
      const current = getUserUniversity(null);
      setUserUni(current);
      const data = getCampusMapData(current.code);
      if (data?.zones) {
        setZones(data.zones as Zone[]);
      }
    };
    window.addEventListener("biocampus_university_changed", syncUni);
    return () => window.removeEventListener("biocampus_university_changed", syncUni);
  }, []);
  const [recognitionModal, setRecognitionModal] = useState<{
    isOpen: boolean;
    zoneId: string | null;
  }>({
    isOpen: false,
    zoneId: null,
  });

  const handleCheckIn = async (zoneId: string) => {
    const targetZone = zones.find((z) => z.id === zoneId);

    if (!targetZone) {
      toast.error("❌ Zona no identificada.", {
        description: "Intenta tomar una nueva foto a la fachada del bloque.",
      });
      setRecognitionModal({ isOpen: false, zoneId: null });
      return;
    }

    if (targetZone.checkedIn) {
      toast.info(`ℹ️ Ya realizaste el check-in en ${targetZone.name}`, {
        description: "Vuelve a intentarlo cuando expire el tiempo de espera.",
      });
      setRecognitionModal({ isOpen: false, zoneId: null });
      return;
    }

    let updatedPoints = false;
    if (import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_URL !== "YOUR_SUPABASE_URL") {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const { data: profile } = await supabase
            .from("profiles")
            .select("points")
            .eq("id", user.id)
            .single();

          if (profile) {
            const newPoints = (profile.points || 0) + targetZone.xpReward;
            recordLifetimeXp(user.id, newPoints);
            localStorage.setItem("biocampus_user_points", String(newPoints));
            cacheProfileLocally({ ...profile, points: newPoints }, user.id);
            await supabase.from("profiles").update({
              points: newPoints,
            }).eq("id", user.id);
            updatedPoints = true;
          }
        }
      } catch (err) {
        console.error("Error al actualizar puntos de check-in en Supabase:", err);
      }
    }

    if (!updatedPoints) {
      const current = parseInt(localStorage.getItem("biocampus_user_points") || "750", 10);
      const newPoints = current + targetZone.xpReward;
      localStorage.setItem("biocampus_user_points", String(newPoints));
      recordLifetimeXp(null, newPoints);
    }

    setZones((prev) =>
      prev.map((z) => {
        if (z.id === targetZone.id && !z.checkedIn) {
          incrementQuestProgress("checkin");
          toast.success(`¡${targetZone.name} reconocido con éxito! 🎉`, {
            description: `Se han acreditado +${targetZone.xpReward} XP por tu presencia ecológica en el campus.`,
          });
          return { ...z, checkedIn: true, cooldownMinutes: 60 };
        }
        return z;
      })
    );

    setRecognitionModal({ isOpen: false, zoneId: null });
  };

  const totalCheckIns = zones.filter((z) => z.checkedIn).length;
  const targetZone = recognitionModal.zoneId
    ? zones.find((z) => z.id === recognitionModal.zoneId)
    : null;

  return (
    <div ref={zonesContainerRef} className="space-y-5">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <h1 className="text-3xl font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">
              Zonas y Bloques 📍
            </h1>
            <EcoTooltip
              title="Reconocimiento Visual de Bloques"
              position="bottom"
              align="start"
              icon="info"
              content={`Toma una foto a la fachada o letrero de cualquier bloque de ${userUni.shortName}. El modelo de visión artificial identificará el edificio y registrará tu check-in ecológico.`}
            />
          </div>

          <PdfExportButton
            targetRef={zonesContainerRef}
            title="Reporte de Presencia y Check-in en Bloques"
            subtitle={`Monitoreo de Espacios del Campus · ${userUni.name}`}
            fileName="Reporte_CheckIn_Bloques"
            metadata={[
              { label: "Universidad", value: userUni.shortName },
              { label: "Bloques Visitados", value: `${totalCheckIns}/${zones.length}` },
              { label: "Puntos Disponibles", value: `+${zones.reduce((s, z) => s + z.xpReward, 0)} XP` },
            ]}
            variant="button"
            size="sm"
            label="Reporte PDF"
          />
        </div>
        <div className="flex items-center gap-2 mt-1.5 flex-wrap">
          <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#52b788]/20 text-[#2d7a4f] dark:text-[#52b788] flex items-center gap-1">
            <span>{userUni.emoji}</span>
            <span>{userUni.shortName}</span>
          </span>
          <span className="text-xs text-[#5a7a68] dark:text-[#8fcc9e]">
            {userUni.campusName}
          </span>
        </div>
        <p className="text-xs text-[#5a7a68] dark:text-[#8fcc9e] mt-1">
          Toma una foto al bloque para que la IA lo reconozca y marque tu presencia
        </p>
      </motion.div>

      {/* Progress summary card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
      >
        <GlassCard className="p-5 bg-gradient-to-br from-[#2d7a4f]/10 to-[#52b788]/10">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#5a7a68] dark:text-[#8fcc9e]">Bloques visitados hoy</p>
              <p className="text-3xl font-bold text-[#0f2e1f] dark:text-[#d8f3dc] mt-0.5">
                {totalCheckIns}{" "}
                <span className="text-base font-normal text-[#5a7a68] dark:text-[#8fcc9e]">
                  / {zones.length}
                </span>
              </p>
            </div>
            <div className="flex gap-1.5">
              {zones.map((z) => (
                <div
                  key={z.id}
                  className={`w-3 h-3 rounded-full transition-all ${
                    z.checkedIn
                      ? "bg-[#52b788] shadow-sm shadow-[#52b788]/50"
                      : "bg-[#d8f3dc] dark:bg-[#163f28]"
                  }`}
                  title={`${z.name}: ${z.checkedIn ? "Visitado" : "Pendiente"}`}
                />
              ))}
            </div>
          </div>
        </GlassCard>
      </motion.div>

      {/* Action banner: Tomar foto libre con IA */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
      >
        <button
          onClick={() => setRecognitionModal({ isOpen: true, zoneId: null })}
          className="w-full p-4 rounded-2xl bg-gradient-to-r from-[#2d7a4f] via-[#388e5d] to-[#52b788] text-white shadow-lg shadow-[#2d7a4f]/25 hover:shadow-xl hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-between group"
        >
          <div className="flex items-center gap-3.5 text-left">
            <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center flex-shrink-0 group-hover:bg-white/30 transition">
              <Camera className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-1.5 font-bold text-base leading-tight">
                Tomar Foto al Bloque
                <Sparkles className="w-4 h-4 text-[#ffd700]" />
              </div>
              <p className="text-xs text-white/80 mt-0.5">
                La cámara reconocerá automáticamente el edificio
              </p>
            </div>
          </div>
          <div className="hidden sm:flex px-3 py-1.5 rounded-lg bg-white/20 text-xs font-semibold backdrop-blur-sm">
            Escanear Fachada
          </div>
        </button>
      </motion.div>

      {/* Modal de Reconocimiento por Foto IA */}
      <AnimatePresence>
        {recognitionModal.isOpen && (
          <BlockRecognitionModal
            targetZoneId={recognitionModal.zoneId}
            targetZoneName={targetZone?.name}
            zones={zones}
            onRecognizeSuccess={(zoneId) => handleCheckIn(zoneId)}
            onClose={() => setRecognitionModal({ isOpen: false, zoneId: null })}
          />
        )}
      </AnimatePresence>

      {/* Zone cards grid */}
      <div className="grid grid-cols-1 gap-4">
        {zones.map((zone, index) => (
          <motion.div
            key={zone.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 + index * 0.07 }}
          >
            <GlassCard
              className={`p-5 transition-opacity ${
                zone.checkedIn ? "opacity-80" : ""
              }`}
            >
              <div className="flex items-center gap-4">
                {/* Zone icon */}
                <div
                  className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${zone.gradient} flex items-center justify-center text-2xl shadow-lg flex-shrink-0`}
                >
                  {zone.emoji}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <h3 className="font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">
                      {zone.name}
                    </h3>
                    {zone.checkedIn && (
                      <CheckCircle2 className="h-4 w-4 text-[#52b788] flex-shrink-0" />
                    )}
                  </div>
                  <p className="text-xs text-[#5a7a68] dark:text-[#8fcc9e] mb-1">
                    {zone.description}
                  </p>
                  <div className="flex items-center gap-3 text-[11px] text-[#5a7a68] dark:text-[#8fcc9e]">
                    <span className="font-bold text-[#ffd700]">+{zone.xpReward} XP</span>
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {zone.activeUsers} en el campus
                    </span>
                    {zone.checkedIn && zone.cooldownMinutes && (
                      <span className="flex items-center gap-1 text-[#52b788]">
                        <Clock className="h-3 w-3" />
                        {zone.cooldownMinutes} min
                      </span>
                    )}
                  </div>
                </div>

                {/* Action */}
                <div className="flex-shrink-0">
                  {zone.checkedIn ? (
                    <div className="flex flex-col items-center gap-1">
                      <div className="w-10 h-10 rounded-xl bg-[#52b788]/20 flex items-center justify-center">
                        <CheckCircle2 className="h-5 w-5 text-[#52b788]" />
                      </div>
                      <span className="text-[9px] text-[#52b788] font-semibold">Marcado</span>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-1">
                      <ActionBtn
                        variant="primary"
                        onClick={() =>
                          setRecognitionModal({ isOpen: true, zoneId: zone.id })
                        }
                        className="px-3 py-2 text-xs flex items-center gap-1.5"
                        title="Tomar foto a este bloque"
                      >
                        <Camera className="h-4 w-4" />
                      </ActionBtn>
                      <span className="text-[9px] text-[#5a7a68] dark:text-[#8fcc9e]">
                        Foto
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </GlassCard>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
