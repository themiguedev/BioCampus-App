import { GlassCard } from "../components/GlassCard";
import { useNavigate } from "react-router";
import { Recycle, Trees, Trophy, ShoppingBag, Sparkles, Users, QrCode } from "lucide-react";
import { Progress } from "../components/ui/progress";
import { motion } from "motion/react";

export function Dashboard() {
  const navigate = useNavigate();

  const userLevel = 12;
  const currentXP = 750;
  const nextLevelXP = 1000;
  const progressPercent = (currentXP / nextLevelXP) * 100;

  const modules = [
    {
      icon: Recycle,
      title: "Recicla",
      description: "Registra tu reciclaje",
      path: "/app/recycling",
      gradient: "from-[#52b788] to-[#2d7a4f]",
    },
    {
      icon: Trees,
      title: "Áreas Verdes",
      description: "Cuida las plantas",
      path: "/app/green-areas",
      gradient: "from-[#8fcc9e] to-[#52b788]",
    },
    {
      icon: Users,
      title: "Comunidad",
      description: "Valida reportes",
      path: "/app/community",
      gradient: "from-[#60b4d0] to-[#2d7a8a]",
    },
    {
      icon: QrCode,
      title: "Check-in",
      description: "Marca tu presencia",
      path: "/app/checkin",
      gradient: "from-[#2d7a4f] to-[#163f28]",
    },
    {
      icon: Trophy,
      title: "Ranking",
      description: "Ve tu posición",
      path: "/app/ranking",
      gradient: "from-[#ffd700] to-[#cd7f32]",
    },
    {
      icon: ShoppingBag,
      title: "Tienda",
      description: "Compra cosméticos",
      path: "/app/shop",
      gradient: "from-[#52b788] to-[#2d7a4f]",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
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
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, delay: 0.1 }}
      >
        <GlassCard className="p-6 bg-gradient-to-br from-[#2d7a4f]/10 to-[#52b788]/10">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="flex items-center gap-2">
                <Sparkles className="h-6 w-6 text-[#ffd700]" />
                <h2 className="text-2xl font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">
                  Nivel {userLevel}
                </h2>
              </div>
              <p className="text-sm text-[#5a7a68] dark:text-[#8fcc9e] mt-1">
                {currentXP} / {nextLevelXP} XP
              </p>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold text-[#2d7a4f] dark:text-[#52b788]">
                {nextLevelXP - currentXP}
              </div>
              <div className="text-xs text-[#5a7a68] dark:text-[#8fcc9e]">
                XP restante
              </div>
            </div>
          </div>
          <Progress value={progressPercent} className="h-3 bg-white/50 dark:bg-white/10" />
        </GlassCard>
      </motion.div>

      {/* Modules Grid */}
      <div className="grid grid-cols-2 gap-4">
        {modules.map((module, index) => {
          const Icon = module.icon;
          return (
            <motion.div
              key={module.path}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 + index * 0.1 }}
            >
              <GlassCard
                onClick={() => navigate(module.path)}
                className="p-6 h-36 flex flex-col justify-between"
              >
                <div
                  className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${module.gradient} flex items-center justify-center shadow-lg`}
                >
                  <Icon className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-[#0f2e1f] dark:text-[#d8f3dc] mb-1">
                    {module.title}
                  </h3>
                  <p className="text-xs text-[#5a7a68] dark:text-[#8fcc9e]">
                    {module.description}
                  </p>
                </div>
              </GlassCard>
            </motion.div>
          );
        })}
      </div>

      {/* Quick Stats */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.8 }}
      >
        <GlassCard className="p-6">
          <h3 className="font-bold text-[#0f2e1f] dark:text-[#d8f3dc] mb-4">
            Estadísticas de la Semana
          </h3>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-[#2d7a4f] dark:text-[#52b788]">
                24
              </div>
              <div className="text-xs text-[#5a7a68] dark:text-[#8fcc9e]">
                Reciclajes
              </div>
            </div>
            <div>
              <div className="text-2xl font-bold text-[#2d7a4f] dark:text-[#52b788]">
                8
              </div>
              <div className="text-xs text-[#5a7a68] dark:text-[#8fcc9e]">
                Plantas
              </div>
            </div>
            <div>
              <div className="text-2xl font-bold text-[#2d7a4f] dark:text-[#52b788]">
                450
              </div>
              <div className="text-xs text-[#5a7a68] dark:text-[#8fcc9e]">
                XP ganado
              </div>
            </div>
          </div>
        </GlassCard>
      </motion.div>
    </div>
  );
}
