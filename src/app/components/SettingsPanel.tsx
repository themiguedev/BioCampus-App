import { useState, useEffect } from "react";
import { useTheme } from "next-themes";
import { motion } from "motion/react";
import { X, ChevronRight, ChevronLeft, Sun, Moon, LogOut, Send, RefreshCw, Bell, Volume2, VolumeX, UserX, AlertTriangle, Sparkles } from "lucide-react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { supabase, deactivateUserAccount } from "../../lib/supabase";
import { APP_VERSION, APP_VERSION_CODE, UPDATE_CHECK_URL, RemoteVersionInfo } from "../config/version";
import { scheduleDailyEcoReminder, disableDailyEcoReminder } from "../../lib/notifications";
import { isSoundEnabled, setSoundEnabled, playEcoActionSound } from "../../lib/audio";
import { BioCampusLogo } from "./BioCampusLogo";
import miguelImg from "../../assets/miguelangel.png";
import jesusImg from "../../assets/jesusbarboza.png";
import diegoImg from "../../assets/diegogonzales.png";

interface Props {
  open: boolean;
  onClose: () => void;
}

interface Creator {
  name: string;
  role: string;
  avatar?: string;
  orcid?: string;
}

const CREATORS: Creator[] = [
  {
    name: "Miguelangel Contreras",
    role: "Desarrollador / Estudiante de URBE",
    avatar: miguelImg,
    orcid: "0009-0004-3485-1492",
  },
  {
    name: "Diego Gonzales",
    role: "Desarrollador / Estudiante de URBE",
    avatar: diegoImg,
    orcid: "0009-0008-1135-7327",
  },
  {
    name: "Jesus Barboza",
    role: "Desarrollador / Estudiante de URBE",
    avatar: jesusImg,
    orcid: "0009-0004-4299-555X",
  },
];

function SectionLabel({ children }: { children: string }) {
  return (
    <p className="text-xs font-semibold uppercase tracking-wide text-[#2d7a4f] dark:text-[#52b788] px-1 mb-2">
      {children}
    </p>
  );
}

function SettingsRow({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-white/70 dark:bg-white/5 backdrop-blur-sm rounded-2xl px-4 py-3.5 border border-white/40 dark:border-white/10">
      {children}
    </div>
  );
}

// ── Ajustes view ─────────────────────────────────────────────────────────────
function AjustesView({ onGoNosotros, onGoReporte, onCheckUpdate, onClose }: { onGoNosotros: () => void; onGoReporte: () => void; onCheckUpdate: () => void; onClose: () => void }) {
  const { theme, setTheme } = useTheme();
  const isDark = theme === "dark";
  const navigate = useNavigate();

  const [scale, setScale] = useState(() => {
    const stored = localStorage.getItem("biocampus-font-scale");
    return stored ? parseFloat(stored) : 1.0;
  });

  useEffect(() => {
    document.documentElement.style.setProperty("--font-size", `${scale * 16}px`);
    localStorage.setItem("biocampus-font-scale", String(scale));
  }, [scale]);

  const [seasonalMonth, setSeasonalMonth] = useState<string>(() => {
    return localStorage.getItem("biocampus_seasonal_logo_month") ?? "auto";
  });

  const handleSeasonalMonthChange = (val: string) => {
    setSeasonalMonth(val);
    if (val === "auto") {
      localStorage.removeItem("biocampus_seasonal_logo_month");
    } else {
      localStorage.setItem("biocampus_seasonal_logo_month", val);
    }
    window.dispatchEvent(new Event("biocampus_seasonal_logo_changed"));
    toast.success("Accesorio del logo actualizado ✨");
  };

  const [showDeactivateModal, setShowDeactivateModal] = useState(false);
  const [deactivating, setDeactivating] = useState(false);
  const [currentUserEmail, setCurrentUserEmail] = useState<string | null>(null);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) {
        setCurrentUserEmail(user.email || null);
        setCurrentUserId(user.id);
      }
    }).catch(() => {});
  }, []);

  const handleLogout = async () => {
    try {
      if (import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_URL !== "YOUR_SUPABASE_URL") {
        await supabase.auth.signOut();
      }
    } catch (err) {
      console.error("Error al cerrar sesión:", err);
    }
    localStorage.removeItem("biocampus-session-active");
    localStorage.removeItem("biocampus-cached-profile");
    onClose();
    toast.success("Sesión cerrada correctamente 👋");
    navigate("/", { replace: true });
  };

  const handleDeactivateAccount = async () => {
    setDeactivating(true);
    try {
      const res = await deactivateUserAccount(currentUserId);
      if (!res.success) {
        toast.error(res.message || "Error al procesar la baja de la cuenta");
        setDeactivating(false);
        return;
      }
      toast.success("Tu cuenta ha sido dada de baja correctamente. Esperamos verte pronto.");
      setShowDeactivateModal(false);
      onClose();
      navigate("/", { replace: true });
    } catch (e) {
      toast.error("Ocurrió un error inesperado al procesar la baja");
      setDeactivating(false);
    }
  };

  const [notificationsEnabled, setNotificationsEnabled] = useState(() => {
    const stored = localStorage.getItem("biocampus-notifications-enabled");
    return stored ? stored === "true" : true;
  });

  const handleToggleNotifications = async () => {
    const nextState = !notificationsEnabled;
    setNotificationsEnabled(nextState);
    localStorage.setItem("biocampus-notifications-enabled", String(nextState));

    if (nextState) {
      await scheduleDailyEcoReminder();
      toast.success("🔔 Recordatorios ecológicos activados", {
        description: "Recibirás avisos diarios sobre tus retos y metas ecológicas en la URBE.",
      });
    } else {
      await disableDailyEcoReminder();
      toast.info("🔕 Recordatorios ecológicos desactivados");
    }
  };

  const [soundEnabled, setSoundEnabledState] = useState(() => isSoundEnabled());

  const handleToggleSound = () => {
    const nextState = !soundEnabled;
    setSoundEnabledState(nextState);
    setSoundEnabled(nextState);
    if (nextState) {
      playEcoActionSound();
      toast.success("🔊 Efectos de sonido activados");
    } else {
      toast.info("🔇 Efectos de sonido desactivados");
    }
  };

  return (
    <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
      {/* Apariencia & Audio */}
      <div>
        <SectionLabel>Apariencia y Sonido</SectionLabel>
        <SettingsRow>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              {isDark ? (
                <Moon className="h-4 w-4 text-[#8fcc9e]" />
              ) : (
                <Sun className="h-4 w-4 text-[#2d7a4f]" />
              )}
              <span className="font-medium text-[#0f2e1f] dark:text-[#d8f3dc]">Modo Oscuro</span>
            </div>
            {/* Toggle switch */}
            <button
              onClick={() => setTheme(isDark ? "light" : "dark")}
              className={`relative w-14 h-7 rounded-full transition-colors duration-300 flex items-center ${
                isDark ? "bg-gradient-to-r from-[#2d7a4f] to-[#52b788]" : "bg-[#d1d5db]"
              }`}
            >
              <motion.div
                layout
                transition={{ type: "spring", stiffness: 500, damping: 30 }}
                className={`absolute w-5 h-5 rounded-full bg-white shadow-md ${
                  isDark ? "left-[calc(100%-1.5rem)]" : "left-1"
                }`}
              />
              <span className={`absolute text-[9px] font-bold select-none ${isDark ? "left-2 text-white/80" : "right-1.5 text-gray-400"}`}>
                {isDark ? "ON" : "OFF"}
              </span>
            </button>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-black/5 dark:border-white/5 mt-3">
            <div className="flex items-center gap-2.5">
              {soundEnabled ? (
                <Volume2 className="h-4 w-4 text-[#2d7a4f] dark:text-[#52b788]" />
              ) : (
                <VolumeX className="h-4 w-4 text-gray-400" />
              )}
              <div className="text-left">
                <span className="font-medium text-[#0f2e1f] dark:text-[#d8f3dc] block">Efectos de Sonido</span>
                <span className="text-[10px] text-[#5a7a68] dark:text-[#8fcc9e]">Sonidos en logros, subida de nivel y acciones</span>
              </div>
            </div>
            {/* Sound Toggle switch */}
            <button
              onClick={handleToggleSound}
              className={`relative w-14 h-7 rounded-full transition-colors duration-300 flex items-center ${
                soundEnabled ? "bg-gradient-to-r from-[#2d7a4f] to-[#52b788]" : "bg-[#d1d5db]"
              }`}
            >
              <motion.div
                layout
                transition={{ type: "spring", stiffness: 500, damping: 30 }}
                className={`absolute w-5 h-5 rounded-full bg-white shadow-md ${
                  soundEnabled ? "left-[calc(100%-1.5rem)]" : "left-1"
                }`}
              />
              <span className={`absolute text-[9px] font-bold select-none ${soundEnabled ? "left-2 text-white/80" : "right-1.5 text-gray-400"}`}>
                {soundEnabled ? "ON" : "OFF"}
              </span>
            </button>
          </div>
        </SettingsRow>
      </div>

      {/* Notificaciones */}
      <div>
        <SectionLabel>Notificaciones</SectionLabel>
        <SettingsRow>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Bell className="h-4 w-4 text-[#2d7a4f] dark:text-[#52b788]" />
              <div className="text-left">
                <span className="font-medium text-[#0f2e1f] dark:text-[#d8f3dc] block">Recordatorios Ecológicos</span>
                <span className="text-[10px] text-[#5a7a68] dark:text-[#8fcc9e]">Máx. 1 aviso diario a las 9:00 AM · Anti-spam activo</span>
              </div>
            </div>
            {/* Toggle switch */}
            <button
              onClick={handleToggleNotifications}
              className={`relative w-14 h-7 rounded-full transition-colors duration-300 flex items-center ${
                notificationsEnabled ? "bg-gradient-to-r from-[#2d7a4f] to-[#52b788]" : "bg-[#d1d5db]"
              }`}
            >
              <motion.div
                layout
                transition={{ type: "spring", stiffness: 500, damping: 30 }}
                className={`absolute w-5 h-5 rounded-full bg-white shadow-md ${
                  notificationsEnabled ? "left-[calc(100%-1.5rem)]" : "left-1"
                }`}
              />
              <span className={`absolute text-[9px] font-bold select-none ${notificationsEnabled ? "left-2 text-white/80" : "right-1.5 text-gray-400"}`}>
                {notificationsEnabled ? "ON" : "OFF"}
              </span>
            </button>
          </div>
        </SettingsRow>
      </div>

      {/* Accesibilidad */}
      <div>
        <SectionLabel>Accesibilidad</SectionLabel>
        <SettingsRow>
          <div className="flex items-center justify-between mb-3">
            <span className="font-medium text-[#0f2e1f] dark:text-[#d8f3dc]">Escala de Letra</span>
            <span className="text-sm font-bold text-[#2d7a4f] dark:text-[#52b788]">{scale.toFixed(1)}x</span>
          </div>
          <input
            type="range"
            min={0.8}
            max={1.4}
            step={0.1}
            value={scale}
            onChange={(e) => setScale(parseFloat(e.target.value))}
            className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
            style={{
              background: `linear-gradient(to right, #2d7a4f ${((scale - 0.8) / 0.6) * 100}%, #d8f3dc ${((scale - 0.8) / 0.6) * 100}%)`,
            }}
          />
          <div className="flex justify-between mt-1.5">
            <span className="text-[10px] text-[#5a7a68] dark:text-[#8fcc9e]">A</span>
            <span className="text-[13px] font-bold text-[#5a7a68] dark:text-[#8fcc9e]">A</span>
          </div>
        </SettingsRow>
      </div>

      {/* Accesorio Temático del Logo */}
      <div>
        <SectionLabel>Accesorio Temático del Logo</SectionLabel>
        <SettingsRow>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Sparkles className="h-4 w-4 text-[#2d7a4f] dark:text-[#52b788]" />
                <div className="text-left">
                  <span className="font-medium text-[#0f2e1f] dark:text-[#d8f3dc] block">
                    Accesorio del Mes
                  </span>
                  <span className="text-[10px] text-[#5a7a68] dark:text-[#8fcc9e]">
                    Adorna el logo según el mes con animaciones continuas
                  </span>
                </div>
              </div>
              <div className="p-1 rounded-2xl bg-white/40 dark:bg-black/20 border border-white/20">
                <BioCampusLogo
                  size={46}
                  idPrefix="settings-preview-logo"
                  forcedMonth={seasonalMonth === "auto" ? undefined : parseInt(seasonalMonth, 10)}
                />
              </div>
            </div>

            <div className="pt-2 border-t border-black/5 dark:border-white/10">
              <label className="text-xs font-semibold text-[#5a7a68] dark:text-[#8fcc9e] block mb-1.5">
                Seleccionar temática / mes:
              </label>
              <select
                value={seasonalMonth}
                onChange={(e) => handleSeasonalMonthChange(e.target.value)}
                className="w-full text-xs font-medium bg-white/90 dark:bg-[#163f28]/80 text-[#0f2e1f] dark:text-[#d8f3dc] border border-[#52b788]/30 rounded-xl px-3 py-2.5 outline-none focus:ring-2 focus:ring-[#52b788]/50"
              >
                <option value="auto">🌟 Automático (según mes actual)</option>
                <option value="0">🎉 Enero: Año Nuevo y Fiesta</option>
                <option value="1">💖 Febrero: San Valentín y Amor Ecológico</option>
                <option value="2">💧 Marzo: Día Mundial del Agua</option>
                <option value="3">🌍 Abril: Mes de la Tierra</option>
                <option value="4">🌺 Mayo: Flores y Biodiversidad</option>
                <option value="5">🎓 Junio: Birrete de Graduación URBE</option>
                <option value="6">🕶️ Julio: Verano Tropical y Sol</option>
                <option value="7">🧭 Agosto: Sombrero Explorador Safari</option>
                <option value="8">🎒 Septiembre: Regreso a Clases y Estudio</option>
                <option value="9">🎃 Octubre: Calabaza de Halloween (Jack-o'-lantern)</option>
                <option value="10">🍂 Noviembre: Hojas de Otoño y Cosecha</option>
                <option value="11">🎅 Diciembre: Gorro Clásico de Navidad</option>
              </select>
            </div>
          </div>
        </SettingsRow>
      </div>

      {/* Soporte y Reportes */}
      <div>
        <SectionLabel>Soporte y Reportes</SectionLabel>
        <button
          onClick={onGoReporte}
          className="w-full bg-white/70 dark:bg-white/5 backdrop-blur-sm rounded-2xl px-4 py-3.5 border border-white/40 dark:border-white/10 flex items-center justify-between hover:bg-white/90 dark:hover:bg-white/10 transition-colors active:scale-[0.99]"
        >
          <div className="flex items-center gap-2.5">
            <Send className="h-4 w-4 text-[#2d7a4f] dark:text-[#52b788]" />
            <span className="font-medium text-[#0f2e1f] dark:text-[#d8f3dc]">Enviar Reporte / Incidencia</span>
          </div>
          <ChevronRight className="h-4 w-4 text-[#5a7a68] dark:text-[#8fcc9e]" />
        </button>
      </div>

      {/* Información */}
      <div>
        <SectionLabel>Información</SectionLabel>
        <div className="space-y-2">
          <button
            onClick={onCheckUpdate}
            className="w-full bg-white/70 dark:bg-white/5 backdrop-blur-sm rounded-2xl px-4 py-3.5 border border-white/40 dark:border-white/10 flex items-center justify-between hover:bg-white/90 dark:hover:bg-white/10 transition-colors active:scale-[0.99]"
          >
            <div className="flex items-center gap-2.5">
              <RefreshCw className="h-4 w-4 text-[#2d7a4f] dark:text-[#52b788]" />
              <div className="text-left">
                <p className="font-medium text-[#0f2e1f] dark:text-[#d8f3dc]">Buscar Actualizaciones</p>
                <p className="text-[10px] text-[#5a7a68] dark:text-[#8fcc9e]">Versión instalada: v{APP_VERSION}</p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-[#5a7a68] dark:text-[#8fcc9e]" />
          </button>

          <button
            onClick={onGoNosotros}
            className="w-full bg-white/70 dark:bg-white/5 backdrop-blur-sm rounded-2xl px-4 py-3.5 border border-white/40 dark:border-white/10 flex items-center justify-between hover:bg-white/90 dark:hover:bg-white/10 transition-colors active:scale-[0.99]"
          >
            <span className="font-medium text-[#0f2e1f] dark:text-[#d8f3dc]">Acerca de Nosotros</span>
            <ChevronRight className="h-4 w-4 text-[#5a7a68] dark:text-[#8fcc9e]" />
          </button>
        </div>
      </div>

      {/* Cuenta */}
      <div>
        <SectionLabel>Cuenta</SectionLabel>
        <div className="space-y-2">
          <button
            onClick={handleLogout}
            className="w-full bg-white/70 dark:bg-white/5 hover:bg-white/90 dark:hover:bg-white/10 backdrop-blur-sm rounded-2xl px-4 py-3.5 border border-white/40 dark:border-white/10 flex items-center justify-between transition-colors active:scale-[0.99] text-[#0f2e1f] dark:text-[#d8f3dc] font-semibold"
          >
            <div className="flex items-center gap-2.5">
              <LogOut className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <span>Cerrar Sesión</span>
            </div>
            <ChevronRight className="h-4 w-4 text-[#5a7a68] dark:text-[#8fcc9e]" />
          </button>

          <button
            onClick={() => setShowDeactivateModal(true)}
            className="w-full bg-red-500/10 hover:bg-red-500/20 backdrop-blur-sm rounded-2xl px-4 py-3 border border-red-500/30 flex items-center justify-between transition-colors active:scale-[0.99] text-red-600 dark:text-red-400 text-xs font-semibold"
          >
            <div className="flex items-center gap-2.5">
              <UserX className="h-4 w-4 text-red-500" />
              <span>Dar de baja mi cuenta (Eliminar cuenta)</span>
            </div>
            <ChevronRight className="h-4 w-4 text-red-400" />
          </button>
        </div>
      </div>

      {/* Modal de Confirmación de Baja de Cuenta */}
      {showDeactivateModal && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in-0">
          <div className="bg-white dark:bg-[#0f2e1f] rounded-3xl p-6 max-w-sm w-full border border-red-500/40 text-center shadow-2xl space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-red-500/15 text-red-500 flex items-center justify-center mx-auto">
              <UserX className="w-7 h-7" />
            </div>

            <div>
              <h4 className="text-lg font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">
                ¿Dar de baja tu cuenta?
              </h4>
              <p className="text-xs text-[#5a7a68] dark:text-[#8fcc9e] mt-1.5 leading-relaxed">
                {currentUserEmail ? (
                  <>Se dará de baja la cuenta asociada a <strong className="text-[#0f2e1f] dark:text-white">{currentUserEmail}</strong>.</>
                ) : (
                  "Se dará de baja tu cuenta de usuario en este dispositivo."
                )}
              </p>
              <div className="mt-3 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-800 dark:text-amber-300 text-left leading-relaxed">
                <p className="font-bold flex items-center gap-1 mb-1 text-amber-700 dark:text-amber-300">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  Baja voluntaria de cuenta:
                </p>
                Tu acceso será revocado de inmediato. Tus registros y acciones ecológicas permanecerán guardados como contribución histórica al campus universitario de URBE.
              </div>
            </div>

            <div className="space-y-2 pt-1">
              <button
                disabled={deactivating}
                onClick={handleDeactivateAccount}
                className="w-full py-3 px-4 rounded-xl bg-red-600 hover:bg-red-700 active:scale-[0.98] text-white font-bold text-xs transition-all shadow-md flex items-center justify-center gap-2"
              >
                {deactivating ? (
                  <span>Procesando baja...</span>
                ) : (
                  <>
                    <UserX className="w-4 h-4" />
                    <span>Sí, dar de baja mi cuenta</span>
                  </>
                )}
              </button>

              <button
                disabled={deactivating}
                onClick={() => setShowDeactivateModal(false)}
                className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold text-[#5a7a68] dark:text-[#8fcc9e] hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


// ── Nosotros view ─────────────────────────────────────────────────────────────
function NosotrosView() {
  return (
    <div className="flex-1 overflow-y-auto px-5 py-6 space-y-6">
      {/* App identity */}
      <div className="flex flex-col items-center text-center gap-3">
        {/* Logotipo Unificado BioCampus */}
        <BioCampusLogo size={76} variant="glow" idPrefix="settings-logo" />

        <div>
          <h2 className="text-2xl font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">BioCampus</h2>
          <p className="text-sm text-[#52b788] font-semibold mt-0.5">Versión 1.0.0</p>
        </div>

        <p className="text-sm text-[#5a7a68] dark:text-[#8fcc9e] leading-relaxed max-w-xs">
          Una aplicación diseñada para concientizar a la comunidad universitaria de URBE sobre el impacto ambiental y fomentar prácticas ecológicas.
        </p>
      </div>

      {/* Creators */}
      <div>
        <SectionLabel>Creadores</SectionLabel>
        <div className="space-y-3">
          {CREATORS.map((c, i) => (
            <motion.div
              key={c.name}
              initial={{ opacity: 0, x: -14 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.07, type: "spring", stiffness: 220 }}
            >
              <SettingsRow>
                <div className="flex items-center gap-3">
                  {c.avatar ? (
                    <img
                      src={c.avatar}
                      alt={c.name}
                      className="w-12 h-12 rounded-full object-cover object-top flex-shrink-0 shadow-md ring-2 ring-[#52b788]/40 border-2 border-white dark:border-[#0f2e1f]"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#52b788] to-[#2d7a4f] flex items-center justify-center text-white font-bold text-base flex-shrink-0 shadow-md">
                      {c.name.charAt(0)}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-[#0f2e1f] dark:text-[#d8f3dc] leading-tight">{c.name}</p>
                    {c.orcid && (
                      <a
                        href={`https://orcid.org/${c.orcid}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-[11px] font-mono text-[#2d7a4f] dark:text-[#52b788] hover:underline my-0.5 group"
                        title="Ver perfil de ORCID"
                      >
                        <svg className="w-3.5 h-3.5 flex-shrink-0" viewBox="0 0 256 256" fill="none">
                          <circle cx="128" cy="128" r="128" fill="#A6CE39" />
                          <path
                            d="M86.35 186.26H63.63V77.74h22.72v108.52zM75 64.21a13.34 13.34 0 1 1 13.34-13.34A13.35 13.35 0 0 1 75 64.21zm121.34 71.7c0 32.84-18.72 50.35-47.53 50.35h-38.66V77.74h40.42c28.46 0 45.77 18.64 45.77 58.17zm-23.7 0c0-21.73-8.87-35.8-27.17-35.8h-12.6v71.6h12.6c18.3 0 27.17-14.07 27.17-35.8z"
                            fill="#FFFFFF"
                          />
                        </svg>
                        <span className="font-semibold">{c.orcid}</span>
                        <span className="text-[10px] font-sans text-[#5a7a68] dark:text-[#8fcc9e] group-hover:text-[#2d7a4f] dark:group-hover:text-[#52b788]">
                          (código orcid)
                        </span>
                      </a>
                    )}
                    <p className="text-xs text-[#52b788] dark:text-[#52b788]">{c.role}</p>
                  </div>
                </div>
              </SettingsRow>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <p className="text-center text-xs text-[#5a7a68] dark:text-[#8fcc9e] pb-2">
        © 2026 BioCampus · Universidad URBE · Maracaibo
      </p>
    </div>
  );
}

// ── Reporte view ─────────────────────────────────────────────────────────────
function ReporteView({ onBack }: { onBack: () => void }) {
  const [category, setCategory] = useState<"ecologico" | "bug" | "sugerencia">("ecologico");
  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      toast.error("Por favor completa los campos requeridos");
      return;
    }

    setLoading(true);

    try {
      if (import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_URL !== "YOUR_SUPABASE_URL") {
        const { data: session } = await supabase.auth.getSession();
        const userId = session?.session?.user?.id;

        await supabase.from("user_reports").insert({
          user_id: userId || null,
          category,
          title: title.trim(),
          location: location.trim() || null,
          description: description.trim(),
          status: "pendiente",
          created_at: new Date().toISOString(),
        });
      }
    } catch (err) {
      console.log("Error o guardado local de reporte:", err);
    }

    setLoading(false);
    toast.success("¡Reporte enviado correctamente! 📩", {
      description: "Gracias por ayudarnos a mejorar el campus y la aplicación.",
    });

    setTitle("");
    setLocation("");
    setDescription("");
    onBack();
  };

  return (
    <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
      <p className="text-xs text-[#5a7a68] dark:text-[#8fcc9e] leading-relaxed">
        Envía un reporte sobre incidencias ambientales en la URBE o reporta un problema técnico de la app.
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Categoría */}
        <div>
          <SectionLabel>Tipo de Reporte</SectionLabel>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: "ecologico", label: "Incidencia", emoji: "🌿" },
              { id: "bug",       label: "Fallo App",   emoji: "🐛" },
              { id: "sugerencia",label: "Sugerencia",  emoji: "💡" },
            ].map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id as any)}
                className={`py-2.5 px-2 rounded-xl text-xs font-semibold border flex flex-col items-center gap-1 transition-all ${
                  category === cat.id
                    ? "bg-[#2d7a4f] dark:bg-[#52b788] text-white border-transparent shadow-md"
                    : "bg-white/60 dark:bg-white/5 border-white/40 dark:border-white/10 text-[#0f2e1f] dark:text-[#d8f3dc]"
                }`}
              >
                <span className="text-lg">{cat.emoji}</span>
                <span>{cat.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Asunto / Título */}
        <div>
          <SectionLabel>Título / Asunto *</SectionLabel>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={
              category === "ecologico"
                ? "Ej: Papelera desbordada en Bloque F"
                : category === "bug"
                ? "Ej: Error al cargar mi perfil"
                : "Ej: Agregar modo mapa interactivo"
            }
            className="w-full bg-white/70 dark:bg-white/5 border border-white/40 dark:border-white/10 rounded-2xl px-4 py-3 text-sm text-[#0f2e1f] dark:text-[#d8f3dc] placeholder-[#5a7a68]/60 dark:placeholder-[#8fcc9e]/40 focus:outline-none focus:ring-2 focus:ring-[#52b788]"
          />
        </div>

        {/* Ubicación / Módulo (opcional) */}
        <div>
          <SectionLabel>Ubicación o Sección (Opcional)</SectionLabel>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Ej: Cafetería Bloque G / Pantalla de Ranking"
            className="w-full bg-white/70 dark:bg-white/5 border border-white/40 dark:border-white/10 rounded-2xl px-4 py-3 text-sm text-[#0f2e1f] dark:text-[#d8f3dc] placeholder-[#5a7a68]/60 dark:placeholder-[#8fcc9e]/40 focus:outline-none focus:ring-2 focus:ring-[#52b788]"
          />
        </div>

        {/* Descripción */}
        <div>
          <SectionLabel>Descripción *</SectionLabel>
          <textarea
            required
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe detalladamente el reporte..."
            className="w-full bg-white/70 dark:bg-white/5 border border-white/40 dark:border-white/10 rounded-2xl p-4 text-sm text-[#0f2e1f] dark:text-[#d8f3dc] placeholder-[#5a7a68]/60 dark:placeholder-[#8fcc9e]/40 focus:outline-none focus:ring-2 focus:ring-[#52b788] resize-none"
          />
        </div>

        {/* Submit button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-gradient-to-r from-[#2d7a4f] to-[#52b788] hover:from-[#23633f] hover:to-[#44a075] text-white font-bold py-3.5 rounded-2xl shadow-lg active:scale-[0.98] transition-all flex items-center justify-center gap-2"
        >
          <Send className="h-4 w-4" />
          <span>{loading ? "Enviando reporte..." : "Enviar Reporte"}</span>
        </button>
      </form>
    </div>
  );
}

// ── Main panel ────────────────────────────────────────────────────────────────
export function SettingsPanel({ open, onClose }: Props) {
  const [view, setView] = useState<"ajustes" | "nosotros" | "reporte">("ajustes");

  // Reset to main view when panel closes
  useEffect(() => {
    if (!open) {
      const t = setTimeout(() => setView("ajustes"), 350);
      return () => clearTimeout(t);
    }
  }, [open]);

  if (!open) return null;

  const handleCheckUpdate = async () => {
    toast.loading("Comprobando actualizaciones...");
    try {
      const res = await fetch(`${UPDATE_CHECK_URL}?t=${Date.now()}`);
      toast.dismiss();
      if (!res.ok) throw new Error();
      const data: RemoteVersionInfo = await res.json();
      if (data && data.versionCode && data.versionCode > APP_VERSION_CODE) {
        toast.success(`¡Nueva versión v${data.version || "1.0.1"} disponible! 🚀`);
        window.dispatchEvent(new CustomEvent("biocampus:trigger-update", { detail: data }));
        onClose();
      } else {
        toast.success("¡BioCampus está actualizado! ✨", {
          description: `Tienes la versión más reciente instalada (v${APP_VERSION}).`,
        });
      }
    } catch {
      toast.dismiss();
      toast.error("No se pudo conectar para comprobar la actualización.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end max-w-md mx-auto">
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Drawer */}
      <motion.div
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ type: "spring", stiffness: 320, damping: 30 }}
        className="relative w-full h-full flex flex-col bg-[#f0fdf4]/95 dark:bg-[#081a11]/95 backdrop-blur-2xl shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center gap-3 px-5 pt-5 pb-4 border-b border-[#d8f3dc] dark:border-[#163f28] flex-shrink-0">
          {view !== "ajustes" ? (
            <button
              onClick={() => setView("ajustes")}
              className="w-9 h-9 rounded-xl bg-white/60 dark:bg-white/10 flex items-center justify-center hover:bg-white/90 dark:hover:bg-white/20 transition-colors"
            >
              <ChevronLeft className="h-5 w-5 text-[#2d7a4f] dark:text-[#52b788]" />
            </button>
          ) : (
            <div className="w-9 h-9" />
          )}

          <motion.h2
            key={view}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex-1 text-center text-lg font-bold text-[#0f2e1f] dark:text-[#d8f3dc]"
          >
            {view === "ajustes" ? "Ajustes" : view === "nosotros" ? "Nosotros" : "Enviar Reporte"}
          </motion.h2>

          <button
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-white/60 dark:bg-white/10 flex items-center justify-center hover:bg-white/90 dark:hover:bg-white/20 transition-colors"
          >
            <X className="h-5 w-5 text-[#5a7a68] dark:text-[#8fcc9e]" />
          </button>
        </div>

        {/* Content — slide between views */}
        <div className="flex-1 overflow-hidden relative">
          <motion.div
            key={view}
            initial={{ opacity: 0, x: view === "ajustes" ? -40 : 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ type: "spring", stiffness: 280, damping: 26 }}
            className="absolute inset-0 flex flex-col"
          >
            {view === "ajustes" ? (
              <AjustesView
                onGoNosotros={() => setView("nosotros")}
                onGoReporte={() => setView("reporte")}
                onCheckUpdate={handleCheckUpdate}
                onClose={onClose}
              />
            ) : view === "nosotros" ? (
              <NosotrosView />
            ) : (
              <ReporteView onBack={() => setView("ajustes")} />
            )}
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}
