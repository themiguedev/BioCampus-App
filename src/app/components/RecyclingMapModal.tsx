import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  X, MapPin, Droplet, FileText, Wine, Apple, CheckCircle2, 
  Compass, Sparkles, Navigation, Layers, ZoomIn, ZoomOut, RotateCcw,
  Building2, ChevronDown, Check, Globe, HelpCircle
} from "lucide-react";
import { toast } from "sonner";
import urbeMapImg from "../../assets/mapa_urbe_croquis.png";
import {
  MARACAIBO_UNIVERSITIES,
  UniversityCode,
  UniversityInfo,
  getUniversity,
  getUserUniversity,
  setUserUniversity,
  getCampusMapData,
  CampusRecyclingPoint,
} from "../../lib/universities";

export type WasteType = "plastic" | "paper" | "glass" | "organic";

// Exported for backwards compatibility with any existing imports
export type RecyclingPoint = CampusRecyclingPoint;
export const RECYCLING_POINTS: CampusRecyclingPoint[] = getCampusMapData("URBE").recyclingPoints;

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
  initialUniversityCode?: UniversityCode;
}

export function RecyclingMapModal({ 
  open, 
  onClose, 
  onSelectWasteType,
  initialUniversityCode 
}: RecyclingMapModalProps) {
  const [activeUniversityCode, setActiveUniversityCode] = useState<UniversityCode>(() => {
    if (initialUniversityCode) return initialUniversityCode;
    return getUserUniversity().code;
  });

  const [showUniDropdown, setShowUniDropdown] = useState(false);
  const [filterType, setFilterType] = useState<WasteType | "all">("all");
  const [activeTab, setActiveTab] = useState<"map" | "list">("map");
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [panPosition, setPanPosition] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isInteracting, setIsInteracting] = useState<boolean>(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const gestureRef = useRef<{
    isPinching: boolean;
    isDragging: boolean;
    startDist: number;
    startZoom: number;
    startPan: { x: number; y: number };
    startTouchPos: { x: number; y: number };
    lastTouchPos: { x: number; y: number };
    hasMoved: boolean;
    lastTapTime: number;
  }>({
    isPinching: false,
    isDragging: false,
    startDist: 0,
    startZoom: 1,
    startPan: { x: 0, y: 0 },
    startTouchPos: { x: 0, y: 0 },
    lastTouchPos: { x: 0, y: 0 },
    hasMoved: false,
    lastTapTime: 0,
  });

  // Escuchar cambios de universidad en otras partes de la app
  useEffect(() => {
    const handleUniChange = (e: Event) => {
      const custom = e as CustomEvent<{ university: UniversityCode }>;
      if (custom.detail?.university) {
        setActiveUniversityCode(custom.detail.university);
      }
    };
    window.addEventListener("biocampus_university_changed", handleUniChange);
    return () => window.removeEventListener("biocampus_university_changed", handleUniChange);
  }, []);

  // Sincronizar si cambia initialUniversityCode
  useEffect(() => {
    if (initialUniversityCode) {
      setActiveUniversityCode(initialUniversityCode);
    }
  }, [initialUniversityCode]);

  // Obtener datos del campus activo
  const campusData = useMemo(() => {
    return getCampusMapData(activeUniversityCode);
  }, [activeUniversityCode]);

  const currentPoints = campusData.recyclingPoints;
  const currentUni = campusData.university;

  // Estado del punto seleccionado (inicializado con el primer punto del campus)
  const [selectedPointId, setSelectedPointId] = useState<string>(() => {
    return currentPoints[0]?.id || "urbe-central";
  });

  // Asegurar que el punto seleccionado pertenezca al campus activo
  useEffect(() => {
    if (currentPoints.length > 0) {
      const exists = currentPoints.some((p) => p.id === selectedPointId);
      if (!exists) {
        setSelectedPointId(currentPoints[0].id);
      }
    }
  }, [activeUniversityCode, currentPoints, selectedPointId]);

  if (!open) return null;

  const selectedPoint = currentPoints.find((p) => p.id === selectedPointId) || currentPoints[0];

  const filteredPoints = currentPoints.filter((p) => {
    if (filterType === "all") return true;
    return p.acceptedTypes.includes(filterType);
  });

  const clampPan = useCallback((x: number, y: number, currentZoom: number) => {
    if (currentZoom <= 1.02) return { x: 0, y: 0 };
    const container = containerRef.current;
    const width = container ? container.clientWidth : 800;
    const height = container ? container.clientHeight : 560;
    const maxPanX = Math.max(0, ((currentZoom - 1) * width) / 2);
    const maxPanY = Math.max(0, ((currentZoom - 1) * height) / 2);
    return {
      x: Math.max(-maxPanX, Math.min(maxPanX, x)),
      y: Math.max(-maxPanY, Math.min(maxPanY, y)),
    };
  }, []);

  const handleSelectPoint = (point: CampusRecyclingPoint) => {
    if (gestureRef.current.hasMoved) return;
    setSelectedPointId(point.id);
  };

  const handleChooseWasteAndClose = (type: WasteType) => {
    if (onSelectWasteType) {
      onSelectWasteType(type);
    }
    onClose();
  };

  const handleSwitchUniversity = (code: UniversityCode) => {
    setActiveUniversityCode(code);
    setShowUniDropdown(false);
    const newCampus = getCampusMapData(code);
    if (newCampus.recyclingPoints.length > 0) {
      setSelectedPointId(newCampus.recyclingPoints[0].id);
    }
    handleResetZoom();
    toast.success(`Mapa adaptado a ${newCampus.university.shortName}`, {
      description: newCampus.university.campusName,
    });
  };

  const handleSetAsMyDefault = async () => {
    await setUserUniversity(activeUniversityCode);
    toast.success(`${currentUni.shortName} establecida como tu universidad principal`, {
      description: "Tu perfil, zonas y mapa se han actualizado.",
    });
  };

  const isUserUniversity = getUserUniversity().code === activeUniversityCode;

  const handleResetZoom = useCallback(() => {
    setZoomLevel(1);
    setPanPosition({ x: 0, y: 0 });
    setIsInteracting(false);
  }, []);

  const handleZoomIn = () => {
    setZoomLevel((z) => {
      const next = Math.min(Number((z + 0.3).toFixed(1)), 3.5);
      setPanPosition((p) => clampPan(p.x, p.y, next));
      return next;
    });
  };

  const handleZoomOut = () => {
    setZoomLevel((z) => {
      const next = Math.max(Number((z - 0.3).toFixed(1)), 1);
      if (next <= 1) {
        setPanPosition({ x: 0, y: 0 });
      } else {
        setPanPosition((p) => clampPan(p.x, p.y, next));
      }
      return next;
    });
  };

  // Reset zoom when university or tab changes
  useEffect(() => {
    handleResetZoom();
  }, [activeUniversityCode, activeTab, open, handleResetZoom]);

  // Touch Handlers for Pinch-to-Zoom & Pan
  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const g = gestureRef.current;
    g.hasMoved = false;

    if (e.touches.length === 2) {
      // Dos dedos: pellizco para zoom (pinch-to-zoom)
      const t1 = e.touches[0];
      const t2 = e.touches[1];
      const dist = Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);
      const midX = (t1.clientX + t2.clientX) / 2;
      const midY = (t1.clientY + t2.clientY) / 2;

      g.isPinching = true;
      g.isDragging = true;
      g.startDist = dist;
      g.startZoom = zoomLevel;
      g.startPan = { ...panPosition };
      g.lastTouchPos = { x: midX, y: midY };
      setIsInteracting(true);
    } else if (e.touches.length === 1) {
      const t = e.touches[0];
      g.isPinching = false;
      g.isDragging = zoomLevel > 1;
      g.startTouchPos = { x: t.clientX, y: t.clientY };
      g.lastTouchPos = { x: t.clientX, y: t.clientY };
      g.startPan = { ...panPosition };
      if (zoomLevel > 1) {
        setIsInteracting(true);
      }

      // Doble toque para zoom rápido / reset
      const now = Date.now();
      if (now - g.lastTapTime < 320) {
        if (zoomLevel > 1.1) {
          handleResetZoom();
        } else {
          setZoomLevel(2.2);
          setPanPosition({ x: 0, y: 0 });
        }
        g.lastTapTime = 0;
      } else {
        g.lastTapTime = now;
      }
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    const g = gestureRef.current;

    if (e.touches.length === 2 && g.isPinching) {
      if (e.cancelable) e.preventDefault();
      const t1 = e.touches[0];
      const t2 = e.touches[1];
      const currentDist = Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);
      const midX = (t1.clientX + t2.clientX) / 2;
      const midY = (t1.clientY + t2.clientY) / 2;

      if (g.startDist > 0) {
        const factor = currentDist / g.startDist;
        const targetZoom = Math.min(Math.max(Number((g.startZoom * factor).toFixed(2)), 1), 3.5);

        const dx = midX - g.lastTouchPos.x;
        const dy = midY - g.lastTouchPos.y;
        g.lastTouchPos = { x: midX, y: midY };

        if (Math.abs(currentDist - g.startDist) > 5 || Math.hypot(dx, dy) > 4) {
          g.hasMoved = true;
        }

        setZoomLevel(targetZoom);
        setPanPosition((prev) => clampPan(prev.x + dx, prev.y + dy, targetZoom));
      }
    } else if (e.touches.length === 1 && zoomLevel > 1) {
      const t = e.touches[0];
      const dx = t.clientX - g.lastTouchPos.x;
      const dy = t.clientY - g.lastTouchPos.y;

      if (Math.hypot(t.clientX - g.startTouchPos.x, t.clientY - g.startTouchPos.y) > 5) {
        g.hasMoved = true;
        if (e.cancelable) e.preventDefault();
      }

      g.lastTouchPos = { x: t.clientX, y: t.clientY };
      setPanPosition((prev) => clampPan(prev.x + dx, prev.y + dy, zoomLevel));
    }
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const g = gestureRef.current;
    if (e.touches.length === 0) {
      g.isPinching = false;
      g.isDragging = false;
      setIsInteracting(false);
      if (zoomLevel <= 1) {
        setPanPosition({ x: 0, y: 0 });
      }
    } else if (e.touches.length === 1) {
      g.isPinching = false;
      const t = e.touches[0];
      g.lastTouchPos = { x: t.clientX, y: t.clientY };
      g.startTouchPos = { x: t.clientX, y: t.clientY };
    }
  };

  // Soporte para arrastre con ratón en desktop/web
  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (zoomLevel <= 1) return;
    const g = gestureRef.current;
    g.isDragging = true;
    g.hasMoved = false;
    g.startTouchPos = { x: e.clientX, y: e.clientY };
    g.lastTouchPos = { x: e.clientX, y: e.clientY };
    setIsInteracting(true);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const g = gestureRef.current;
    if (!g.isDragging || zoomLevel <= 1) return;
    const dx = e.clientX - g.lastTouchPos.x;
    const dy = e.clientY - g.lastTouchPos.y;
    if (Math.hypot(e.clientX - g.startTouchPos.x, e.clientY - g.startTouchPos.y) > 4) {
      g.hasMoved = true;
    }
    g.lastTouchPos = { x: e.clientX, y: e.clientY };
    setPanPosition((prev) => clampPan(prev.x + dx, prev.y + dy, zoomLevel));
  };

  const handleMouseUp = () => {
    const g = gestureRef.current;
    g.isDragging = false;
    setIsInteracting(false);
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const delta = e.deltaY < 0 ? 0.25 : -0.25;
    setZoomLevel((prev) => {
      const next = Math.min(Math.max(Number((prev + delta).toFixed(2)), 1), 3.5);
      if (next <= 1) {
        setPanPosition({ x: 0, y: 0 });
      } else {
        setPanPosition((p) => clampPan(p.x, p.y, next));
      }
      return next;
    });
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/80 backdrop-blur-md"
          onClick={onClose}
        />

        {/* Modal Window */}
        <motion.div
          initial={{ scale: 0.92, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.92, opacity: 0, y: 20 }}
          transition={{ type: "spring", stiffness: 320, damping: 28 }}
          className="relative w-full max-w-4xl max-h-[94vh] flex flex-col bg-white dark:bg-[#0c2317] rounded-3xl shadow-2xl border border-[#52b788]/30 overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-3 sm:px-5 py-3 border-b border-black/10 dark:border-white/10 bg-gradient-to-r from-[#2d7a4f]/10 via-transparent to-[#52b788]/10 shrink-0">
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              <div 
                className="w-10 h-10 rounded-2xl flex items-center justify-center text-white shadow-md shrink-0 font-black text-sm"
                style={{ backgroundColor: currentUni.color }}
              >
                {currentUni.emoji}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <h3 className="font-extrabold text-[#0f2e1f] dark:text-[#d8f3dc] text-sm sm:text-base leading-tight truncate">
                    Plano de Campus {currentUni.shortName}
                  </h3>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#52b788]/20 text-[#2d7a4f] dark:text-[#52b788] shrink-0">
                    {currentUni.badge}
                  </span>
                </div>
                <p className="text-[11px] sm:text-xs text-[#5a7a68] dark:text-[#8fcc9e] truncate">
                  {currentUni.campusName} · Maracaibo
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {/* University Switcher Pill */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowUniDropdown(!showUniDropdown)}
                  className="px-2.5 py-1.5 rounded-xl bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/20 border border-black/10 dark:border-white/10 flex items-center gap-1.5 text-xs font-bold text-[#0f2e1f] dark:text-[#d8f3dc] transition-all"
                  title="Cambiar universidad"
                >
                  <span>🏛️</span>
                  <span className="hidden sm:inline">Cambiar sede</span>
                  <ChevronDown className="w-3.5 h-3.5 opacity-70" />
                </button>

                {/* Dropdown Menu */}
                {showUniDropdown && (
                  <div className="absolute right-0 top-full mt-2 w-72 max-h-80 overflow-y-auto bg-white dark:bg-[#0c2317] rounded-2xl shadow-2xl border-2 border-[#52b788]/40 p-2 z-50 space-y-1">
                    <div className="px-2.5 py-1.5 border-b border-black/5 dark:border-white/5 text-[11px] font-bold text-[#5a7a68] dark:text-[#8fcc9e]">
                      Universidades de Maracaibo:
                    </div>
                    {MARACAIBO_UNIVERSITIES.map((u) => {
                      const isSelected = u.code === activeUniversityCode;
                      return (
                        <button
                          key={u.code}
                          type="button"
                          onClick={() => handleSwitchUniversity(u.code)}
                          className={`w-full p-2 rounded-xl text-left flex items-center justify-between text-xs transition-all ${
                            isSelected
                              ? "bg-[#2d7a4f] text-white font-bold shadow-xs"
                              : "hover:bg-black/5 dark:hover:bg-white/10 text-[#0f2e1f] dark:text-[#d8f3dc]"
                          }`}
                        >
                          <div className="flex items-center gap-2 overflow-hidden">
                            <span className="text-base">{u.emoji}</span>
                            <div className="overflow-hidden">
                              <p className="truncate font-bold leading-tight">{u.shortName}</p>
                              <span className={`text-[10px] block truncate ${isSelected ? "text-emerald-100" : "text-[#5a7a68] dark:text-[#8fcc9e]"}`}>
                                {u.campusName}
                              </span>
                            </div>
                          </div>
                          {isSelected && <Check className="w-4 h-4 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <button
                onClick={onClose}
                aria-label="Cerrar croquis"
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-black/5 dark:bg-white/10 flex items-center justify-center text-[#5a7a68] dark:text-[#8fcc9e] hover:bg-black/10 dark:hover:bg-white/20 transition-colors"
              >
                <X className="h-4 w-4 sm:h-5 sm:w-5" />
              </button>
            </div>
          </div>

          {/* Sede status bar & Quick set default */}
          {!isUserUniversity && (
            <div className="px-4 py-1.5 bg-amber-500/10 border-b border-amber-500/20 flex items-center justify-between gap-2 text-xs text-amber-800 dark:text-amber-200">
              <span className="truncate">
                Viendo mapa de <strong>{currentUni.shortName}</strong> (Tu perfil está configurado en otra sede).
              </span>
              <button
                type="button"
                onClick={handleSetAsMyDefault}
                className="font-bold underline hover:opacity-80 shrink-0 text-[11px]"
              >
                Fijar en mi perfil
              </button>
            </div>
          )}

          {/* Filter Bar & View Mode Toggle */}
          <div className="px-3 sm:px-5 py-2.5 border-b border-black/5 dark:border-white/5 bg-black/[0.02] dark:bg-white/[0.02] flex flex-wrap items-center justify-between gap-2 shrink-0">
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
                Todos ({currentPoints.length})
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
                {/* Adaptive Map Container with SVG overlay and Touch Gestures */}
                <div
                  ref={containerRef}
                  className="relative w-full rounded-2xl overflow-hidden border border-[#52b788]/30 bg-[#d8caa8]/30 dark:bg-[#07160e] shadow-inner select-none"
                  style={{ touchAction: "none" }}
                  onTouchStart={handleTouchStart}
                  onTouchMove={handleTouchMove}
                  onTouchEnd={handleTouchEnd}
                  onTouchCancel={handleTouchEnd}
                  onMouseDown={handleMouseDown}
                  onMouseMove={handleMouseMove}
                  onMouseUp={handleMouseUp}
                  onMouseLeave={handleMouseUp}
                  onWheel={handleWheel}
                >
                  {/* Floating Map Info Tag */}
                  <div className="absolute top-2.5 left-2.5 z-20 pointer-events-none flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/90 dark:bg-black/80 backdrop-blur-xs border border-black/10 dark:border-white/10 text-[10px] font-bold text-[#0f2e1f] dark:text-[#d8f3dc] shadow-sm">
                    <span className="w-2 h-2 rounded-full bg-[#10b981] animate-ping" />
                    <span>PLANO DE CAMPUS · {currentUni.shortName}</span>
                  </div>

                  {/* Zoom Controls & Percentage Badge */}
                  <div className="absolute top-2.5 right-2.5 z-20 flex items-center gap-1 bg-white/95 dark:bg-black/85 backdrop-blur-xs p-1 rounded-xl border border-black/10 dark:border-white/10 shadow-sm">
                    <span className="text-[10px] font-black px-1.5 py-0.5 text-[#2d7a4f] dark:text-[#52b788] min-w-[36px] text-center">
                      {Math.round(zoomLevel * 100)}%
                    </span>
                    <button
                      type="button"
                      onClick={handleZoomIn}
                      disabled={zoomLevel >= 3.5}
                      aria-label="Acercar mapa"
                      className="p-1.5 hover:bg-black/5 dark:hover:bg-white/10 rounded-lg text-[#0f2e1f] dark:text-[#d8f3dc] disabled:opacity-40"
                      title="Acercar (+)"
                    >
                      <ZoomIn className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={handleZoomOut}
                      disabled={zoomLevel <= 1}
                      aria-label="Alejar mapa"
                      className="p-1.5 hover:bg-black/5 dark:hover:bg-white/10 rounded-lg text-[#0f2e1f] dark:text-[#d8f3dc] disabled:opacity-40"
                      title="Alejar (-)"
                    >
                      <ZoomOut className="w-4 h-4" />
                    </button>
                    {(zoomLevel > 1.05 || panPosition.x !== 0 || panPosition.y !== 0) && (
                      <button
                        type="button"
                        onClick={handleResetZoom}
                        aria-label="Restablecer zoom"
                        className="p-1.5 hover:bg-black/5 dark:hover:bg-white/10 rounded-lg text-[#2d7a4f] dark:text-[#52b788]"
                        title="Restablecer vista original"
                      >
                        <RotateCcw className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {/* Mobile Gesture Hint Bar */}
                  <div className="absolute bottom-2 left-2 z-20 pointer-events-none flex items-center gap-1 px-2 py-0.5 rounded-md bg-black/60 text-white/90 text-[9px] backdrop-blur-xs">
                    <span>🤏 Pellizca con 2 dedos o doble toque para zoom</span>
                  </div>

                  {/* Zoomable & Pannable Wrapper */}
                  <div
                    className="overflow-hidden origin-center will-change-transform"
                    style={{
                      transform: `translate3d(${panPosition.x}px, ${panPosition.y}px, 0) scale(${zoomLevel})`,
                      transformOrigin: "center center",
                      transition: isInteracting ? "none" : "transform 0.22s cubic-bezier(0.2, 0.8, 0.2, 1)",
                      cursor: zoomLevel > 1 ? (isInteracting ? "grabbing" : "grab") : "default",
                    }}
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

                        {/* Patrones de áreas verdes y caminerías */}
                        <linearGradient id="grassGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#d1e7dd" />
                          <stop offset="100%" stopColor="#c3e6cb" />
                        </linearGradient>
                        <linearGradient id="grassGradDark" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#0c2e1c" />
                          <stop offset="100%" stopColor="#092215" />
                        </linearGradient>
                        <linearGradient id="waterGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#0284c7" stopOpacity="0.4" />
                          <stop offset="100%" stopColor="#0369a1" stopOpacity="0.85" />
                        </linearGradient>
                      </defs>

                      {/* RENDERING SEGÚN UNIVERSIDAD */}
                      {activeUniversityCode === "URBE" ? (
                        <>
                          {/* Official Croquis Image Background para URBE */}
                          <image
                            href={urbeMapImg}
                            x="0"
                            y="0"
                            width="1024"
                            height="744"
                            preserveAspectRatio="xMidYMid meet"
                          />

                          {/* Hitboxes interactivos de URBE */}
                          <rect
                            x="200" y="450" width="115" height="155" rx="8"
                            fill="transparent"
                            className="cursor-pointer hover:fill-[#2d7a4f]/15 transition-colors"
                            onClick={() => {
                              if (!gestureRef.current.hasMoved) setSelectedPointId("urbe-bloque-g");
                            }}
                          >
                            <title>Bloque G</title>
                          </rect>
                          <rect
                            x="315" y="275" width="250" height="155" rx="10"
                            fill="transparent"
                            className="cursor-pointer hover:fill-[#2d7a4f]/15 transition-colors"
                            onClick={() => {
                              if (!gestureRef.current.hasMoved) setSelectedPointId("urbe-central");
                            }}
                          >
                            <title>Edificio Central URBE</title>
                          </rect>
                          <rect
                            x="455" y="190" width="105" height="105" rx="8"
                            fill="transparent"
                            className="cursor-pointer hover:fill-[#2d7a4f]/15 transition-colors"
                            onClick={() => {
                              if (!gestureRef.current.hasMoved) setSelectedPointId("urbe-biblioteca");
                            }}
                          >
                            <title>Biblioteca Central</title>
                          </rect>
                        </>
                      ) : (
                        /* VECTOR STYLIZED ARCHITECTURAL MAP PARA OTRAS UNIVERSIDADES */
                        <g id="campus-vector-layout">
                          {/* Campus Perimeter Background */}
                          <rect x="0" y="0" width="1024" height="744" fill="#e2ece9" className="dark:fill-[#081f14]" />
                          
                          {/* Green Belt & Gardens */}
                          <rect x="60" y="40" width="904" height="664" rx="32" fill="#d1e7dd" className="dark:fill-[#0c2a1b]" stroke="#52b788" strokeWidth="2" strokeDasharray="8 4" />

                          {/* Special Feature: Lago de Maracaibo shoreline para URU */}
                          {activeUniversityCode === "URU" && (
                            <g id="lago-maracaibo-shoreline">
                              <path
                                d="M 760 40 Q 820 200 780 400 Q 840 550 790 704 L 964 704 L 964 40 Z"
                                fill="url(#waterGrad)"
                              />
                              <text x="870" y="380" fill="#ffffff" fontSize="22" fontWeight="bold" opacity="0.8" transform="rotate(90, 870, 380)">
                                🌊 LAGO DE MARACAIBO (Vereda del Lago)
                              </text>
                            </g>
                          )}

                          {/* Internal Avenues and Pathways */}
                          <path
                            d="M 120 372 L 900 372 M 512 80 L 512 660 M 300 160 L 724 580 M 300 580 L 724 160"
                            stroke="#ffffff"
                            strokeWidth="28"
                            strokeLinecap="round"
                            opacity="0.9"
                            className="dark:opacity-20"
                          />
                          <path
                            d="M 120 372 L 900 372 M 512 80 L 512 660"
                            stroke="#cbd5e1"
                            strokeWidth="6"
                            strokeDasharray="14 10"
                            opacity="0.6"
                          />

                          {/* Decorative Canopy Trees */}
                          {[
                            [180, 140], [240, 180], [160, 520], [220, 620],
                            [820, 160], [860, 240], [780, 620], [840, 540],
                            [460, 160], [560, 160], [440, 600], [580, 600]
                          ].map(([tx, ty], i) => (
                            <g key={i} transform={`translate(${tx}, ${ty})`}>
                              <circle cx="0" cy="0" r="18" fill="#52b788" opacity="0.75" />
                              <circle cx="-3" cy="-3" r="12" fill="#2d7a4f" opacity="0.9" />
                            </g>
                          ))}

                          {/* Buildings Rendered for each university */}
                          {campusData.recyclingPoints.map((p) => (
                            <g
                              key={`bld-${p.id}`}
                              className="cursor-pointer"
                              onClick={() => {
                                if (!gestureRef.current.hasMoved) setSelectedPointId(p.id);
                              }}
                            >
                              {/* Building Footprint Box */}
                              <rect
                                x={p.coords.x - 70}
                                y={p.coords.y - 45}
                                width="140"
                                height="90"
                                rx="14"
                                fill="#ffffff"
                                className="dark:fill-[#123824]"
                                stroke={p.id === selectedPointId ? "#10b981" : "#94a3b8"}
                                strokeWidth={p.id === selectedPointId ? "3.5" : "1.5"}
                                opacity="0.95"
                              />
                              {/* Accent Top Strip */}
                              <rect
                                x={p.coords.x - 70}
                                y={p.coords.y - 45}
                                width="140"
                                height="10"
                                rx="5"
                                fill={currentUni.color}
                                opacity="0.9"
                              />
                              {/* Building Name Text */}
                              <text
                                x={p.coords.x}
                                y={p.coords.y + 26}
                                textAnchor="middle"
                                fill="#0f2e1f"
                                className="dark:fill-[#d8f3dc]"
                                fontSize="11"
                                fontWeight="800"
                              >
                                {p.building.length > 20 ? p.building.substring(0, 18) + "..." : p.building}
                              </text>
                            </g>
                          ))}

                          {/* Campus Title Watermark */}
                          <g transform="translate(512, 100)">
                            <text
                              x="0"
                              y="0"
                              textAnchor="middle"
                              fill={currentUni.color}
                              fontSize="26"
                              fontWeight="900"
                              letterSpacing="2"
                              opacity="0.85"
                            >
                              CAMPUS {currentUni.shortName.toUpperCase()}
                            </text>
                            <text
                              x="0"
                              y="22"
                              textAnchor="middle"
                              fill="#5a7a68"
                              className="dark:fill-[#8fcc9e]"
                              fontSize="13"
                              fontWeight="600"
                            >
                              {currentUni.campusName}
                            </text>
                          </g>
                        </g>
                      )}

                      {/* ========================================================= */}
                      {/* HIGHLIGHTED RECYCLING STATIONS ON OFFICIAL MAP */}
                      {/* ========================================================= */}
                      {currentPoints.map((pt) => {
                        const isSelected = selectedPointId === pt.id;
                        const isMatchingFilter = filterType === "all" || pt.acceptedTypes.includes(filterType);
                        const primaryColor = filterType !== "all" ? WASTE_INFO[filterType].color : "#10b981";

                        return (
                          <g
                            key={pt.id}
                            className="cursor-pointer transition-all duration-200"
                            onClick={() => handleSelectPoint(pt)}
                            opacity={isMatchingFilter ? 1 : 0.25}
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
                              fill={isSelected ? "#10b981" : currentUni.color || "#1f5a38"}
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
                                  x="-85"
                                  y="-26"
                                  width="170"
                                  height="26"
                                  rx="13"
                                  fill="#0f2e1f"
                                  stroke="#52b788"
                                  strokeWidth="2"
                                />
                                <text
                                  x="0"
                                  y="-9"
                                  textAnchor="middle"
                                  fill="#ffffff"
                                  fontSize="11.5"
                                  fontWeight="800"
                                  pointerEvents="none"
                                >
                                  {pt.name.length > 22 ? pt.name.substring(0, 20) + "..." : pt.name}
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
                    <span className="font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">
                      Punto ecológico en {currentUni.shortName} (Toca para inspeccionar)
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-md bg-[#52b788] inline-block shrink-0" />
                    <span>Zonas Verdes y Caminerías</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-md bg-white border border-[#94a3b8] inline-block shrink-0" />
                    <span>Facultades / Bloques</span>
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
                        <div 
                          className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-extrabold text-base shadow-sm shrink-0"
                          style={{ backgroundColor: currentUni.color }}
                        >
                          #{selectedPoint.num}
                        </div>
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="font-black text-[#0f2e1f] dark:text-[#d8f3dc] text-sm sm:text-base leading-tight">
                              {selectedPoint.name}
                            </h4>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#52b788]/20 text-[#2d7a4f] dark:text-[#52b788] flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" /> {selectedPoint.status}
                            </span>
                          </div>
                          <p className="text-xs text-[#5a7a68] dark:text-[#8fcc9e] flex items-center gap-1 mt-0.5 font-medium">
                            <MapPin className="w-3.5 h-3.5 text-[#2d7a4f] dark:text-[#52b788] shrink-0" />
                            <span>{selectedPoint.zone} · {selectedPoint.building}</span>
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
                          <div 
                            className="w-8 h-8 rounded-xl flex items-center justify-center text-white font-extrabold text-xs shadow-xs shrink-0"
                            style={{ backgroundColor: currentUni.color }}
                          >
                            #{pt.num}
                          </div>
                          <div>
                            <h4 className="font-bold text-[#0f2e1f] dark:text-[#d8f3dc] text-sm">
                              {pt.name}
                            </h4>
                            <p className="text-xs text-[#5a7a68] dark:text-[#8fcc9e] flex items-center gap-1 mt-0.5 font-medium">
                              <MapPin className="w-3 h-3 text-[#52b788]" /> {pt.zone} · {pt.building}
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
          <div className="p-3 sm:p-4 border-t border-black/10 dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.02] flex items-center justify-between gap-3 shrink-0">
            <p className="text-xs text-[#5a7a68] dark:text-[#8fcc9e] hidden sm:block truncate">
              {currentUni.name} · {currentUni.motto}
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
