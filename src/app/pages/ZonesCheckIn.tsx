import { useState } from "react";
import { GlassCard } from "../components/GlassCard";
import { ActionBtn } from "../components/ActionBtn";
import { QRScannerModal } from "../components/QRScannerModal";
import { motion } from "motion/react";
import { QrCode, MapPin, CheckCircle2, Clock } from "lucide-react";
import { toast } from "sonner";
import { supabase, recordLifetimeXp } from "../../lib/supabase";
import { incrementQuestProgress } from "../../lib/quests";
import { EcoTooltip } from "../components/EcoTooltip";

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
    description: "Laboratorios de Ciencias",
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
    description: "Área verde principal",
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
    description: "Zona de alimentación y descanso",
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
  const [zones, setZones] = useState<Zone[]>(initialZones);
  const [showQR, setShowQR] = useState<string | null>(null);

  const handleCheckIn = async (inputCodeOrId: string) => {
    const isBioCampusCode = inputCodeOrId.startsWith("BIOCAMPUS:") || zones.some((z) => z.id === inputCodeOrId);
    if (!isBioCampusCode) {
      toast.error("❌ Código QR no válido", {
        description: "Por favor escanea un código QR de BioCampus URBE.",
      });
      setShowQR(null);
      return;
    }

    const cleanId = inputCodeOrId.replace("BIOCAMPUS:ZONE:", "").replace("BIOCAMPUS:RECYCLE:", "").replace("BIOCAMPUS:GREEN:", "").trim();
    const expectedZone = zones.find((z) => z.id === showQR);
    const scannedZone = zones.find((z) => z.id === cleanId || z.id === inputCodeOrId);

    if (expectedZone && scannedZone && scannedZone.id !== expectedZone.id) {
      toast.error(`❌ QR equivocado`, {
        description: `Escaneaste el QR de "${scannedZone.name}", pero estabas en "${expectedZone.name}".`,
      });
      setShowQR(null);
      return;
    }

    if (expectedZone && !scannedZone) {
      toast.error("❌ Código QR no corresponde a esta zona", {
        description: `El código escaneado no es válido para ${expectedZone.name}.`,
      });
      setShowQR(null);
      return;
    }

    const targetZone = scannedZone || expectedZone;
    if (!targetZone) {
      toast.error("❌ Zona no encontrada.");
      setShowQR(null);
      return;
    }

    if (targetZone.checkedIn) {
      toast.info(`ℹ️ Ya realizaste el check-in en ${targetZone.name}`, {
        description: "Vuelve a intentarlo cuando expire el tiempo de espera.",
      });
      setShowQR(null);
      return;
    }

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
            await supabase.from("profiles").update({
              points: newPoints,
            }).eq("id", user.id);
          }
        }
      } catch (err) {
        console.error("Error al actualizar puntos de check-in en Supabase:", err);
      }
    }

    setZones((prev) =>
      prev.map((z) => {
        if (z.id === targetZone.id && !z.checkedIn) {
          incrementQuestProgress("checkin");
          toast.success(`¡Check-in exitoso en ${targetZone.name}! 🎉`, {
            description: `Acreditados +${targetZone.xpReward} XP por estar presente en el campus.`,
          });
          return { ...z, checkedIn: true, cooldownMinutes: 60 };
        }
        return z;
      })
    );
    setShowQR(null);
  };


  const totalCheckIns = zones.filter((z) => z.checkedIn).length;

  return (
    <div className="space-y-5">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-2">
          <h1 className="text-3xl font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">
            Zonas del Campus 📍
          </h1>
          <EcoTooltip
            title="Check-in por QR en URBE"
            position="bottom"
            icon="info"
            content="Encuentra y escanea los códigos QR ubicados en los distintos bloques y áreas verdes de la universidad para sumar puntos XP por tu visita ecológica."
          />
        </div>
        <p className="text-[#5a7a68] dark:text-[#8fcc9e] mt-1">
          Haz check-in para ganar XP por presencia
        </p>
      </motion.div>

      {/* Progress summary */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
      >
        <GlassCard className="p-5 bg-gradient-to-br from-[#2d7a4f]/10 to-[#52b788]/10">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#5a7a68] dark:text-[#8fcc9e]">Zonas visitadas hoy</p>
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
                />
              ))}
            </div>
          </div>
        </GlassCard>
      </motion.div>

      {/* QR Scanner Modal with live camera */}
      {showQR && (
        <QRScannerModal
          zoneId={showQR}
          zoneName={zones.find((z) => z.id === showQR)?.name}
          onScanSuccess={(decodedText) => handleCheckIn(decodedText)}
          onClose={() => setShowQR(null)}
        />
      )}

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
              className={`p-5 ${
                zone.checkedIn ? "opacity-75" : ""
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
                      {zone.activeUsers} activos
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
                      <span className="text-[9px] text-[#52b788] font-semibold">Listo</span>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-1">
                      <ActionBtn
                        variant="primary"
                        onClick={() => setShowQR(zone.id)}
                        className="px-3 py-2 text-xs"
                      >
                        <QrCode className="h-4 w-4" />
                      </ActionBtn>
                      <span className="text-[9px] text-[#5a7a68] dark:text-[#8fcc9e]">
                        Check-in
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
