import { useState, useEffect } from "react";
import { useTheme } from "next-themes";
import { motion } from "motion/react";
import { X, ChevronRight, ChevronLeft, Sun, Moon } from "lucide-react";

interface Props {
  open: boolean;
  onClose: () => void;
}

const CREATORS = [
  { name: "Miguelangel Contreras", role: "Desarrollador / Creador" },
  { name: "Diego Gonzales",        role: "Desarrollador / Creador" },
  { name: "Jesus Barboza",         role: "Desarrollador / Creador" },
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
function AjustesView({ onGoNosotros }: { onGoNosotros: () => void }) {
  const { theme, setTheme } = useTheme();
  const isDark = theme === "dark";

  const [scale, setScale] = useState(() => {
    const stored = localStorage.getItem("biocampus-font-scale");
    return stored ? parseFloat(stored) : 1.0;
  });

  useEffect(() => {
    document.documentElement.style.setProperty("--font-size", `${scale * 16}px`);
    localStorage.setItem("biocampus-font-scale", String(scale));
  }, [scale]);

  return (
    <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
      {/* Apariencia */}
      <div>
        <SectionLabel>Apariencia</SectionLabel>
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

      {/* Información */}
      <div>
        <SectionLabel>Información</SectionLabel>
        <button
          onClick={onGoNosotros}
          className="w-full bg-white/70 dark:bg-white/5 backdrop-blur-sm rounded-2xl px-4 py-3.5 border border-white/40 dark:border-white/10 flex items-center justify-between hover:bg-white/90 dark:hover:bg-white/10 transition-colors active:scale-[0.99]"
        >
          <span className="font-medium text-[#0f2e1f] dark:text-[#d8f3dc]">Acerca de Nosotros</span>
          <ChevronRight className="h-4 w-4 text-[#5a7a68] dark:text-[#8fcc9e]" />
        </button>
      </div>
    </div>
  );
}

// ── Nosotros view ─────────────────────────────────────────────────────────────
function NosotrosView() {
  return (
    <div className="flex-1 overflow-y-auto px-5 py-6 space-y-6">
      {/* App identity */}
      <div className="flex flex-col items-center text-center gap-3">
        {/* Leaf logo (SVG matching the BioCampus icon plant mark) */}
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[#1f5a38] to-[#2d7a4f] flex items-center justify-center shadow-xl">
          <svg viewBox="0 0 80 80" width="48" height="48" xmlns="http://www.w3.org/2000/svg">
            <path d="M40 62 C40 52, 39 44, 40 36 C41 28, 40.5 22, 40 14" stroke="rgba(255,255,255,0.85)" strokeWidth="3.5" strokeLinecap="round" fill="none"/>
            <path d="M39 44 C34 42, 24 37, 25 30 C26 24, 36 31, 39 44Z" fill="#b7e4c7" opacity="0.92"/>
            <path d="M40 37 C45 35, 55 30, 52 23 C50 17, 41 27, 40 37Z" fill="#d8f3dc" opacity="0.95"/>
          </svg>
        </div>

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
                  <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#52b788] to-[#2d7a4f] flex items-center justify-center text-white font-bold text-base flex-shrink-0 shadow-md">
                    {c.name.charAt(0)}
                  </div>
                  <div>
                    <p className="font-semibold text-[#0f2e1f] dark:text-[#d8f3dc]">{c.name}</p>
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

// ── Main panel ────────────────────────────────────────────────────────────────
export function SettingsPanel({ open, onClose }: Props) {
  const [view, setView] = useState<"ajustes" | "nosotros">("ajustes");

  // Reset to main view when panel closes
  useEffect(() => {
    if (!open) {
      const t = setTimeout(() => setView("ajustes"), 350);
      return () => clearTimeout(t);
    }
  }, [open]);

  if (!open) return null;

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
          {view === "nosotros" ? (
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
            {view === "ajustes" ? "Ajustes" : "Nosotros"}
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
            initial={{ opacity: 0, x: view === "nosotros" ? 40 : -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ type: "spring", stiffness: 280, damping: 26 }}
            className="absolute inset-0 flex flex-col"
          >
            {view === "ajustes" ? (
              <AjustesView onGoNosotros={() => setView("nosotros")} />
            ) : (
              <NosotrosView />
            )}
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}
