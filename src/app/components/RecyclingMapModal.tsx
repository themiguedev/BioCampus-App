import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  X, MapPin, Droplet, FileText, Wine, Apple, CheckCircle2, 
  Info, Compass, Sparkles, Navigation, Layers
} from "lucide-react";

type WasteType = "plastic" | "paper" | "glass" | "organic";

export interface RecyclingPoint {
  id: string;
  num: number;
  name: string;
  zone: string;
  locationDesc: string;
  coords: { x: number; y: number };
  acceptedTypes: WasteType[];
  tips: string;
  status: "Activo" | "Operativo";
}

export const RECYCLING_POINTS: RecyclingPoint[] = [
  {
    id: "punto-cafeteria",
    num: 1,
    name: "Punto Cafetería Central",
    zone: "Cafetería y Feria de Comida",
    locationDesc: "Planta baja, terraza exterior frente a las mesas y entrada a la feria.",
    coords: { x: 385, y: 195 },
    acceptedTypes: ["plastic", "paper", "glass", "organic"],
    tips: "Ideal para botellas PET, vasos descartables limpios, latas y restos de comida.",
    status: "Operativo",
  },
  {
    id: "punto-biblioteca",
    num: 2,
    name: "Punto Biblioteca Central",
    zone: "Biblioteca Central URBE",
    locationDesc: "Hall de entrada principal, al lado de casilleros y zona de copias.",
    coords: { x: 430, y: 295 },
    acceptedTypes: ["paper", "plastic"],
    tips: "Contenedores especiales para hojas de examen, cuadernos sin espiral y botellas de agua.",
    status: "Operativo",
  },
  {
    id: "punto-plaza-estudiantes",
    num: 3,
    name: "Punto Plaza de los Estudiantes",
    zone: "Plaza Central / Bloque G",
    locationDesc: "Pérgola techada entre Bloque F y Bloque G (Laboratorios).",
    coords: { x: 360, y: 115 },
    acceptedTypes: ["plastic", "glass", "organic"],
    tips: "Punto de alta afluencia estudiantil; incluye depósito para botellas y recolección de tapas.",
    status: "Operativo",
  },
  {
    id: "punto-bloque-a",
    num: 4,
    name: "Punto Bloque A (Rectorado)",
    zone: "Bloque A · Administración",
    locationDesc: "Planta baja, pasillo de Atención al Estudiante y Caja.",
    coords: { x: 195, y: 335 },
    acceptedTypes: ["paper", "plastic"],
    tips: "Papel de oficina, sobres, folletos y envases de plástico ligeros.",
    status: "Operativo",
  },
  {
    id: "punto-bloques-bc",
    num: 5,
    name: "Punto Bloques B y C",
    zone: "Pasillo Interbloques B - C",
    locationDesc: "Pasillo peatonal techado entre aulas B-101 y C-102.",
    coords: { x: 145, y: 190 },
    acceptedTypes: ["plastic", "paper", "organic"],
    tips: "Fácil acceso para estudiantes durante el cambio de clases.",
    status: "Operativo",
  },
  {
    id: "punto-canchas",
    num: 6,
    name: "Punto Complejo Deportivo",
    zone: "Canchas Techadas URBE",
    locationDesc: "Acceso lateral de las canchas, junto a bebederos de hidratación.",
    coords: { x: 465, y: 390 },
    acceptedTypes: ["plastic", "glass"],
    tips: "Especialmente indicado para botellas deportivas isotónicas, tapas y envases de vidrio.",
    status: "Operativo",
  },
];

const WASTE_INFO: Record<WasteType, { label: string; emoji: string; color: string; bgBadge: string }> = {
  plastic: { label: "Plástico", emoji: "🧴", color: "#2563eb", bgBadge: "bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30" },
  paper:   { label: "Papel",    emoji: "📄", color: "#d97706", bgBadge: "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30" },
  glass:   { label: "Vidrio",   emoji: "🫙", color: "#059669", bgBadge: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30" },
  organic: { label: "Orgánico", emoji: "🍎", color: "#7c3aed", bgBadge: "bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/30" },
};

interface RecyclingMapModalProps {
  open: boolean;
  onClose: () => void;
  onSelectWasteType?: (type: WasteType) => void;
}

export function RecyclingMapModal({ open, onClose, onSelectWasteType }: RecyclingMapModalProps) {
  const [selectedPointId, setSelectedPointId] = useState<string>("punto-cafeteria");
  const [filterType, setFilterType] = useState<WasteType | "all">("all");
  const [activeTab, setActiveTab] = useState<"map" | "list">("map");

  if (!open) return null;

  const selectedPoint = RECYCLING_POINTS.find((p) => p.id === selectedPointId) || RECYCLING_POINTS[0];

  const filteredPoints = RECYCLING_POINTS.filter((p) => {
    if (filterType === "all") return true;
    return p.acceptedTypes.includes(filterType);
  });

  const handleSelectPoint = (point: RecyclingPoint) => {
    setSelectedPointId(point.id);
  };

  const handleChooseWasteAndClose = (type: WasteType) => {
    if (onSelectWasteType) {
      onSelectWasteType(type);
    }
    onClose();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/65 backdrop-blur-md"
          onClick={onClose}
        />

        {/* Modal Window */}
        <motion.div
          initial={{ scale: 0.92, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.92, opacity: 0, y: 20 }}
          transition={{ type: "spring", stiffness: 320, damping: 28 }}
          className="relative w-full max-w-2xl max-h-[92vh] flex flex-col bg-white dark:bg-[#0c2317] rounded-3xl shadow-2xl border border-[#52b788]/30 overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-black/10 dark:border-white/10 bg-gradient-to-r from-[#2d7a4f]/10 via-transparent to-[#52b788]/10 shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#2d7a4f] to-[#52b788] flex items-center justify-center text-white shadow-md">
                <Compass className="h-5 w-5 animate-pulse" />
              </div>
              <div>
                <h3 className="font-extrabold text-[#0f2e1f] dark:text-[#d8f3dc] text-lg leading-tight flex items-center gap-1.5">
                  Croquis del Campus URBE 🗺️
                </h3>
                <p className="text-xs text-[#5a7a68] dark:text-[#8fcc9e]">
                  Puntos ecológicos y contenedores clasificados
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              aria-label="Cerrar croquis"
              className="w-9 h-9 rounded-full bg-black/5 dark:bg-white/10 flex items-center justify-center text-[#5a7a68] dark:text-[#8fcc9e] hover:bg-black/10 dark:hover:bg-white/20 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Filter Bar & View Selector */}
          <div className="px-5 py-3 border-b border-black/5 dark:border-white/5 bg-black/[0.02] dark:bg-white/[0.02] flex flex-wrap items-center justify-between gap-2 shrink-0">
            {/* Filter chips */}
            <div className="flex items-center gap-1.5 overflow-x-auto py-0.5 no-scrollbar max-w-full">
              <button
                type="button"
                onClick={() => setFilterType("all")}
                className={`px-2.5 py-1 rounded-full text-xs font-bold transition-all whitespace-nowrap ${
                  filterType === "all"
                    ? "bg-[#2d7a4f] text-white shadow-sm"
                    : "bg-black/5 dark:bg-white/5 text-[#5a7a68] dark:text-[#8fcc9e] hover:bg-black/10"
                }`}
              >
                Todos ({RECYCLING_POINTS.length})
              </button>

              {(["plastic", "paper", "glass", "organic"] as WasteType[]).map((type) => {
                const info = WASTE_INFO[type];
                const isSelected = filterType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setFilterType(type)}
                    className={`px-2.5 py-1 rounded-full text-xs font-semibold flex items-center gap-1 transition-all whitespace-nowrap border ${
                      isSelected
                        ? "bg-[#2d7a4f] text-white border-transparent shadow-sm"
                        : "border-black/10 dark:border-white/10 text-[#5a7a68] dark:text-[#8fcc9e] hover:bg-black/5"
                    }`}
                  >
                    <span>{info.emoji}</span>
                    <span>{info.label}</span>
                  </button>
                );
              })}
            </div>

            {/* View Mode Toggle */}
            <div className="flex items-center gap-1 bg-black/5 dark:bg-white/10 p-0.5 rounded-xl ml-auto">
              <button
                type="button"
                onClick={() => setActiveTab("map")}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
                  activeTab === "map"
                    ? "bg-white dark:bg-[#163f28] text-[#2d7a4f] dark:text-[#52b788] shadow-xs"
                    : "text-[#5a7a68] dark:text-[#8fcc9e]"
                }`}
              >
                <Compass className="w-3.5 h-3.5" /> Croquis
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("list")}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
                  activeTab === "list"
                    ? "bg-white dark:bg-[#163f28] text-[#2d7a4f] dark:text-[#52b788] shadow-xs"
                    : "text-[#5a7a68] dark:text-[#8fcc9e]"
                }`}
              >
                <Layers className="w-3.5 h-3.5" /> Lista ({filteredPoints.length})
              </button>
            </div>
          </div>

          {/* Scrollable Content Area */}
          <div className="overflow-y-auto flex-1 p-4 sm:p-5 space-y-4">
            
            {activeTab === "map" ? (
              <>
                {/* SVG Croquis Canvas */}
                <div className="relative w-full rounded-2xl overflow-hidden border border-[#52b788]/25 bg-[#edf7ed] dark:bg-[#071910] shadow-inner select-none">
                  
                  {/* Subtle Map Title Tag */}
                  <div className="absolute top-2.5 left-3 z-10 pointer-events-none flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/80 dark:bg-black/60 backdrop-blur-xs border border-black/10 dark:border-white/10 text-[10px] font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">
                    <span className="w-2 h-2 rounded-full bg-[#52b788] animate-ping" />
                    <span>PLANO ESQUEMÁTICO · URBE</span>
                  </div>

                  {/* Compass Rose */}
                  <div className="absolute top-2.5 right-3 z-10 pointer-events-none flex flex-col items-center justify-center p-1.5 rounded-lg bg-white/80 dark:bg-black/60 backdrop-blur-xs border border-black/10 dark:border-white/10 text-[9px] font-black text-[#2d7a4f] dark:text-[#52b788]">
                    <span>▲ N</span>
                  </div>

                  <svg
                    viewBox="0 0 600 440"
                    className="w-full h-auto block"
                    style={{ minHeight: "260px" }}
                  >
                    <defs>
                      {/* Gradient for buildings */}
                      <linearGradient id="buildingGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
                        <stop offset="100%" stopColor="#e8f5e9" stopOpacity="0.9" />
                      </linearGradient>
                      <linearGradient id="buildingGradDark" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#1e3e2b" />
                        <stop offset="100%" stopColor="#132b1e" />
                      </linearGradient>

                      {/* Filter for glow */}
                      <filter id="markerGlow" x="-30%" y="-30%" width="160%" height="160%">
                        <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#2d7a4f" floodOpacity="0.5" />
                      </filter>
                      <filter id="activeMarkerGlow" x="-50%" y="-50%" width="200%" height="200%">
                        <feDropShadow dx="0" dy="3" stdDeviation="6" floodColor="#10b981" floodOpacity="0.8" />
                      </filter>
                    </defs>

                    {/* Background Lawn & Greenery */}
                    <rect x="0" y="0" width="600" height="440" fill="#e8f4ea" className="dark:fill-[#081b11]" />

                    {/* Surrounding Road - Prolongación Circunvalación 2 / Av. Goajira (Sur) */}
                    <rect x="0" y="420" width="600" height="20" fill="#cbd5e1" className="dark:fill-[#1e293b]" />
                    <line x1="0" y1="430" x2="600" y2="430" stroke="#f8fafc" strokeWidth="2" strokeDasharray="10 8" opacity="0.8" />
                    <text x="300" y="434" textAnchor="middle" fill="#64748b" className="dark:fill-[#94a3b8]" fontSize="9" fontWeight="700">
                      AV. GOAJIRA / ACCESO PRINCIPAL
                    </text>

                    {/* Estacionamiento Norte / Perímetro */}
                    <rect x="30" y="10" width="540" height="35" rx="6" fill="#e2e8f0" className="dark:fill-[#17251d]" stroke="#cbd5e1" strokeWidth="1" strokeDasharray="6 4" />
                    <text x="300" y="32" textAnchor="middle" fill="#94a3b8" fontSize="10" fontWeight="600">
                      🅿️ ZONA DE ESTACIONAMIENTO GENERAL
                    </text>

                    {/* Pedestrian Walkways (Senderos peatonales sombreados) */}
                    {/* Walkway Sur hacia el centro */}
                    <path
                      d="M 300 420 L 300 330 L 220 330 M 300 330 L 390 330 M 300 330 L 300 230"
                      fill="none"
                      stroke="#dbeafe"
                      className="dark:stroke-[#1d3528]"
                      strokeWidth="20"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    {/* Main Cross pathways */}
                    <path
                      d="M 140 330 L 140 140 L 290 140 L 290 80 M 140 230 L 400 230 L 400 140 L 450 140 M 300 230 L 440 230 L 440 330 L 500 330 M 440 330 L 470 380"
                      fill="none"
                      stroke="#dbeafe"
                      className="dark:stroke-[#1d3528]"
                      strokeWidth="16"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />

                    {/* Walkway inner path line markings */}
                    <path
                      d="M 140 330 L 140 140 L 290 140 M 140 230 L 440 230 M 300 420 L 300 140 M 440 230 L 440 380"
                      fill="none"
                      stroke="#93c5fd"
                      className="dark:stroke-[#2e5340]"
                      strokeWidth="2"
                      strokeDasharray="4 4"
                    />

                    {/* Central Plaza / Jardín Central (Green circular area) */}
                    <circle cx="280" cy="230" r="48" fill="#c7e6c9" className="dark:fill-[#143d26]" stroke="#81c784" strokeWidth="2" />
                    <circle cx="280" cy="230" r="28" fill="#a5d6a7" className="dark:fill-[#1b4d31]" />
                    <text x="280" y="233" textAnchor="middle" fill="#1b5e20" className="dark:fill-[#a7f3d0]" fontSize="9" fontWeight="800">
                      JARDÍN CENTRAL
                    </text>
                    <text x="280" y="244" textAnchor="middle" fill="#2e7d32" className="dark:fill-[#6ee7b7]" fontSize="7.5">
                      🌳 Plaza Verde
                    </text>

                    {/* Decorative trees on campus */}
                    {[
                      { x: 215, y: 195 }, { x: 220, y: 265 }, { x: 335, y: 210 }, { x: 340, y: 270 },
                      { x: 60, y: 80 }, { x: 200, y: 75 }, { x: 550, y: 140 }, { x: 550, y: 260 }
                    ].map((tree, i) => (
                      <g key={i}>
                        <circle cx={tree.x} cy={tree.y} r="7" fill="#4ade80" opacity="0.6" />
                        <circle cx={tree.x} cy={tree.y} r="4" fill="#16a34a" opacity="0.8" />
                      </g>
                    ))}

                    {/* EDIFICIOS (BUILDINGS) */}

                    {/* Bloque A - Rectorado & Administración */}
                    <g className="cursor-pointer" onClick={() => setSelectedPointId("punto-bloque-a")}>
                      <rect x="70" y="300" width="115" height="58" rx="8" fill="#ffffff" className="dark:fill-[#173b27]" stroke="#2d7a4f" strokeWidth="2" />
                      <rect x="70" y="300" width="115" height="12" rx="6" fill="#2d7a4f" />
                      <text x="127" y="309" textAnchor="middle" fill="#ffffff" fontSize="8" fontWeight="800">🏛️ BLOQUE A</text>
                      <text x="127" y="328" textAnchor="middle" fill="#0f2e1f" className="dark:fill-[#d8f3dc]" fontSize="10" fontWeight="700">Rectorado</text>
                      <text x="127" y="342" textAnchor="middle" fill="#5a7a68" className="dark:fill-[#8fcc9e]" fontSize="8">Admisiones / Caja</text>
                    </g>

                    {/* Bloque B - Aulas */}
                    <g className="cursor-pointer" onClick={() => setSelectedPointId("punto-bloques-bc")}>
                      <rect x="70" y="210" width="115" height="52" rx="8" fill="#ffffff" className="dark:fill-[#173b27]" stroke="#2d7a4f" strokeWidth="2" />
                      <rect x="70" y="210" width="115" height="12" rx="6" fill="#3b82f6" />
                      <text x="127" y="219" textAnchor="middle" fill="#ffffff" fontSize="8" fontWeight="800">🏫 BLOQUE B</text>
                      <text x="127" y="238" textAnchor="middle" fill="#0f2e1f" className="dark:fill-[#d8f3dc]" fontSize="10" fontWeight="700">Aulas de Clases</text>
                      <text x="127" y="251" textAnchor="middle" fill="#5a7a68" className="dark:fill-[#8fcc9e]" fontSize="8">Piso 1, 2 y 3</text>
                    </g>

                    {/* Bloque C - Aulas */}
                    <g className="cursor-pointer" onClick={() => setSelectedPointId("punto-bloques-bc")}>
                      <rect x="70" y="120" width="115" height="52" rx="8" fill="#ffffff" className="dark:fill-[#173b27]" stroke="#2d7a4f" strokeWidth="2" />
                      <rect x="70" y="120" width="115" height="12" rx="6" fill="#3b82f6" />
                      <text x="127" y="129" textAnchor="middle" fill="#ffffff" fontSize="8" fontWeight="800">🏫 BLOQUE C</text>
                      <text x="127" y="148" textAnchor="middle" fill="#0f2e1f" className="dark:fill-[#d8f3dc]" fontSize="10" fontWeight="700">Aulas de Clases</text>
                      <text x="127" y="161" textAnchor="middle" fill="#5a7a68" className="dark:fill-[#8fcc9e]" fontSize="8">Piso 1, 2 y 3</text>
                    </g>

                    {/* Bloque F - Aulas & Humanidades */}
                    <g className="cursor-pointer" onClick={() => setSelectedPointId("punto-plaza-estudiantes")}>
                      <rect x="235" y="60" width="110" height="48" rx="8" fill="#ffffff" className="dark:fill-[#173b27]" stroke="#2d7a4f" strokeWidth="2" />
                      <rect x="235" y="60" width="110" height="12" rx="6" fill="#10b981" />
                      <text x="290" y="69" textAnchor="middle" fill="#ffffff" fontSize="8" fontWeight="800">🏢 BLOQUE F</text>
                      <text x="290" y="88" textAnchor="middle" fill="#0f2e1f" className="dark:fill-[#d8f3dc]" fontSize="9.5" fontWeight="700">Aulas y Decanatos</text>
                    </g>

                    {/* Bloque G - Laboratorios de Ingeniería y Computación */}
                    <g className="cursor-pointer" onClick={() => setSelectedPointId("punto-plaza-estudiantes")}>
                      <rect x="375" y="60" width="145" height="48" rx="8" fill="#ffffff" className="dark:fill-[#173b27]" stroke="#2d7a4f" strokeWidth="2" />
                      <rect x="375" y="60" width="145" height="12" rx="6" fill="#8b5cf6" />
                      <text x="447" y="69" textAnchor="middle" fill="#ffffff" fontSize="8" fontWeight="800">🔬 BLOQUE G · LABORATORIOS</text>
                      <text x="447" y="88" textAnchor="middle" fill="#0f2e1f" className="dark:fill-[#d8f3dc]" fontSize="9.5" fontWeight="700">Informática / Electrónica</text>
                    </g>

                    {/* Cafetería Central & Feria de Comida */}
                    <g className="cursor-pointer" onClick={() => setSelectedPointId("punto-cafeteria")}>
                      <rect x="375" y="150" width="145" height="65" rx="8" fill="#fffbeb" className="dark:fill-[#252516]" stroke="#f59e0b" strokeWidth="2" />
                      <rect x="375" y="150" width="145" height="13" rx="6" fill="#f59e0b" />
                      <text x="447" y="160" textAnchor="middle" fill="#ffffff" fontSize="8.5" fontWeight="800">☕ CAFETERÍA CENTRAL</text>
                      <text x="447" y="181" textAnchor="middle" fill="#78350f" className="dark:fill-[#fef08a]" fontSize="11" fontWeight="800">Feria de Comida</text>
                      <text x="447" y="196" textAnchor="middle" fill="#92400e" className="dark:fill-[#fde047]" fontSize="8.5">Mesas y Zona Social</text>
                    </g>

                    {/* Biblioteca Central */}
                    <g className="cursor-pointer" onClick={() => setSelectedPointId("punto-biblioteca")}>
                      <rect x="390" y="260" width="130" height="68" rx="8" fill="#f0fdf4" className="dark:fill-[#112f1d]" stroke="#14b8a6" strokeWidth="2" />
                      <rect x="390" y="260" width="130" height="13" rx="6" fill="#14b8a6" />
                      <text x="455" y="270" textAnchor="middle" fill="#ffffff" fontSize="8.5" fontWeight="800">📚 BIBLIOTECA CENTRAL</text>
                      <text x="455" y="291" textAnchor="middle" fill="#134e4a" className="dark:fill-[#99f6e4]" fontSize="11" fontWeight="800">Salas de Lectura</text>
                      <text x="455" y="306" textAnchor="middle" fill="#0f766e" className="dark:fill-[#5eead4]" fontSize="8.5">Cubículos y Recursos</text>
                    </g>

                    {/* Canchas Deportivas */}
                    <g className="cursor-pointer" onClick={() => setSelectedPointId("punto-canchas")}>
                      <rect x="420" y="360" width="135" height="50" rx="8" fill="#f8fafc" className="dark:fill-[#1e293b]" stroke="#64748b" strokeWidth="2" />
                      <rect x="420" y="360" width="135" height="12" rx="6" fill="#64748b" />
                      <text x="487" y="369" textAnchor="middle" fill="#ffffff" fontSize="8" fontWeight="800">⚽ CANCHAS DEPORTIVAS</text>
                      <text x="487" y="388" textAnchor="middle" fill="#334155" className="dark:fill-[#cbd5e1]" fontSize="10" fontWeight="700">Área Deportiva Techada</text>
                    </g>

                    {/* Portal de Entrada Principal (Sur) */}
                    <g>
                      <rect x="250" y="392" width="100" height="24" rx="6" fill="#0f2e1f" stroke="#52b788" strokeWidth="1.5" />
                      <text x="300" y="407" textAnchor="middle" fill="#ffffff" fontSize="9" fontWeight="800">
                        🚪 PORTAL ENTRADA URBE
                      </text>
                    </g>

                    {/* ========================================================= */}
                    {/* HIGHLIGHTED RECYCLING STATIONS (PUNTOS DE RECICLAJE) */}
                    {/* ========================================================= */}
                    {RECYCLING_POINTS.map((pt) => {
                      const isSelected = selectedPointId === pt.id;
                      const isMatchingFilter = filterType === "all" || pt.acceptedTypes.includes(filterType);
                      const primaryFilterColor = filterType !== "all" ? WASTE_INFO[filterType].color : "#2d7a4f";

                      return (
                        <g
                          key={pt.id}
                          className="cursor-pointer transition-all duration-200"
                          onClick={() => handleSelectPoint(pt)}
                          opacity={isMatchingFilter ? 1 : 0.35}
                        >
                          {/* Pulsing Beacon Ring */}
                          {isMatchingFilter && (
                            <circle
                              cx={pt.coords.x}
                              cy={pt.coords.y}
                              r={isSelected ? 22 : 16}
                              fill="none"
                              stroke={isSelected ? "#10b981" : primaryFilterColor}
                              strokeWidth={isSelected ? 3 : 2}
                              opacity={isSelected ? 0.9 : 0.6}
                            >
                              <animate
                                attributeName="r"
                                values={isSelected ? "18;28;18" : "12;20;12"}
                                dur={isSelected ? "1.6s" : "2.4s"}
                                repeatCount="indefinite"
                              />
                              <animate
                                attributeName="opacity"
                                values="0.9;0.1;0.9"
                                dur={isSelected ? "1.6s" : "2.4s"}
                                repeatCount="indefinite"
                              />
                            </circle>
                          )}

                          {/* Outer pin halo */}
                          <circle
                            cx={pt.coords.x}
                            cy={pt.coords.y}
                            r={isSelected ? 16 : 13}
                            fill={isSelected ? "#10b981" : "#1b4d31"}
                            filter={isSelected ? "url(#activeMarkerGlow)" : "url(#markerGlow)"}
                            stroke="#ffffff"
                            strokeWidth="2.5"
                          />

                          {/* Pin Icon / Number */}
                          <text
                            x={pt.coords.x}
                            y={pt.coords.y + 4}
                            textAnchor="middle"
                            fill="#ffffff"
                            fontSize={isSelected ? "12" : "10"}
                            fontWeight="900"
                          >
                            ♻️
                          </text>

                          {/* Number Badge Tag */}
                          <g transform={`translate(${pt.coords.x + 8}, ${pt.coords.y - 14})`}>
                            <circle cx="5" cy="5" r="7" fill={isSelected ? "#f59e0b" : "#2d7a4f"} stroke="#ffffff" strokeWidth="1.5" />
                            <text x="5" y="8" textAnchor="middle" fill="#ffffff" fontSize="8" fontWeight="900">
                              {pt.num}
                            </text>
                          </g>

                          {/* Floating Label for Selected Point */}
                          {isSelected && (
                            <g transform={`translate(${pt.coords.x}, ${pt.coords.y - 24})`}>
                              <rect
                                x="-55"
                                y="-18"
                                width="110"
                                height="18"
                                rx="9"
                                fill="#0f2e1f"
                                stroke="#52b788"
                                strokeWidth="1.5"
                              />
                              <text
                                x="0"
                                y="-6"
                                textAnchor="middle"
                                fill="#ffffff"
                                fontSize="8.5"
                                fontWeight="800"
                              >
                                {pt.name}
                              </text>
                            </g>
                          )}
                        </g>
                      );
                    })}
                  </svg>
                </div>

                {/* Legend bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-black/[0.03] dark:bg-white/[0.03] border border-black/5 dark:border-white/5 text-[11px] text-[#5a7a68] dark:text-[#8fcc9e]">
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-[#10b981] border border-white inline-block shrink-0" />
                    <span className="font-semibold text-[#0f2e1f] dark:text-[#d8f3dc]">Punto de Reciclaje (Toca para ver)</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-md bg-[#2d7a4f]/20 border border-[#2d7a4f] inline-block shrink-0" />
                    <span>Bloques / Aulas</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-[#81c784] inline-block shrink-0" />
                    <span>Áreas Verdes</span>
                  </div>
                </div>

                {/* Selected Point Details Card */}
                {selectedPoint && (
                  <motion.div
                    key={selectedPoint.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25 }}
                    className="p-4 rounded-2xl bg-gradient-to-br from-white to-[#f0fdf4] dark:from-[#112a1d] dark:to-[#0d2217] border-2 border-[#52b788]/40 shadow-lg space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2.5">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#2d7a4f] to-[#52b788] flex items-center justify-center text-white font-extrabold text-base shadow-sm shrink-0">
                          #{selectedPoint.num}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-black text-[#0f2e1f] dark:text-[#d8f3dc] text-sm sm:text-base leading-tight">
                              {selectedPoint.name}
                            </h4>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#52b788]/20 text-[#2d7a4f] dark:text-[#52b788] flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" /> {selectedPoint.status}
                            </span>
                          </div>
                          <p className="text-xs text-[#5a7a68] dark:text-[#8fcc9e] flex items-center gap-1 mt-0.5">
                            <MapPin className="w-3.5 h-3.5 text-[#2d7a4f] dark:text-[#52b788] shrink-0" />
                            <span>{selectedPoint.zone}</span>
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="text-xs text-[#284e37] dark:text-[#b7e4c7] bg-white/60 dark:bg-black/20 p-2.5 rounded-xl border border-black/5 dark:border-white/5 space-y-1">
                      <p><span className="font-bold">📍 Ubicación:</span> {selectedPoint.locationDesc}</p>
                      <p><span className="font-bold">💡 Tip de uso:</span> {selectedPoint.tips}</p>
                    </div>

                    {/* Available Containers at this point */}
                    <div>
                      <p className="text-[11px] font-bold text-[#5a7a68] dark:text-[#8fcc9e] uppercase tracking-wide mb-1.5">
                        Contenedores disponibles en este punto:
                      </p>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {selectedPoint.acceptedTypes.map((type) => {
                          const info = WASTE_INFO[type];
                          return (
                            <button
                              key={type}
                              type="button"
                              onClick={() => handleChooseWasteAndClose(type)}
                              className={`p-2 rounded-xl border text-left flex items-center gap-2 transition-all hover:scale-[1.02] active:scale-[0.98] ${info.bgBadge}`}
                            >
                              <span className="text-lg">{info.emoji}</span>
                              <div className="overflow-hidden">
                                <p className="font-bold text-xs leading-none">{info.label}</p>
                                <span className="text-[9px] opacity-80 leading-none mt-0.5 inline-block">Toca p/ reciclar</span>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </motion.div>
                )}
              </>
            ) : (
              /* List Mode View */
              <div className="space-y-3">
                {filteredPoints.map((pt) => {
                  const isSelected = selectedPointId === pt.id;
                  return (
                    <div
                      key={pt.id}
                      onClick={() => {
                        setSelectedPointId(pt.id);
                        setActiveTab("map");
                      }}
                      className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
                        isSelected
                          ? "bg-white dark:bg-[#163f28] border-[#2d7a4f] dark:border-[#52b788] shadow-md ring-2 ring-[#52b788]/20"
                          : "bg-white/50 dark:bg-white/5 border-black/10 dark:border-white/10 hover:bg-white dark:hover:bg-white/10"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2.5">
                          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#2d7a4f] to-[#52b788] flex items-center justify-center text-white font-extrabold text-xs shadow-xs shrink-0">
                            #{pt.num}
                          </div>
                          <div>
                            <h4 className="font-bold text-[#0f2e1f] dark:text-[#d8f3dc] text-sm">
                              {pt.name}
                            </h4>
                            <p className="text-xs text-[#5a7a68] dark:text-[#8fcc9e] flex items-center gap-1 mt-0.5">
                              <MapPin className="w-3 h-3 text-[#52b788]" /> {pt.zone}
                            </p>
                            <p className="text-[11px] text-[#5a7a68] dark:text-[#8fcc9e] mt-1">
                              {pt.locationDesc}
                            </p>
                          </div>
                        </div>

                        <span className="text-[10px] font-bold px-2 py-1 rounded-lg bg-[#52b788]/15 text-[#2d7a4f] dark:text-[#52b788] whitespace-nowrap">
                          Ver en mapa →
                        </span>
                      </div>

                      {/* Containers badges */}
                      <div className="flex flex-wrap gap-1 mt-2.5 pt-2 border-t border-black/5 dark:border-white/5">
                        {pt.acceptedTypes.map((t) => (
                          <span
                            key={t}
                            className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border ${WASTE_INFO[t].bgBadge}`}
                          >
                            {WASTE_INFO[t].emoji} {WASTE_INFO[t].label}
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

          </div>

          {/* Footer Action */}
          <div className="p-4 border-t border-black/10 dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.02] flex items-center justify-between gap-3 shrink-0">
            <p className="text-xs text-[#5a7a68] dark:text-[#8fcc9e] hidden sm:block">
              Tip: Toca cualquier material para empezar a registrar reciclaje.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[#2d7a4f] hover:bg-[#1f5a38] text-white text-xs font-bold transition-all shadow-md ml-auto"
            >
              Cerrar Croquis
            </button>
          </div>

        </motion.div>
      </div>
    </AnimatePresence>
  );
}
