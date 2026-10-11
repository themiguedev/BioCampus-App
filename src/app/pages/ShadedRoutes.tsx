import { useState, useEffect } from "react";
import { GlassCard } from "../components/GlassCard";
import { MapPin, TreePine, Thermometer } from "lucide-react";
import { motion } from "motion/react";
import { EcoTooltip } from "../components/EcoTooltip";
import { getUserUniversity, getCampusMapData, UniversityInfo } from "../../lib/universities";

interface Route {
  id: string;
  name: string;
  from: string;
  to: string;
  distance: string;
  shadeLevel: number;
  trees: number;
}

export function ShadedRoutes() {
  const [userUni, setUserUni] = useState<UniversityInfo>(() => getUserUniversity(null));
  const [routes, setRoutes] = useState<Route[]>(() => {
    const uni = getUserUniversity(null);
    return (getCampusMapData(uni.code).routes as Route[]) || [];
  });

  useEffect(() => {
    const syncUni = () => {
      const current = getUserUniversity(null);
      setUserUni(current);
      setRoutes((getCampusMapData(current.code).routes as Route[]) || []);
    };
    window.addEventListener("biocampus_university_changed", syncUni);
    return () => window.removeEventListener("biocampus_university_changed", syncUni);
  }, []);

  const getShadeLevelColor = (level: number) => {
    if (level >= 80) return "text-[#2d7a4f] dark:text-[#52b788]";
    if (level >= 60) return "text-[#8fcc9e] dark:text-[#b7e4c7]";
    return "text-[#f59e0b]";
  };

  const getShadeLevelBg = (level: number) => {
    if (level >= 80) return "from-[#2d7a4f] to-[#52b788]";
    if (level >= 60) return "from-[#8fcc9e] to-[#b7e4c7]";
    return "from-[#f59e0b] to-[#d97706]";
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center gap-2">
          <h1 className="text-3xl font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">
            Rutas Sombreadas 🌳
          </h1>
          <EcoTooltip
            title="Senderos Peatonales Bioclimáticos"
            position="bottom"
            align="start"
            icon="info"
            content={`Caminos peatonales dentro de ${userUni.shortName} que aprovechan la vegetación y copas de árboles para reducir la radiación solar y la sensación térmica en Maracaibo.`}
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
          Camina bajo la sombra de los árboles del campus
        </p>
      </motion.div>

      {/* Temperature Info */}
      <GlassCard className="p-4 bg-gradient-to-r from-[#f59e0b]/10 to-[#d97706]/10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#f59e0b] to-[#d97706] flex items-center justify-center shrink-0">
              <Thermometer className="h-6 w-6 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">
                Temperatura en Maracaibo
              </h3>
              <p className="text-sm text-[#5a7a68] dark:text-[#8fcc9e]">
                32°C - Usa las rutas sombreadas
              </p>
            </div>
          </div>
          <EcoTooltip
            title="Confort Térmico en el Campus"
            position="bottom"
            align="end"
            icon="help"
            content="Bajo las copas de árboles densas, la sensación térmica puede ser hasta 4°C a 6°C menor en comparación con el asfalto o concreto a pleno sol."
          />
        </div>
      </GlassCard>

      {/* Routes List */}
      <div className="space-y-4">
        {routes.map((route, index) => (
          <motion.div
            key={route.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <GlassCard className="p-5">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <h3 className="font-bold text-[#0f2e1f] dark:text-[#d8f3dc] mb-1">
                    {route.name}
                  </h3>
                  <div className="flex items-center gap-2 text-sm text-[#5a7a68] dark:text-[#8fcc9e]">
                    <MapPin className="h-4 w-4" />
                    <span>
                      {route.from} → {route.to}
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">
                    {route.distance}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-4 mt-4">
                {/* Shade Level */}
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-[#5a7a68] dark:text-[#8fcc9e]">
                      Sombra
                    </span>
                    <span
                      className={`text-xs font-bold ${getShadeLevelColor(
                        route.shadeLevel
                      )}`}
                    >
                      {route.shadeLevel}%
                    </span>
                  </div>
                  <div className="h-2 bg-white/50 dark:bg-white/10 rounded-full overflow-hidden">
                    <div
                      className={`h-full bg-gradient-to-r ${getShadeLevelBg(
                        route.shadeLevel
                      )} transition-all duration-500`}
                      style={{ width: `${route.shadeLevel}%` }}
                    />
                  </div>
                </div>

                {/* Trees */}
                <div className="flex items-center gap-1 px-3 py-1 rounded-lg bg-[#2d7a4f]/10 dark:bg-[#52b788]/20">
                  <TreePine className="h-4 w-4 text-[#2d7a4f] dark:text-[#52b788]" />
                  <span className="text-sm font-bold text-[#2d7a4f] dark:text-[#52b788]">
                    {route.trees}
                  </span>
                </div>
              </div>
            </GlassCard>
          </motion.div>
        ))}
      </div>

      {/* Info Card */}
      <GlassCard className="p-6 bg-gradient-to-br from-[#52b788]/10 to-[#2d7a4f]/10">
        <h3 className="font-bold text-[#0f2e1f] dark:text-[#d8f3dc] mb-2">
          🌞 Sabías que...
        </h3>
        <p className="text-sm text-[#5a7a68] dark:text-[#8fcc9e]">
          Caminar por rutas sombreadas puede reducir tu exposición al sol hasta en un
          80%. ¡Los árboles no solo dan sombra, también purifican el aire!
        </p>
      </GlassCard>
    </div>
  );
}
