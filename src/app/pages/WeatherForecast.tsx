import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router";
import { GlassCard } from "../components/GlassCard";
import { motion } from "motion/react";
import {
  CloudRain,
  Sun,
  Cloud,
  CloudLightning,
  Wind,
  Droplets,
  ChevronLeft,
  RefreshCw,
  Bell,
  Sparkles,
  ShieldAlert,
  Thermometer,
  Calendar,
  Clock,
  Compass,
} from "lucide-react";
import { toast } from "sonner";
import { getCampusWeather, sendManualWeatherNotification, WeatherData } from "../../lib/weather";
import { triggerHapticImpact, triggerHapticSuccess } from "../../lib/haptics";
import { EcoTooltip } from "../components/EcoTooltip";
import { PdfExportButton } from "../components/PdfExportButton";

export function WeatherForecast() {
  const weatherContainerRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchWeather = async (isManual = false) => {
    if (isManual) setRefreshing(true);
    try {
      const data = await getCampusWeather();
      setWeather(data);
      if (isManual) {
        triggerHapticSuccess();
        toast.success("Datos meteorológicos del campus actualizados ✨");
      }
    } catch (e) {
      toast.error("Error al obtener datos del clima");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchWeather();
  }, []);

  const handleTestNotification = async () => {
    if (!weather) return;
    triggerHapticImpact();
    await sendManualWeatherNotification(weather);
    toast.success("🔔 Notificación climática enviada", {
      description: "Revisa la barra superior de tu dispositivo para ver el aviso y tip ecológico.",
    });
  };

  const getWeatherIcon = (code: number, size = 28) => {
    if (code >= 95) return <CloudLightning style={{ width: size, height: size }} className="text-amber-400 animate-pulse" />;
    if (code >= 51 && code <= 82) return <CloudRain style={{ width: size, height: size }} className="text-blue-400 animate-bounce" />;
    if (code === 1 || code === 2 || code === 3) return <Cloud style={{ width: size, height: size }} className="text-[#8fcc9e]" />;
    return <Sun style={{ width: size, height: size }} className="text-[#ffd700] animate-spin-slow" />;
  };

  if (loading || !weather) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] gap-3 text-[#2d7a4f] dark:text-[#52b788]">
        <div className="w-10 h-10 border-4 border-[#52b788]/30 border-t-[#52b788] rounded-full animate-spin" />
        <p className="text-xs font-semibold tracking-wide animate-pulse">Obteniendo clima de URBE...</p>
      </div>
    );
  }

  return (
    <div ref={weatherContainerRef} className="space-y-5 pb-8">
      {/* Top Header */}
      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate(-1)}
            className="p-2 rounded-2xl bg-white/60 dark:bg-white/10 hover:bg-white/80 dark:hover:bg-white/15 transition-colors border border-black/5 dark:border-white/10"
            aria-label="Volver"
          >
            <ChevronLeft className="w-5 h-5 text-[#0f2e1f] dark:text-[#d8f3dc]" />
          </button>
          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="text-2xl font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">
                Clima Campus ⛅
              </h1>
              <EcoTooltip
                title="Monitoreo Bioclimático URBE"
                position="bottom"
                align="start"
                icon="info"
                content="Estación meteorológica y predicción bioclimática en tiempo real para el campus universitario de URBE en Maracaibo."
              />
            </div>
            <p className="text-[11px] text-[#5a7a68] dark:text-[#8fcc9e]">
              Maracaibo, Venezuela · Act. {weather.lastUpdated}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <PdfExportButton
            targetRef={weatherContainerRef}
            title="Reporte Meteorológico y Bioclimático del Campus"
            subtitle="Condiciones Atmosféricas, Sensación Térmica e Índice UV · URBE"
            fileName="Reporte_Clima_Campus_URBE"
            metadata={[
              { label: "Temperatura", value: `${weather.temp}°C (Sensación ${weather.feelsLike}°C)` },
              { label: "Índice UV", value: `${weather.uvIndex} (${weather.uvLevel})` },
              { label: "Condición", value: weather.condition },
            ]}
            variant="button"
            size="sm"
            label="Reporte PDF"
          />
          <button
            onClick={() => fetchWeather(true)}
            disabled={refreshing}
            className="p-2.5 rounded-2xl bg-white/60 dark:bg-white/10 hover:bg-white/80 dark:hover:bg-white/15 transition-colors border border-black/5 dark:border-white/10"
            title="Actualizar datos"
          >
            <RefreshCw className={`w-4 h-4 text-[#2d7a4f] dark:text-[#52b788] ${refreshing ? "animate-spin" : ""}`} />
          </button>
        </div>
      </motion.div>

      {/* Main Weather Hero Card */}
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.05 }}>
        <GlassCard className="p-6 relative overflow-hidden bg-gradient-to-br from-[#163f28]/90 via-[#0f2e1f]/95 to-[#081a11] text-white border-[#52b788]/30 shadow-2xl">
          {/* Ambient Glow */}
          <div className="absolute top-0 right-0 w-48 h-48 bg-[#52b788]/20 rounded-full blur-3xl pointer-events-none" />

          <div className="flex items-start justify-between relative z-10">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-xs font-semibold text-[#8fcc9e] mb-2 border border-white/10">
                <Compass className="w-3 h-3 text-[#52b788]" /> Campus Universitario
              </span>
              <div className="flex items-baseline gap-2">
                <span className="text-6xl font-black tracking-tight">{weather.temp}°</span>
                <span className="text-xl font-bold text-[#8fcc9e]">C</span>
              </div>
              <p className="text-lg font-bold text-[#d8f3dc] mt-1">{weather.condition}</p>
              <p className="text-xs text-[#8fcc9e]">Sensación térmica de {weather.apparentTemp}°C</p>
            </div>

            <div className="p-4 rounded-3xl bg-white/10 border border-white/15 shadow-xl flex items-center justify-center">
              {getWeatherIcon(weather.weatherCode, 52)}
            </div>
          </div>

          {/* Metric Pills */}
          <div className="grid grid-cols-3 gap-2 mt-6 pt-5 border-t border-white/10 relative z-10 text-center">
            <div className="bg-white/5 rounded-2xl p-2.5 border border-white/5">
              <Droplets className="w-4 h-4 text-blue-400 mx-auto mb-1" />
              <p className="text-[10px] text-[#8fcc9e]">Humedad</p>
              <p className="text-sm font-bold text-white">{weather.humidity}%</p>
            </div>

            <div className="bg-white/5 rounded-2xl p-2.5 border border-white/5">
              <CloudRain className="w-4 h-4 text-emerald-400 mx-auto mb-1" />
              <p className="text-[10px] text-[#8fcc9e]">Lluvia hoy</p>
              <p className="text-sm font-bold text-white">{weather.rainProb}%</p>
            </div>

            <div className="bg-white/5 rounded-2xl p-2.5 border border-white/5">
              <Wind className="w-4 h-4 text-teal-300 mx-auto mb-1" />
              <p className="text-[10px] text-[#8fcc9e]">Viento</p>
              <p className="text-sm font-bold text-white">{weather.windSpeed} km/h</p>
            </div>
          </div>
        </GlassCard>
      </motion.div>

      {/* Bioclimatic Alert & Tip Banner */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <GlassCard className={`p-5 border ${
          weather.alertType === "rain"
            ? "bg-blue-500/15 border-blue-500/30 text-blue-900 dark:text-blue-200"
            : weather.alertType === "cool"
            ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-900 dark:text-emerald-200"
            : "bg-amber-500/15 border-amber-500/30 text-amber-900 dark:text-amber-200"
        }`}>
          <div className="flex items-start gap-3">
            <div className={`p-2.5 rounded-2xl shrink-0 ${
              weather.alertType === "rain"
                ? "bg-blue-500/20 text-blue-500"
                : weather.alertType === "cool"
                ? "bg-emerald-500/20 text-emerald-500"
                : "bg-amber-500/20 text-amber-500"
            }`}>
              {weather.alertType === "rain" ? (
                <CloudRain className="w-6 h-6" />
              ) : weather.alertType === "cool" ? (
                <Sparkles className="w-6 h-6" />
              ) : (
                <Sun className="w-6 h-6" />
              )}
            </div>

            <div className="space-y-1">
              <h3 className="text-sm font-bold flex items-center gap-1.5">
                <span>{weather.alertTitle}</span>
              </h3>
              <p className="text-xs leading-relaxed opacity-90 font-medium">
                {weather.alertTip}
              </p>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-black/5 dark:border-white/10 flex items-center justify-between">
            <span className="text-[11px] font-semibold opacity-75">
              Notificación automática vinculada
            </span>
            <button
              onClick={handleTestNotification}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#2d7a4f] hover:bg-[#1b4332] text-white text-xs font-bold shadow-md active:scale-95 transition-all"
            >
              <Bell className="w-3.5 h-3.5" />
              <span>Probar Notificación</span>
            </button>
          </div>
        </GlassCard>
      </motion.div>

      {/* Hourly Forecast */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
        <div className="flex items-center gap-2 mb-2 px-1">
          <Clock className="w-4 h-4 text-[#2d7a4f] dark:text-[#52b788]" />
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#2d7a4f] dark:text-[#52b788]">
            Próximas Horas
          </h2>
        </div>

        <div className="flex gap-2.5 overflow-x-auto pb-2 scrollbar-none">
          {weather.hourly.map((h, i) => (
            <GlassCard
              key={i}
              className={`p-3 text-center min-w-[76px] flex flex-col items-center justify-between shrink-0 transition-all ${
                i === 0
                  ? "bg-gradient-to-b from-[#52b788]/20 to-transparent border-[#52b788]/40 ring-1 ring-[#52b788]/30"
                  : "bg-white/60 dark:bg-white/5"
              }`}
            >
              <span className="text-[11px] font-bold text-[#5a7a68] dark:text-[#8fcc9e]">{h.time}</span>
              <div className="my-2">{getWeatherIcon(h.weatherCode, 24)}</div>
              <span className="text-sm font-black text-[#0f2e1f] dark:text-[#d8f3dc]">{h.temp}°</span>
              <div className="flex items-center gap-0.5 mt-1 text-[10px] font-bold text-blue-500 dark:text-blue-400">
                <Droplets className="w-2.5 h-2.5" />
                <span>{h.rainProb}%</span>
              </div>
            </GlassCard>
          ))}
        </div>
      </motion.div>

      {/* 7-Day Forecast */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <div className="flex items-center gap-2 mb-2 px-1">
          <Calendar className="w-4 h-4 text-[#2d7a4f] dark:text-[#52b788]" />
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#2d7a4f] dark:text-[#52b788]">
            Pronóstico de la Semana
          </h2>
        </div>

        <GlassCard className="p-4 space-y-3">
          {weather.daily.map((d, i) => (
            <div
              key={d.date}
              className={`flex items-center justify-between py-2 px-2.5 rounded-xl transition-colors ${
                i === 0 ? "bg-[#52b788]/10 font-bold" : "hover:bg-black/5 dark:hover:bg-white/5"
              }`}
            >
              <span className="text-xs font-semibold text-[#0f2e1f] dark:text-[#d8f3dc] w-20">
                {d.dayName}
              </span>

              <div className="flex items-center gap-2">
                {getWeatherIcon(d.weatherCode, 20)}
                <span className="text-[11px] text-[#5a7a68] dark:text-[#8fcc9e] w-24 truncate">
                  {d.condition}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1 text-[11px] text-blue-500 font-semibold w-12 text-right justify-end">
                  <Droplets className="w-3 h-3" />
                  <span>{d.rainProb}%</span>
                </div>
                <div className="text-xs font-bold text-[#0f2e1f] dark:text-[#d8f3dc] w-14 text-right">
                  <span>{d.tempMax}°</span> <span className="opacity-50 text-[11px]">{d.tempMin}°</span>
                </div>
              </div>
            </div>
          ))}
        </GlassCard>
      </motion.div>

      {/* Campus Bioclimatic Tips */}
      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
        <GlassCard className="p-5 space-y-3">
          <h3 className="font-bold text-sm text-[#0f2e1f] dark:text-[#d8f3dc] flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#ffd700]" />
            <span>Buenas Prácticas Bioclimáticas en URBE</span>
          </h3>

          <div className="space-y-2.5 text-xs text-[#5a7a68] dark:text-[#8fcc9e] leading-relaxed">
            <div className="flex items-start gap-2 bg-black/5 dark:bg-white/5 p-2.5 rounded-xl">
              <span className="text-base">🌧️</span>
              <div>
                <strong className="text-[#0f2e1f] dark:text-[#d8f3dc] block">Aprovechamiento Pluvial:</strong>
                Las lluvias en el campus riegan naturalmente las áreas verdes de los bloques. Si llueve, se suspende el riego artificial para conservar agua.
              </div>
            </div>

            <div className="flex items-start gap-2 bg-black/5 dark:bg-white/5 p-2.5 rounded-xl">
              <span className="text-base">🍃</span>
              <div>
                <strong className="text-[#0f2e1f] dark:text-[#d8f3dc] block">Eficiencia Térmica:</strong>
                En días con temperatura inferior a 25°C, regular el aire acondicionado de aulas a 23-24°C reduce hasta un 30% el consumo energético de la universidad.
              </div>
            </div>

            <div className="flex items-start gap-2 bg-black/5 dark:bg-white/5 p-2.5 rounded-xl">
              <span className="text-base">🚶</span>
              <div>
                <strong className="text-[#0f2e1f] dark:text-[#d8f3dc] block">Sombra y Pasillos:</strong>
                En horas de radiación alta, prefiere circular por los pasillos techados y plazoletas arboladas para proteger tu salud y bienestar.
              </div>
            </div>
          </div>
        </GlassCard>
      </motion.div>
    </div>
  );
}
