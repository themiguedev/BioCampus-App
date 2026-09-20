import React, { useState, useEffect } from "react";
import { motion } from "motion/react";

export interface SeasonalLogoAccessoryProps {
  /** Size in pixels of the accessory badge */
  size?: number;
  /** Optional month override (0: Enero ... 11: Diciembre). Defaults to current month or saved setting */
  month?: number;
  /** Additional CSS classes */
  className?: string;
}

export const MONTH_NAMES = [
  "Enero (Año Nuevo)",
  "Febrero (San Valentín)",
  "Marzo (Día del Agua)",
  "Abril (Día de la Tierra)",
  "Mayo (Biodiversidad)",
  "Junio (Graduación)",
  "Julio (Verano Tropical)",
  "Agosto (Explorador)",
  "Septiembre (Regreso a Clases)",
  "Octubre (Halloween / Calabaza)",
  "Noviembre (Otoño / Cosecha)",
  "Diciembre (Navidad / Gorro)",
];

export function getEffectiveMonth(forcedMonth?: number): number {
  if (typeof forcedMonth === "number" && forcedMonth >= 0 && forcedMonth <= 11) {
    return forcedMonth;
  }
  const saved = localStorage.getItem("biocampus_seasonal_logo_month");
  if (saved !== null && saved !== "auto") {
    const parsed = parseInt(saved, 10);
    if (!isNaN(parsed) && parsed >= 0 && parsed <= 11) {
      return parsed;
    }
  }
  return new Date().getMonth();
}

export function SeasonalLogoAccessory({
  size = 32,
  month: forcedMonth,
  className = "",
}: SeasonalLogoAccessoryProps) {
  const [currentMonth, setCurrentMonth] = useState<number>(() => getEffectiveMonth(forcedMonth));

  useEffect(() => {
    if (typeof forcedMonth === "number") {
      setCurrentMonth(forcedMonth);
      return;
    }

    const updateMonth = () => {
      setCurrentMonth(getEffectiveMonth(forcedMonth));
    };

    updateMonth();
    window.addEventListener("biocampus_seasonal_logo_changed", updateMonth);
    return () => window.removeEventListener("biocampus_seasonal_logo_changed", updateMonth);
  }, [forcedMonth]);

  // Renderiza el accesorio correspondiente según el mes
  const renderAccessory = () => {
    switch (currentMonth) {
      // ==========================================
      // 0: ENERO - Gorro Festivo de Año Nuevo 🥳
      // ==========================================
      case 0:
        return (
          <motion.svg
            viewBox="0 0 48 48"
            width={size}
            height={size}
            fill="none"
            className="filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.35)]"
            animate={{
              rotate: [-5, 5, -5],
              y: [0, -2.5, 0],
            }}
            transition={{
              duration: 2.4,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            {/* Destellos festivos */}
            <motion.path
              d="M38 10L39 13L42 14L39 15L38 18L37 15L34 14L37 13Z"
              fill="#FFD700"
              animate={{ scale: [0.8, 1.3, 0.8], opacity: [0.6, 1, 0.6] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            />
            {/* Cono del sombrero */}
            <path
              d="M24 6L11 36C11 36 21 40 37 36L24 6Z"
              fill="url(#jan-grad)"
              stroke="#D4AF37"
              strokeWidth="1.2"
            />
            {/* Rayas decorativas */}
            <path d="M16 26C20 28 28 28 32 26" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity="0.8" />
            <path d="M19 18C22 19 26 19 29 18" stroke="#FFD700" strokeWidth="2" strokeLinecap="round" />
            {/* Base peluche */}
            <rect x="9" y="34" width="30" height="7" rx="3.5" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1" />
            {/* Borla superior */}
            <circle cx="24" cy="6" r="4.5" fill="#FFD700" />
            <defs>
              <linearGradient id="jan-grad" x1="12" y1="6" x2="36" y2="38" gradientUnits="userSpaceOnUse">
                <stop stopColor="#1E3A8A" />
                <stop offset="0.5" stopColor="#3B82F6" />
                <stop offset="1" stopColor="#60A5FA" />
              </linearGradient>
            </defs>
          </motion.svg>
        );

      // ==========================================
      // 1: FEBRERO - Corazón Ecológico Alado 💖
      // ==========================================
      case 1:
        return (
          <motion.svg
            viewBox="0 0 48 48"
            width={size}
            height={size}
            fill="none"
            className="filter drop-shadow-[0_2px_5px_rgba(239,68,68,0.4)]"
            animate={{
              scale: [1, 1.15, 1, 1.08, 1],
            }}
            transition={{
              duration: 1.6,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            {/* Alitas */}
            <path
              d="M10 21C6 17 6 12 12 14C14 15 15 18 17 21"
              stroke="#FCA5A5"
              strokeWidth="2.5"
              strokeLinecap="round"
              fill="rgba(254, 202, 202, 0.4)"
            />
            <path
              d="M38 21C42 17 42 12 36 14C34 15 33 18 31 21"
              stroke="#FCA5A5"
              strokeWidth="2.5"
              strokeLinecap="round"
              fill="rgba(254, 202, 202, 0.4)"
            />
            {/* Corazón central */}
            <path
              d="M24 38C24 38 12 30 12 21C12 16.5 15.5 13 20 13C22.5 13 23.5 14.5 24 15.5C24.5 14.5 25.5 13 28 13C32.5 13 36 16.5 36 21C36 30 24 38 24 38Z"
              fill="url(#feb-grad)"
              stroke="#DC2626"
              strokeWidth="1.2"
            />
            {/* Pequeña hojita ecológica que brota */}
            <path
              d="M24 12C24 9 27 8 28 9C29 10 28 13 24 13Z"
              fill="#52B788"
            />
            <defs>
              <linearGradient id="feb-grad" x1="12" y1="13" x2="36" y2="38" gradientUnits="userSpaceOnUse">
                <stop stopColor="#F43F5E" />
                <stop offset="1" stopColor="#E11D48" />
              </linearGradient>
            </defs>
          </motion.svg>
        );

      // ==========================================
      // 2: MARZO - Gota Cristalina Día del Agua 💧
      // ==========================================
      case 2:
        return (
          <motion.svg
            viewBox="0 0 48 48"
            width={size}
            height={size}
            fill="none"
            className="filter drop-shadow-[0_2px_4px_rgba(59,130,246,0.4)]"
            animate={{
              y: [0, -3, 0],
              scale: [1, 1.06, 1],
            }}
            transition={{
              duration: 2.2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            {/* Gota de agua */}
            <path
              d="M24 6C24 6 12 21 12 29C12 36 17.5 41 24 41C30.5 41 36 36 36 29C36 21 24 6 24 6Z"
              fill="url(#mar-grad)"
              stroke="#2563EB"
              strokeWidth="1.2"
            />
            {/* Brillo reflectivo */}
            <path
              d="M17 26C17 22 20 17 23 14"
              stroke="#FFFFFF"
              strokeWidth="2.5"
              strokeLinecap="round"
              opacity="0.85"
            />
            {/* Brote primaveral verde dentro */}
            <circle cx="28" cy="30" r="3" fill="#86EFAC" opacity="0.9" />
            <defs>
              <linearGradient id="mar-grad" x1="12" y1="6" x2="36" y2="41" gradientUnits="userSpaceOnUse">
                <stop stopColor="#67E8F9" />
                <stop offset="0.6" stopColor="#38BDF8" />
                <stop offset="1" stopColor="#2563EB" />
              </linearGradient>
            </defs>
          </motion.svg>
        );

      // ==========================================
      // 3: ABRIL - Planeta Tierra (Mes de la Tierra) 🌍
      // ==========================================
      case 3:
        return (
          <motion.svg
            viewBox="0 0 48 48"
            width={size}
            height={size}
            fill="none"
            className="filter drop-shadow-[0_2px_4px_rgba(16,185,129,0.35)]"
            animate={{
              rotate: [-6, 6, -6],
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            {/* Esfera Tierra */}
            <circle cx="24" cy="24" r="16" fill="#2563EB" stroke="#1D4ED8" strokeWidth="1" />
            {/* Continentes verdes */}
            <path
              d="M16 19C17 15 22 14 24 16C26 18 24 22 21 22C18 22 15 21 16 19Z"
              fill="#52B788"
            />
            <path
              d="M26 24C28 22 33 23 35 27C34 31 30 34 26 33C24 31 25 26 26 24Z"
              fill="#52B788"
            />
            <path
              d="M17 28C19 28 21 31 20 34C17 34 15 31 17 28Z"
              fill="#40A070"
            />
            {/* Anillo de hojitas orbitales */}
            <path
              d="M7 25C10 35 38 35 41 25"
              stroke="#86EFAC"
              strokeWidth="2"
              strokeDasharray="2 3"
              strokeLinecap="round"
            />
          </motion.svg>
        );

      // ==========================================
      // 4: MAYO - Flor Tropical con Abejita 🌺
      // ==========================================
      case 4:
        return (
          <motion.svg
            viewBox="0 0 48 48"
            width={size}
            height={size}
            fill="none"
            className="filter drop-shadow-[0_2px_4px_rgba(244,63,94,0.35)]"
            animate={{
              scale: [1, 1.08, 1],
              rotate: [0, 8, 0],
            }}
            transition={{
              duration: 2.6,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            {/* Pétalos flor */}
            <circle cx="24" cy="14" r="6.5" fill="#FB7185" />
            <circle cx="34" cy="20" r="6.5" fill="#F43F5E" />
            <circle cx="30" cy="31" r="6.5" fill="#E11D48" />
            <circle cx="18" cy="31" r="6.5" fill="#E11D48" />
            <circle cx="14" cy="20" r="6.5" fill="#FB7185" />
            {/* Centro amarillo */}
            <circle cx="24" cy="23" r="6.5" fill="#FBBF24" stroke="#D97706" strokeWidth="1" />
            {/* Abejita volando cerca */}
            <motion.g
              animate={{ x: [-1, 2, -1], y: [-2, 1, -2] }}
              transition={{ duration: 1.2, repeat: Infinity }}
            >
              <ellipse cx="36" cy="12" rx="4" ry="3" fill="#FBBF24" stroke="#78350F" strokeWidth="0.8" />
              <line x1="34.5" y1="10" x2="34.5" y2="14" stroke="#78350F" strokeWidth="0.9" />
              <line x1="37" y1="10" x2="37" y2="14" stroke="#78350F" strokeWidth="0.9" />
              <ellipse cx="36" cy="8" rx="2" ry="3" fill="#E0F2FE" opacity="0.8" />
            </motion.g>
          </motion.svg>
        );

      // ==========================================
      // 5: JUNIO - Birrete de Graduación Universitario 🎓
      // ==========================================
      case 5:
        return (
          <motion.svg
            viewBox="0 0 48 48"
            width={size}
            height={size}
            fill="none"
            className="filter drop-shadow-[0_2px_5px_rgba(0,0,0,0.4)]"
            animate={{
              rotate: [-4, 4, -4],
              y: [0, -2, 0],
            }}
            transition={{
              duration: 2.2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            {/* Base copa */}
            <path d="M16 25C16 29 20 33 24 33C28 33 32 29 32 25" fill="#1E293B" />
            {/* Tapa rombo superior */}
            <polygon points="24,10 42,19 24,28 6,19" fill="#0F172A" stroke="#334155" strokeWidth="1.2" />
            {/* Botón central */}
            <circle cx="24" cy="19" r="2.2" fill="#F59E0B" />
            {/* Borla colgante dorada animada */}
            <motion.path
              d="M24 19L36 24V32"
              stroke="#F59E0B"
              strokeWidth="2"
              strokeLinecap="round"
              animate={{ rotate: [-3, 6, -3] }}
              style={{ transformOrigin: "24px 19px" }}
              transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
            />
            <circle cx="36" cy="32" r="2.5" fill="#D97706" />
          </motion.svg>
        );

      // ==========================================
      // 6: JULIO - Gafas de Sol de Verano 🕶️
      // ==========================================
      case 6:
        return (
          <motion.svg
            viewBox="0 0 48 48"
            width={size}
            height={size}
            fill="none"
            className="filter drop-shadow-[0_2px_4px_rgba(245,158,11,0.4)]"
            animate={{
              rotate: [-3, 3, -3],
              scale: [1, 1.05, 1],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            {/* Mini sol de fondo */}
            <circle cx="38" cy="12" r="6" fill="#FBBF24" />
            {/* Montura gafas */}
            <path
              d="M8 21C8 18 10 17 14 17H34C38 17 40 18 40 21V25C40 29 36 33 31 33C26 33 25 28 24 28C23 28 22 33 17 33C12 33 8 29 8 25V21Z"
              fill="#1E293B"
            />
            {/* Cristales tintados con reflejos */}
            <rect x="11" y="20" width="10" height="9" rx="3" fill="#0284C7" />
            <rect x="27" y="20" width="10" height="9" rx="3" fill="#0284C7" />
            {/* Reflejos diagonales blancos */}
            <line x1="13" y1="21" x2="16" y2="28" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" opacity="0.8" />
            <line x1="29" y1="21" x2="32" y2="28" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" opacity="0.8" />
          </motion.svg>
        );

      // ==========================================
      // 7: AGOSTO - Sombrero de Explorador Safari 🧭
      // ==========================================
      case 7:
        return (
          <motion.svg
            viewBox="0 0 48 48"
            width={size}
            height={size}
            fill="none"
            className="filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.3)]"
            animate={{
              y: [0, -2, 0],
              rotate: [-4, 4, -4],
            }}
            transition={{
              duration: 2.3,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            {/* Ala ancha del sombrero */}
            <ellipse cx="24" cy="33" rx="19" ry="6" fill="#D97706" />
            {/* Copa del sombrero */}
            <path
              d="M13 32C13 22 17 14 24 14C31 14 35 22 35 32H13Z"
              fill="#F59E0B"
              stroke="#B45309"
              strokeWidth="1"
            />
            {/* Cinta verde ecológica */}
            <path d="M13 29C17 28 31 28 35 29V32H13V29Z" fill="#15803D" />
            {/* Insignia dorada */}
            <circle cx="24" cy="24" r="2.5" fill="#FEF08A" stroke="#CA8A04" strokeWidth="0.8" />
          </motion.svg>
        );

      // ==========================================
      // 8: SEPTIEMBRE - Mochila Escolar / Regreso a Clases 🎒
      // ==========================================
      case 8:
        return (
          <motion.svg
            viewBox="0 0 48 48"
            width={size}
            height={size}
            fill="none"
            className="filter drop-shadow-[0_2px_4px_rgba(45,122,79,0.35)]"
            animate={{
              rotate: [-5, 5, -5],
              scale: [1, 1.05, 1],
            }}
            transition={{
              duration: 2.1,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            {/* Agarradera superior */}
            <path d="M20 12C20 8 28 8 28 12" stroke="#166534" strokeWidth="2.5" strokeLinecap="round" />
            {/* Cuerpo de la mochila */}
            <rect x="12" y="13" width="24" height="26" rx="6" fill="#16A34A" stroke="#15803D" strokeWidth="1.2" />
            {/* Bolsillo delantero */}
            <rect x="15" y="24" width="18" height="13" rx="4" fill="#22C55E" stroke="#16A34A" strokeWidth="1" />
            {/* Hebilla amarilla */}
            <rect x="22" y="22" width="4" height="4" rx="1" fill="#FACC15" />
            {/* Lápiz asomándose */}
            <line x1="31" y1="9" x2="35" y2="17" stroke="#F97316" strokeWidth="3" strokeLinecap="round" />
            <polygon points="30,7 32,7 31,9" fill="#FDE047" />
          </motion.svg>
        );

      // ==========================================
      // 9: OCTUBRE - Calabaza de Halloween (Jack-o'-lantern) 🎃
      // ==========================================
      case 9:
        return (
          <motion.svg
            viewBox="0 0 48 48"
            width={size}
            height={size}
            fill="none"
            className="filter drop-shadow-[0_3px_6px_rgba(234,88,12,0.55)]"
            animate={{
              rotate: [-5, 5, -5],
              scale: [1, 1.08, 1],
              y: [0, -2, 0],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            {/* Tallo verde curvado */}
            <path
              d="M24 12C24 7 28 6 30 7"
              stroke="#15803D"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            {/* Pequeño brote/zarcillo */}
            <path
              d="M26 10C29 10 30 13 28 15"
              stroke="#22C55E"
              strokeWidth="1.5"
              strokeLinecap="round"
            />

            {/* Gajos laterales de la calabaza */}
            <ellipse cx="16" cy="27" rx="8" ry="13" fill="#EA580C" />
            <ellipse cx="32" cy="27" rx="8" ry="13" fill="#EA580C" />
            {/* Gajos medios */}
            <ellipse cx="20" cy="27" rx="8" ry="14" fill="#F97316" />
            <ellipse cx="28" cy="27" rx="8" ry="14" fill="#F97316" />
            {/* Gajo central */}
            <ellipse cx="24" cy="27" rx="7.5" ry="14.5" fill="#FB923C" />

            {/* Ojos tallados iluminados con pulso */}
            <motion.polygon
              points="17,21 21,25 17,26"
              fill="#FEF08A"
              animate={{ opacity: [0.8, 1, 0.8] }}
              transition={{ duration: 0.9, repeat: Infinity }}
            />
            <motion.polygon
              points="31,21 27,25 31,26"
              fill="#FEF08A"
              animate={{ opacity: [0.8, 1, 0.8] }}
              transition={{ duration: 0.9, repeat: Infinity }}
            />

            {/* Nariz triangular */}
            <polygon points="24,26 22,29 26,29" fill="#FEF08A" />

            {/* Sonrisa dentada brillante */}
            <motion.path
              d="M17 32C19 36 29 36 31 32C29 34 27 34 26 32C25 34 23 34 22 32C21 34 19 34 17 32Z"
              fill="#FEF08A"
              stroke="#CA8A04"
              strokeWidth="0.8"
              animate={{ opacity: [0.85, 1, 0.85] }}
              transition={{ duration: 1.1, repeat: Infinity }}
            />
          </motion.svg>
        );

      // ==========================================
      // 10: NOVIEMBRE - Hojas de Otoño y Bellota 🍂
      // ==========================================
      case 10:
        return (
          <motion.svg
            viewBox="0 0 48 48"
            width={size}
            height={size}
            fill="none"
            className="filter drop-shadow-[0_2px_4px_rgba(180,83,9,0.4)]"
            animate={{
              rotate: [-6, 6, -6],
              y: [0, -2, 0],
            }}
            transition={{
              duration: 2.5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            {/* Hoja de arce rojiza/dorada */}
            <path
              d="M24 8L27 15L34 14L30 20L36 24L29 27L31 34L24 29L17 34L19 27L12 24L18 20L14 14L21 15L24 8Z"
              fill="url(#nov-grad)"
              stroke="#B45309"
              strokeWidth="1"
            />
            {/* Vena central de la hoja */}
            <line x1="24" y1="12" x2="24" y2="35" stroke="#9A3412" strokeWidth="1.5" strokeLinecap="round" />
            {/* Pequeña bellota en la base */}
            <ellipse cx="33" cy="32" rx="4" ry="5" fill="#78350F" />
            <path d="M29 30C29 28 37 28 37 30Z" fill="#A16207" />
            <defs>
              <linearGradient id="nov-grad" x1="14" y1="8" x2="34" y2="34" gradientUnits="userSpaceOnUse">
                <stop stopColor="#EA580C" />
                <stop offset="0.6" stopColor="#F59E0B" />
                <stop offset="1" stopColor="#B45309" />
              </linearGradient>
            </defs>
          </motion.svg>
        );

      // ==========================================
      // 11: DICIEMBRE - Gorro Clásico de Navidad 🎅
      // ==========================================
      case 11:
      default:
        return (
          <motion.svg
            viewBox="0 0 48 48"
            width={size}
            height={size}
            fill="none"
            className="filter drop-shadow-[0_3px_6px_rgba(220,38,38,0.5)]"
            animate={{
              rotate: [-5, 4, -5],
              y: [0, -2.5, 0],
            }}
            transition={{
              duration: 2.2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            {/* Cono rojo del gorro curvado hacia la derecha */}
            <path
              d="M12 33C12 33 13 19 25 11C31 7 40 10 39 19C38 23 35 24 37 28C38 30 38 33 38 33H12Z"
              fill="url(#dec-grad)"
              stroke="#B91C1C"
              strokeWidth="1.2"
            />
            {/* Pliegue sombreado rojo */}
            <path
              d="M25 11C28 14 34 16 38 20"
              stroke="#991B1B"
              strokeWidth="1.8"
              strokeLinecap="round"
              opacity="0.8"
            />
            {/* Borde inferior blanco de algodón/nieve */}
            <rect
              x="9"
              y="32"
              width="31"
              height="8.5"
              rx="4.25"
              fill="#FFFFFF"
              stroke="#E2E8F0"
              strokeWidth="1"
            />
            {/* Borla blanca de nieve colgante animada */}
            <motion.circle
              cx="40"
              cy="23"
              r="5"
              fill="#FFFFFF"
              stroke="#E2E8F0"
              strokeWidth="1"
              animate={{
                scale: [1, 1.12, 1],
                y: [0, 1.5, 0],
              }}
              transition={{
                duration: 1.8,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
            {/* Destello de nieve */}
            <circle cx="39" cy="21.5" r="1.2" fill="#E0F2FE" />
            <defs>
              <linearGradient id="dec-grad" x1="12" y1="8" x2="38" y2="35" gradientUnits="userSpaceOnUse">
                <stop stopColor="#EF4444" />
                <stop offset="0.5" stopColor="#DC2626" />
                <stop offset="1" stopColor="#991B1B" />
              </linearGradient>
            </defs>
          </motion.svg>
        );
    }
  };

  return (
    <div
      className={`relative inline-flex items-center justify-center select-none pointer-events-none ${className}`}
      style={{ width: size, height: size }}
    >
      {renderAccessory()}
    </div>
  );
}
