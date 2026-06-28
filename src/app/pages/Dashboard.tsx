import { useEffect, useState } from "react";
import { GlassCard } from "../components/GlassCard";
import { useNavigate } from "react-router";
import { Recycle, Trees, Trophy, ShoppingBag, Sparkles, Users, QrCode } from "lucide-react";
import { Progress } from "../components/ui/progress";
import { motion } from "motion/react";

const container = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.09, delayChildren: 0.25 },
  },
};

const cardItem = {
  hidden: { opacity: 0, y: 24, scale: 0.93 },
  show:   { opacity: 1, y: 0,  scale: 1, transition: { type: "spring", stiffness: 220, damping: 18 } },
};

const modules = [
  { icon: Recycle,    title: "Recicla",      description: "Registra tu reciclaje",  path: "/app/recycling",   gradient: "from-[#52b788] to-[#2d7a4f]" },
  { icon: Trees,      title: "Áreas Verdes", description: "Cuida las plantas",      path: "/app/green-areas", gradient: "from-[#8fcc9e] to-[#52b788]" },
  { icon: Users,      title: "Comunidad",    description: "Valida reportes",        path: "/app/community",   gradient: "from-[#60b4d0] to-[#2d7a8a]" },
  { icon: QrCode,     title: "Check-in",     description: "Marca tu presencia",     path: "/app/checkin",     gradient: "from-[#2d7a4f] to-[#163f28]" },
  { icon: Trophy,     title: "Ranking",      description: "Ve tu posición",         path: "/app/ranking",     gradient: "from-[#ffd700] to-[#cd7f32]" },
  { icon: ShoppingBag,title: "Tienda",       description: "Compra cosméticos",      path: "/app/shop",        gradient: "from-[#52b788] to-[#2d7a4f]" },
];

const QUICK_STATS = [
  { label: "Reciclajes", value: 24, suffix: "" },
  { label: "Plantas",    value: 8,  suffix: "" },
  { label: "XP ganado",  value: 450, suffix: "" },
];

function CountUp({ to }: { to: number }) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    let start = 0;
    const step = Math.ceil(to / 28);
    const id = setInterval(() => {
      start += step;
      if (start >= to) { setVal(to); clearInterval(id); }
      else setVal(start);
    }, 30);
    return () => clearInterval(id);
  }, [to]);
  return <>{val}</>;
}

export function Dashboard() {
  const navigate = useNavigate();

  const userLevel = 12;
  const currentXP = 750;
  const nextLevelXP = 1000;
  const progressPercent = (currentXP / nextLevelXP) * 100;

  const [barWidth, setBarWidth] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setBarWidth(progressPercent), 400);
    return () => clearTimeout(t);
  }, [progressPercent]);

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <motion.div
        initial={{ opacity: 0, y: -22 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
      >
        <h1 className="text-3xl font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">
          Hola, Estudiante 👋
        </h1>
        <p className="text-[#5a7a68] dark:text-[#8fcc9e] mt-1">
          ¡Sigue haciendo la diferencia!
        </p>
      </motion.div>

      {/* Level Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.93, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.1 }}
      >
        <GlassCard className="p-6 bg-gradient-to-br from-[#2d7a4f]/10 to-[#52b788]/10">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="flex items-center gap-2">
                <motion.div
                  animate={{ rotate: [0, 15, -10, 0], scale: [1, 1.2, 1] }}
                  transition={{ delay: 0.7, duration: 0.6 }}
                >
                  <Sparkles className="h-6 w-6 text-[#ffd700]" />
                </motion.div>
                <h2 className="text-2xl font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">
                  Nivel {userLevel}
                </h2>
              </div>
              <p className="text-sm text-[#5a7a68] dark:text-[#8fcc9e] mt-1">
                {currentXP} / {nextLevelXP} XP
              </p>
            </div>
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5, type: "spring", stiffness: 260 }}
              className="text-right"
            >
              <div className="text-3xl font-bold text-[#2d7a4f] dark:text-[#52b788]">
                {nextLevelXP - currentXP}
              </div>
              <div className="text-xs text-[#5a7a68] dark:text-[#8fcc9e]">XP restante</div>
            </motion.div>
          </div>

          {/* Animated XP bar */}
          <div className="h-3 rounded-full bg-white/50 dark:bg-white/10 overflow-hidden">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-[#2d7a4f] to-[#52b788]"
              initial={{ width: 0 }}
              animate={{ width: `${barWidth}%` }}
              transition={{ duration: 0.9, delay: 0.5, ease: "easeOut" }}
            />
          </div>
        </GlassCard>
      </motion.div>

      {/* Modules Grid — staggered */}
      <motion.div
        className="grid grid-cols-2 gap-4"
        variants={container}
        initial="hidden"
        animate="show"
      >
        {modules.map((mod) => {
          const Icon = mod.icon;
          return (
            <motion.div key={mod.path} variants={cardItem}>
              <GlassCard
                onClick={() => navigate(mod.path)}
                className="p-6 h-36 flex flex-col justify-between group"
              >
                <motion.div
                  whileHover={{ rotate: [0, -8, 8, 0], scale: 1.1 }}
                  transition={{ duration: 0.35 }}
                  className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${mod.gradient} flex items-center justify-center shadow-lg`}
                >
                  <Icon className="h-6 w-6 text-white" />
                </motion.div>
                <div>
                  <h3 className="font-bold text-[#0f2e1f] dark:text-[#d8f3dc] mb-1">{mod.title}</h3>
                  <p className="text-xs text-[#5a7a68] dark:text-[#8fcc9e]">{mod.description}</p>
                </div>
              </GlassCard>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Quick Stats */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.85 }}
      >
        <GlassCard className="p-6">
          <h3 className="font-bold text-[#0f2e1f] dark:text-[#d8f3dc] mb-4">Estadísticas de la Semana</h3>
          <div className="grid grid-cols-3 gap-4 text-center">
            {QUICK_STATS.map((s, i) => (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.9 + i * 0.1 }}
              >
                <div className="text-2xl font-bold text-[#2d7a4f] dark:text-[#52b788]">
                  <CountUp to={s.value} />
                </div>
                <div className="text-xs text-[#5a7a68] dark:text-[#8fcc9e]">{s.label}</div>
              </motion.div>
            ))}
          </div>
        </GlassCard>
      </motion.div>
    </div>
  );
}
