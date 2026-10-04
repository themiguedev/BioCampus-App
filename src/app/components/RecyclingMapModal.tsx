import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  X, MapPin, Droplet, FileText, Wine, Apple, CheckCircle2, 
  Compass, Sparkles, Navigation, Layers, ZoomIn, ZoomOut, RotateCcw
} from "lucide-react";
import urbeMapImg from "../../assets/mapa_urbe_croquis.png";

type WasteType = "plastic" | "paper" | "glass" | "organic";

export interface RecyclingPoint {
  id: string;
  num: number;
  name: string;
  zone: string;
  building: string;
  locationDesc: string;
  coords: { x: number; y: number }; // SVG coordinates based on 1024 x 744 map
  acceptedTypes: WasteType[];
  tips: string;
  status: "Operativo" | "Activo";
}

export const RECYCLING_POINTS: RecyclingPoint[] = [
  {
    id: "punto-central-urbe",
    num: 1,
    name: "Punto Edificio Central URBE",
    building: "Universidad Rafael Belloso Chacín (URBE)",
    zone: "Edificio Central · Cafetería y Feria de Comida",
    locationDesc: "Planta baja del Edificio Central, acceso a la feria de comida y mesas centrales.",
    coords: { x: 442, y: 355 },
    acceptedTypes: ["plastic", "paper", "glass", "organic"],
    tips: "Punto principal de alta afluencia. Ideal para botellas PET, bandejas descartables limpias y residuos orgánicos.",
    status: "Operativo",
  },
  {
    id: "punto-biblioteca",
    num: 2,
    name: "Punto Biblioteca Central",
    building: "Biblioteca",
    zone: "Biblioteca Central URBE",
    locationDesc: "Hall de entrada principal, pasillo junto a casilleros y módulos de estudio.",
    coords: { x: 505, y: 245 },
    acceptedTypes: ["paper", "plastic"],
    tips: "Contenedores especiales para hojas de examen, copias, cuadernos sin espiral y botellas de agua.",
    status: "Operativo",
  },
  {
    id: "punto-bloque-g",
    num: 3,
    name: "Punto Bloque G",
    building: "Bloque G",
    zone: "Bloque G · Laboratorios de Computación e Ingeniería",
    locationDesc: "Planta baja del Bloque G, pasillo techado frente a laboratorios de informática.",
    coords: { x: 260, y: 530 },
    acceptedTypes: ["plastic", "glass", "organic"],
    tips: "Depósito para botellas plásticas PET, tapas y refrigerios tras sesiones en laboratorios.",
    status: "Operativo",
  },
  {
    id: "punto-bloques-abc",
    num: 4,
    name: "Punto Bloques A, B y C",
    building: "Bloque B / Bloque C",
    zone: "Pasillo Peatonal Interbloques (A, B, C)",
    locationDesc: "Caminería techada central conectando el Bloque B con el Bloque C.",
    coords: { x: 395, y: 460 },
    acceptedTypes: ["plastic", "paper", "organic"],
    tips: "Paso constante de estudiantes entre cambio de clases en aulas.",
    status: "Operativo",
  },
  {
    id: "punto-rectorado",
    num: 5,
    name: "Punto Rectorado y Auditorio",
    building: "Rectorado / Auditorio",
    zone: "Sector Administrativo y Cultural",
    locationDesc: "Explanada entre el Auditorio y la entrada principal de Rectorado.",
    coords: { x: 585, y: 520 },
    acceptedTypes: ["paper", "plastic"],
    tips: "Recolección de papel administrativo, sobres de correspondencia y envases personales.",
    status: "Operativo",
  },
  {
    id: "punto-bloque-f",
    num: 6,
    name: "Punto Bloque F y Bloque E",
    building: "Bloque F / Bloque E",
    zone: "Bloque F y E · Aulas y Decanatos",
    locationDesc: "Pasillo exterior de acceso central a las aulas del Bloque F y Bloque E.",
    coords: { x: 610, y: 345 },
    acceptedTypes: ["plastic", "paper"],
    tips: "Acceso directo para estudiantes de Humanidades, Comunicación Social y Decanatos.",
    status: "Operativo",
  },
  {
    id: "punto-canchas",
    num: 7,
    name: "Punto Canchas Deportivas",
    building: "Cancha Multiusos / Cancha de Softbol",
    zone: "Complejo Deportivo URBE",
    locationDesc: "Acceso lateral de las Canchas Multiusos junto a bebederos de hidratación.",
    coords: { x: 360, y: 155 },
    acceptedTypes: ["plastic", "glass"],
    tips: "Especial para botellas deportivas isotónicas, tapas y recipientes de hidratación.",
    status: "Operativo",
  },
  {
    id: "punto-estacionamiento",
    num: 8,
    name: "Punto Estacionamiento y Talleres",
    building: "Estacionamiento / Taller",
    zone: "Estacionamiento General Oeste",
    locationDesc: "Caminería de acceso peatonal desde el estacionamiento hacia Talleres y Bloque G.",
    coords: { x: 235, y: 260 },
    acceptedTypes: ["plastic", "paper"],
    tips: "Punto de llegada y salida vehicular del campus.",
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
  const [selectedPointId, setSelectedPointId] = useState<string>("punto-central-urbe");
  const [filterType, setFilterType] = useState<WasteType | "all">("all");
  const [activeTab, setActiveTab] = useState<"map" | "list">("map");
  const [zoomLevel, setZoomLevel] = useState<number>(1);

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

  const handleZoomIn = () => setZoomLevel((z) => Math.min(Number((z + 0.3).toFixed(1)), 2.2));
  const handleZoomOut = () => setZoomLevel((z) => Math.max(Number((z - 0.3).toFixed(1)), 1));
  const handleResetZoom = () => setZoomLevel(1);

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/75 backdrop-blur-md"
          onClick={onClose}
        />

        {/* Modal Window */}
        <motion.div
          initial={{ scale: 0.92, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.92, opacity: 0, y: 20 }}
          transition={{ type: "spring", stiffness: 320, damping: 28 }}
          className="relative w-full max-w-3xl max-h-[92vh] flex flex-col bg-white dark:bg-[#0c2317] rounded-3xl shadow-2xl border border-[#52b788]/30 overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 sm:px-5 py-3.5 border-b border-black/10 dark:border-white/10 bg-gradient-to-r from-[#2d7a4f]/10 via-transparent to-[#52b788]/10 shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#2d7a4f] to-[#52b788] flex items-center justify-center text-white shadow-md">
                <Compass className="h-5 w-5 animate-spin-slow" />
              </div>
              <div>
                <h3 className="font-extrabold text-[#0f2e1f] dark:text-[#d8f3dc] text-base sm:text-lg leading-tight flex items-center gap-1.5">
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

          {/* Filter Bar & View Mode Toggle */}
          <div className="px-4 sm:px-5 py-2.5 border-b border-black/5 dark:border-white/5 bg-black/[0.02] dark:bg-white/[0.02] flex flex-wrap items-center justify-between gap-2 shrink-0">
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
          <div className="overflow-y-auto flex-1 p-3 sm:p-5 space-y-3 sm:space-y-4">
            
            {activeTab === "map" ? (
              <>
                {/* Official Croquis Container with SVG overlay */}
                <div className="relative w-full rounded-2xl overflow-hidden border border-[#52b788]/30 bg-[#d8caa8]/30 shadow-inner select-none">
                  
                  {/* Floating Map Info Tag */}
                  <div className="absolute top-2.5 left-2.5 z-20 pointer-events-none flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/90 dark:bg-black/80 backdrop-blur-xs border border-black/10 dark:border-white/10 text-[10px] font-bold text-[#0f2e1f] dark:text-[#d8f3dc] shadow-sm">
                    <span className="w-2 h-2 rounded-full bg-[#10b981] animate-ping" />
                    <span>PLANO OFICIAL · CAMPUS URBE</span>
                  </div>

                  {/* Zoom Controls */}
                  <div className="absolute top-2.5 right-2.5 z-20 flex items-center gap-1 bg-white/90 dark:bg-black/80 backdrop-blur-xs p-1 rounded-xl border border-black/10 dark:border-white/10 shadow-sm">
                    <button
                      type="button"
                      onClick={handleZoomIn}
                      aria-label="Acercar mapa"
                      className="p-1.5 hover:bg-black/5 dark:hover:bg-white/10 rounded-lg text-[#0f2e1f] dark:text-[#d8f3dc]"
                      title="Acercar"
                    >
                      <ZoomIn className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={handleZoomOut}
                      aria-label="Alejar mapa"
                      className="p-1.5 hover:bg-black/5 dark:hover:bg-white/10 rounded-lg text-[#0f2e1f] dark:text-[#d8f3dc]"
                      title="Alejar"
                    >
                      <ZoomOut className="w-4 h-4" />
                    </button>
                    {zoomLevel > 1 && (
                      <button
                        type="button"
                        onClick={handleResetZoom}
                        aria-label="Restablecer zoom"
                        className="p-1.5 hover:bg-black/5 dark:hover:bg-white/10 rounded-lg text-[#2d7a4f] dark:text-[#52b788]"
                        title="Restablecer vista"
                      >
                        <RotateCcw className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {/* Zoomable Wrapper */}
                  <div
                    className="overflow-hidden transition-transform duration-300 ease-out origin-center"
                    style={{ transform: `scale(${zoomLevel})` }}
                  >
                    <svg
                      viewBox="0 0 1024 744"
                      className="w-full h-auto block"
                      style={{ minHeight: "260px" }}
                    >
                      <defs>
                        <filter id="markerGlow" x="-30%" y="-30%" width="160%" height="160%">
                          <feDropShadow dx="0" dy="2" stdDeviation="4" floodColor="#2d7a4f" floodOpacity="0.6" />
                        </filter>
                        <filter id="activeMarkerGlow" x="-50%" y="-50%" width="200%" height="200%">
                          <feDropShadow dx="0" dy="4" stdDeviation="8" floodColor="#10b981" floodOpacity="0.95" />
                        </filter>
                      </defs>

                      {/* Official Croquis Image Background */}
                      <image
                        href={urbeMapImg}
                        x="0"
                        y="0"
                        width="1024"
                        height="744"
                        preserveAspectRatio="xMidYMid meet"
                      />

                      {/* Interactive Building Click Hitboxes */}
                      {/* Bloque G */}
                      <rect
                        x="200" y="450" width="115" height="155" rx="8"
                        fill="transparent"
                        className="cursor-pointer hover:fill-[#2d7a4f]/15 transition-colors"
                        onClick={() => setSelectedPointId("punto-bloque-g")}
                      >
                        <title>Bloque G</title>
                      </rect>

                      {/* Bloque A */}
                      <rect
                        x="345" y="540" width="135" height="80" rx="8"
                        fill="transparent"
                        className="cursor-pointer hover:fill-[#2d7a4f]/15 transition-colors"
                        onClick={() => setSelectedPointId("punto-bloques-abc")}
                      >
                        <title>Bloque A</title>
                      </rect>

                      {/* Bloque B */}
                      <rect
                        x="330" y="460" width="135" height="70" rx="8"
                        fill="transparent"
                        className="cursor-pointer hover:fill-[#2d7a4f]/15 transition-colors"
                        onClick={() => setSelectedPointId("punto-bloques-abc")}
                      >
                        <title>Bloque B</title>
                      </rect>

                      {/* Bloque C */}
                      <rect
                        x="325" y="385" width="130" height="60" rx="8"
                        fill="transparent"
                        className="cursor-pointer hover:fill-[#2d7a4f]/15 transition-colors"
                        onClick={() => setSelectedPointId("punto-bloques-abc")}
                      >
                        <title>Bloque C</title>
                      </rect>

                      {/* Central URBE building */}
                      <rect
                        x="315" y="275" width="250" height="155" rx="10"
                        fill="transparent"
                        className="cursor-pointer hover:fill-[#2d7a4f]/15 transition-colors"
                        onClick={() => setSelectedPointId("punto-central-urbe")}
                      >
                        <title>Edificio Central URBE</title>
                      </rect>

                      {/* Biblioteca */}
                      <rect
                        x="455" y="190" width="105" height="105" rx="8"
                        fill="transparent"
                        className="cursor-pointer hover:fill-[#2d7a4f]/15 transition-colors"
                        onClick={() => setSelectedPointId("punto-biblioteca")}
                      >
                        <title>Biblioteca Central</title>
                      </rect>

                      {/* Bloque F */}
                      <rect
                        x="555" y="260" width="100" height="165" rx="8"
                        fill="transparent"
                        className="cursor-pointer hover:fill-[#2d7a4f]/15 transition-colors"
                        onClick={() => setSelectedPointId("punto-bloque-f")}
                      >
                        <title>Bloque F</title>
                      </rect>

                      {/* Rectorado & Auditorio */}
                      <rect
                        x="500" y="430" width="170" height="140" rx="8"
                        fill="transparent"
                        className="cursor-pointer hover:fill-[#2d7a4f]/15 transition-colors"
                        onClick={() => setSelectedPointId("punto-rectorado")}
                      >
                        <title>Rectorado y Auditorio</title>
                      </rect>

                      {/* Canchas Multiusos & Softbol */}
                      <rect
                        x="290" y="30" width="310" height="200" rx="10"
                        fill="transparent"
                        className="cursor-pointer hover:fill-[#2d7a4f]/15 transition-colors"
                        onClick={() => setSelectedPointId("punto-canchas")}
                      >
                        <title>Complejo Deportivo (Canchas Multiusos y Softbol)</title>
                      </rect>

                      {/* ========================================================= */}
                      {/* HIGHLIGHTED RECYCLING STATIONS ON OFFICIAL MAP */}
                      {/* ========================================================= */}
                      {RECYCLING_POINTS.map((pt) => {
                        const isSelected = selectedPointId === pt.id;
                        const isMatchingFilter = filterType === "all" || pt.acceptedTypes.includes(filterType);
                        const primaryColor = filterType !== "all" ? WASTE_INFO[filterType].color : "#10b981";

                        return (
                          <g
                            key={pt.id}
                            className="cursor-pointer transition-all duration-200"
                            onClick={() => handleSelectPoint(pt)}
                            opacity={isMatchingFilter ? 1 : 0.3}
                          >
                            {/* Animated Beacon Halo Wave */}
                            {isMatchingFilter && (
                              <circle
                                cx={pt.coords.x}
                                cy={pt.coords.y}
                                r={isSelected ? 32 : 22}
                                fill="none"
                                stroke={isSelected ? "#10b981" : primaryColor}
                                strokeWidth={isSelected ? 4 : 3}
                                opacity={isSelected ? 0.9 : 0.6}
                              >
                                <animate
                                  attributeName="r"
                                  values={isSelected ? "26;42;26" : "18;30;18"}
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

                            {/* Outer Solid Pin Disc */}
                            <circle
                              cx={pt.coords.x}
                              cy={pt.coords.y}
                              r={isSelected ? 22 : 18}
                              fill={isSelected ? "#10b981" : "#1f5a38"}
                              filter={isSelected ? "url(#activeMarkerGlow)" : "url(#markerGlow)"}
                              stroke="#ffffff"
                              strokeWidth={isSelected ? "3.5" : "2.5"}
                            />

                            {/* Pin Icon / ♻️ Symbol */}
                            <text
                              x={pt.coords.x}
                              y={pt.coords.y + 6}
                              textAnchor="middle"
                              fill="#ffffff"
                              fontSize={isSelected ? "18" : "14"}
                              fontWeight="900"
                              pointerEvents="none"
                            >
                              ♻️
                            </text>

                            {/* Badge Tag with Point Number */}
                            <g transform={`translate(${pt.coords.x + 12}, ${pt.coords.y - 18})`}>
                              <circle
                                cx="7"
                                cy="7"
                                r="10"
                                fill={isSelected ? "#f59e0b" : "#2d7a4f"}
                                stroke="#ffffff"
                                strokeWidth="2"
                              />
                              <text
                                x="7"
                                y="11"
                                textAnchor="middle"
                                fill="#ffffff"
                                fontSize="11"
                                fontWeight="900"
                                pointerEvents="none"
                              >
                                {pt.num}
                              </text>
                            </g>

                            {/* Floating Callout Banner for Selected Pin */}
                            {isSelected && (
                              <g transform={`translate(${pt.coords.x}, ${pt.coords.y - 32})`}>
                                <rect
                                  x="-75"
                                  y="-24"
                                  width="150"
                                  height="24"
                                  rx="12"
                                  fill="#0f2e1f"
                                  stroke="#52b788"
                                  strokeWidth="2"
                                />
                                <text
                                  x="0"
                                  y="-8"
                                  textAnchor="middle"
                                  fill="#ffffff"
                                  fontSize="11.5"
                                  fontWeight="800"
                                  pointerEvents="none"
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
                </div>

                {/* Legend bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-black/[0.03] dark:bg-white/[0.03] border border-black/5 dark:border-white/5 text-[11px] text-[#5a7a68] dark:text-[#8fcc9e]">
                  <div className="flex items-center gap-1.5">
                    <span className="w-3.5 h-3.5 rounded-full bg-[#10b981] border border-white inline-block shrink-0 shadow-xs" />
                    <span className="font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">Punto de Reciclaje (Toca para ver detalles)</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-md bg-[#b8b2a5] border border-[#8c8577] inline-block shrink-0" />
                    <span>Edificios / Bloques</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-md bg-[#a2cf8d] inline-block shrink-0" />
                    <span>Cancha de Softbol</span>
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
                          <p className="text-xs text-[#5a7a68] dark:text-[#8fcc9e] flex items-center gap-1 mt-0.5 font-medium">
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
                            <p className="text-xs text-[#5a7a68] dark:text-[#8fcc9e] flex items-center gap-1 mt-0.5 font-medium">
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

          {/* Footer */}
          <div className="p-3.5 sm:p-4 border-t border-black/10 dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.02] flex items-center justify-between gap-3 shrink-0">
            <p className="text-xs text-[#5a7a68] dark:text-[#8fcc9e] hidden sm:block">
              Ubicaciones verificadas en el plano oficial del Campus URBE.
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
