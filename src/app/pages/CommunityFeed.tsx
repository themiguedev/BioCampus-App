import { useState } from "react";
import { GlassCard } from "../components/GlassCard";
import { ActionBtn } from "../components/ActionBtn";
import { motion } from "motion/react";
import { CheckCircle2, Flame, Plus } from "lucide-react";
import { toast } from "sonner";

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
}

const CATEGORY_META = {
  reciclar: { emoji: "♻️", color: "from-[#52b788] to-[#2d7a4f]", label: "Reciclaje" },
  regar: { emoji: "💧", color: "from-[#60b4d0] to-[#2d7a8a]", label: "Riego" },
  limpiar: { emoji: "🧹", color: "from-[#8fcc9e] to-[#52b788]", label: "Limpieza" },
  otro: { emoji: "🌿", color: "from-[#b7e4c7] to-[#8fcc9e]", label: "Acción Verde" },
};

const initialReports: Report[] = [
  {
    id: "1",
    author: "María González",
    avatar: "🦊",
    role: "Estudiante · Ingeniería",
    location: "Bloque G",
    text: "La papelera de reciclaje del Bloque G está llena. ¡Necesita vaciado urgente para mantener el orden!",
    timeAgo: "hace 5 min",
    category: "reciclar",
    xpReward: 25,
    validations: 4,
    validated: false,
  },
  {
    id: "2",
    author: "Carlos Ramírez",
    avatar: "🐺",
    role: "Docente · Sistemas",
    location: "Jardín Central",
    text: "Regué las plantas del jardín central esta mañana. El naranjo está floreciendo bien esta semana 🌸",
    timeAgo: "hace 18 min",
    category: "regar",
    xpReward: 30,
    validations: 7,
    validated: false,
  },
  {
    id: "3",
    author: "Ana Martínez",
    avatar: "🦋",
    role: "Estudiante · Arquitectura",
    location: "Cancha Deportiva",
    text: "Limpié la zona de la cancha después del receso. Recogí aproximadamente 2 kg de desechos plásticos.",
    timeAgo: "hace 42 min",
    category: "limpiar",
    xpReward: 40,
    validations: 12,
    validated: false,
  },
  {
    id: "4",
    author: "José López",
    avatar: "🦅",
    role: "Personal · Mantenimiento",
    location: "Biblioteca",
    text: "Instalamos nuevos contenedores diferenciados en la entrada de la biblioteca. Verde para vidrio, azul para papel.",
    timeAgo: "hace 1 h",
    category: "reciclar",
    xpReward: 50,
    validations: 21,
    validated: true,
  },
  {
    id: "5",
    author: "Laura Pérez",
    avatar: "🌺",
    role: "Estudiante · Medicina",
    location: "Cafetería Principal",
    text: "Reporto que los contenedores de la cafetería están sin identificación. Propongo etiquetas con colores.",
    timeAgo: "hace 2 h",
    category: "otro",
    xpReward: 20,
    validations: 9,
    validated: false,
  },
];

export function CommunityFeed() {
  const [reports, setReports] = useState<Report[]>(initialReports);
  const [totalXP, setTotalXP] = useState(0);

  const handleValidate = (id: string) => {
    setReports((prev) =>
      prev.map((r) => {
        if (r.id === id && !r.validated) {
          setTotalXP((xp) => xp + r.xpReward);
          toast.success(`+${r.xpReward} XP ganados por validar`, {
            description: "¡Gracias por verificar esta acción ecológica!",
          });
          return { ...r, validated: true, validations: r.validations + 1 };
        }
        return r;
      })
    );
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">
              Comunidad 🌍
            </h1>
            <p className="text-[#5a7a68] dark:text-[#8fcc9e] mt-1">
              Valida reportes y gana XP
            </p>
          </div>
          {totalXP > 0 && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="flex items-center gap-1 bg-gradient-to-r from-[#ffd700] to-[#f4a800] text-[#0f2e1f] px-3 py-1.5 rounded-full text-sm font-bold shadow-lg"
            >
              <Flame className="h-4 w-4" />
              +{totalXP} XP
            </motion.div>
          )}
        </div>
      </motion.div>

      {/* New report prompt */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <GlassCard className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#52b788] to-[#2d7a4f] flex items-center justify-center text-white text-xl flex-shrink-0">
              🐱
            </div>
            <div className="flex-1 h-10 rounded-xl bg-white/50 dark:bg-white/10 px-4 flex items-center text-sm text-[#5a7a68] dark:text-[#8fcc9e] cursor-pointer hover:bg-white/70 dark:hover:bg-white/15 transition-all">
              Reporta una acción ecológica...
            </div>
            <button className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#2d7a4f] to-[#52b788] flex items-center justify-center shadow-lg text-white flex-shrink-0 active:scale-95 transition-transform">
              <Plus className="h-5 w-5" />
            </button>
          </div>
        </GlassCard>
      </motion.div>

      {/* Feed */}
      <div className="space-y-4">
        {reports.map((report, index) => {
          const meta = CATEGORY_META[report.category];
          return (
            <motion.div
              key={report.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 + index * 0.08 }}
            >
              <GlassCard className="p-5 space-y-4">
                {/* Author row */}
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#8fcc9e] to-[#2d7a4f] flex items-center justify-center text-xl shadow-md flex-shrink-0">
                    {report.avatar}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-[#0f2e1f] dark:text-[#d8f3dc] text-sm truncate">
                      {report.author}
                    </p>
                    <p className="text-xs text-[#5a7a68] dark:text-[#8fcc9e] truncate">
                      {report.role}
                    </p>
                  </div>
                  {/* Category badge */}
                  <div
                    className={`flex items-center gap-1 bg-gradient-to-r ${meta.color} text-white text-[10px] font-semibold px-2.5 py-1 rounded-full shadow-sm flex-shrink-0`}
                  >
                    <span>{meta.emoji}</span>
                    <span>{meta.label}</span>
                  </div>
                </div>

                {/* Location + text */}
                <div>
                  <p className="text-[11px] text-[#52b788] dark:text-[#52b788] font-semibold mb-1.5">
                    📍 {report.location} · {report.timeAgo}
                  </p>
                  <p className="text-sm text-[#0f2e1f] dark:text-[#d8f3dc] leading-relaxed">
                    {report.text}
                  </p>
                </div>

                {/* Footer: validations + button */}
                <div className="flex items-center justify-between pt-1">
                  <div className="flex items-center gap-1.5 text-xs text-[#5a7a68] dark:text-[#8fcc9e]">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#52b788]" />
                    <span>{report.validations} validaciones</span>
                  </div>

                  {/* XP label + validate button */}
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
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Validado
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
    </div>
  );
}
