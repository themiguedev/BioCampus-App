import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useNavigate } from "react-router";
import { useTheme } from "next-themes";
import confetti from "canvas-confetti";
import { toast } from "sonner";
import {
  ArrowLeft,
  Sparkles,
  Star,
  Award,
  RotateCcw,
  Volume2,
  VolumeX,
  Droplets,
  Trash2,
  Sun,
  Moon,
  Heart,
  CheckCircle2,
  X,
  Trees,
  Fish,
  HelpCircle,
  Trophy,
} from "lucide-react";
import { GlassCard } from "../components/GlassCard";
import { PdfExportButton } from "../components/PdfExportButton";
import { triggerHapticSuccess, triggerHapticImpact } from "../../lib/haptics";
import { playSuccessSound, playEcoActionSound, playWaterSplashSound } from "../../lib/audio";
import { addLifetimeXp } from "../../lib/supabase";


type GameMode = "menu" | "sorting" | "garden" | "lake" | "trivia" | "diploma";

interface TrashItem {
  id: string;
  name: string;
  emoji: string;
  binType: "plastic" | "paper" | "glass" | "organic";
  tip: string;
}

const TRASH_ITEMS: TrashItem[] = [
  { id: "1", name: "Botella de Agua", emoji: "🧴", binType: "plastic", tip: "¡El plástico se recicla en el contenedor azul!" },
  { id: "2", name: "Cáscara de Plátano", emoji: "🍌", binType: "organic", tip: "¡Las frutas son abono para la tierra!" },
  { id: "3", name: "Periódico / Papel", emoji: "📄", binType: "paper", tip: "¡El papel se recicla en el contenedor amarillo!" },
  { id: "4", name: "Frasco de Vidrio", emoji: "🫙", binType: "glass", tip: "¡El vidrio se recicla en el contenedor verde!" },
  { id: "5", name: "Caja de Cartón", emoji: "📦", binType: "paper", tip: "¡El cartón sirve para hacer nuevas libretas!" },
  { id: "6", name: "Manzana Comida", emoji: "🍎", binType: "organic", tip: "¡Los restos de comida son orgánicos!" },
  { id: "7", name: "Botella de Refresco", emoji: "🥤", binType: "plastic", tip: "¡Plástico limpio al bote azul!" },
  { id: "8", name: "Vaso de Vidrio", emoji: "🍸", binType: "glass", tip: "¡Vidrio con cuidado al contenedor verde!" },
];

const BINS = [
  { type: "plastic", name: "Plástico", subtitle: "Botellas y envases", emoji: "🧴", color: "bg-blue-500 hover:bg-blue-600", border: "border-blue-700", text: "text-blue-600" },
  { type: "paper", name: "Papel", subtitle: "Hojas y cartones", emoji: "📄", color: "bg-amber-500 hover:bg-amber-600", border: "border-amber-700", text: "text-amber-600" },
  { type: "glass", name: "Vidrio", subtitle: "Frascos y botellas", emoji: "🫙", color: "bg-emerald-500 hover:bg-emerald-600", border: "border-emerald-700", text: "text-emerald-600" },
  { type: "organic", name: "Orgánico", subtitle: "Frutas y restos", emoji: "🍎", color: "bg-purple-500 hover:bg-purple-600", border: "border-purple-700", text: "text-purple-600" },
] as const;

export function BioKids() {
  const kidsContainerRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();
  const [mode, setMode] = useState<GameMode>("menu");
  const [stars, setStars] = useState<number>(() => {
    return parseInt(localStorage.getItem("biokids_stars") || "12", 10);
  });
  const [soundOn, setSoundOn] = useState<boolean>(true);
  const [kidName, setKidName] = useState<string>(() => {
    return localStorage.getItem("biokids_name") || "Pequeño Guardián";
  });

  // Salvar estrellas
  useEffect(() => {
    localStorage.setItem("biokids_stars", String(stars));
  }, [stars]);

  const addStars = (amount: number) => {
    setStars((prev) => {
      const updated = prev + amount;
      if (soundOn) playSuccessSound();
      triggerHapticSuccess();
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.6 },
        colors: ["#ffd700", "#52b788", "#3b82f6", "#ec4899"],
      });
      return updated;
    });
    // Otorgar puntos XP al usuario real
    try {
      addLifetimeXp(null, amount * 5);
    } catch (e) {}
  };

  return (
    <div ref={kidsContainerRef} className="min-h-screen bg-gradient-to-b from-[#bbf7d0] via-[#bae6fd] to-[#fed7aa] dark:from-[#062413] dark:via-[#0c2f3d] dark:to-[#1f2937] text-slate-800 dark:text-slate-100 pb-16">
      {/* Top Header Kids Friendly */}
      <div className="sticky top-0 z-30 bg-white/95 dark:bg-black/80 backdrop-blur-md border-b border-white/50 dark:border-white/10 px-3 sm:px-6 py-2.5 sm:py-3.5 flex items-center justify-between shadow-sm">
        <button
          onClick={() => {
            if (mode === "menu") {
              const sessionActive = localStorage.getItem("biocampus-session-active") === "true";
              if (sessionActive) {
                navigate("/app");
              } else {
                navigate("/login");
              }
            } else {
              setMode("menu");
            }
          }}
          className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-2xl bg-white dark:bg-white/10 shadow-sm border border-emerald-500/30 text-[#2d7a4f] dark:text-[#52b788] font-black text-xs sm:text-sm hover:scale-105 active:scale-95 transition-all shrink-0"
        >
          <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
          <span className="hidden sm:inline">{mode === "menu" ? "Volver a BioCampus" : "Menú de Juegos"}</span>
          <span className="sm:hidden">{mode === "menu" ? "Volver" : "Menú"}</span>
        </button>

        {/* Brand center */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <span className="text-xl sm:text-3xl animate-bounce">🌱</span>
          <span className="font-black text-lg sm:text-2xl tracking-wider bg-gradient-to-r from-emerald-600 via-teal-600 to-amber-500 bg-clip-text text-transparent">
            BioKids 🎮
          </span>
        </div>

        {/* Stars counter + audio + theme + PDF Report */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <PdfExportButton
            targetRef={kidsContainerRef}
            title="Reporte de Logros BioKids"
            subtitle="Progreso de Aprendizaje y Minijuegos Ecológicos"
            fileName="Reporte_BioKids"
            metadata={[
              { label: "Pequeño Guardián", value: kidName },
              { label: "Estrellas Ganadas", value: `⭐ ${stars}` },
              { label: "Modo Actual", value: mode.toUpperCase() },
            ]}
            variant="icon"
            label="Descargar PDF"
          />

          <div className="flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-full bg-amber-400/25 border-2 border-amber-400 text-amber-800 dark:text-amber-300 font-black text-xs sm:text-base shadow-xs">
            <Star className="w-3.5 h-3.5 sm:w-5 sm:h-5 fill-amber-400 text-amber-500" />
            <span>{stars}</span>
          </div>

          <button
            onClick={() => setSoundOn(!soundOn)}
            className="p-1.5 sm:p-2.5 rounded-full bg-white dark:bg-white/10 border border-black/5 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:scale-105 transition-transform"
            title={soundOn ? "Silenciar sonido" : "Activar sonido"}
          >
            {soundOn ? <Volume2 className="w-4 h-4 sm:w-5 sm:h-5" /> : <VolumeX className="w-4 h-4 sm:w-5 sm:h-5" />}
          </button>

          <button
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="p-1.5 sm:p-2.5 rounded-full bg-white dark:bg-white/10 border border-black/5 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:scale-105 transition-transform"
            title="Cambiar tema claro/oscuro"
          >
            {theme === "dark" ? (
              <Sun className="w-4 h-4 sm:w-5 sm:h-5 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-700" />
            )}
          </button>
        </div>
      </div>

      {/* Main Content Area - Responsive width max-w-4xl for comfortable viewing */}
      <div className="w-full max-w-4xl mx-auto px-3.5 sm:px-6 py-4 sm:py-6 space-y-5">
        {mode === "menu" && (
          <KidsMenu
            kidName={kidName}
            stars={stars}
            onSelectMode={setMode}
            onEditName={(newName) => {
              setKidName(newName);
              localStorage.setItem("biokids_name", newName);
            }}
          />
        )}

        {mode === "sorting" && (
          <GameSorting
            onComplete={(points) => {
              addStars(points);
              setMode("menu");
            }}
            onBack={() => setMode("menu")}
          />
        )}

        {mode === "garden" && (
          <GameGarden
            onComplete={(points) => {
              addStars(points);
              setMode("menu");
            }}
            onBack={() => setMode("menu")}
          />
        )}

        {mode === "lake" && (
          <GameLakeMaracaibo
            onComplete={(points) => {
              addStars(points);
              setMode("menu");
            }}
            onBack={() => setMode("menu")}
          />
        )}

        {mode === "trivia" && (
          <GameTrivia
            onComplete={(points) => {
              addStars(points);
              setMode("menu");
            }}
            onBack={() => setMode("menu")}
          />
        )}

        {mode === "diploma" && (
          <KidsDiploma
            kidName={kidName}
            stars={stars}
            onBack={() => setMode("menu")}
          />
        )}
      </div>
    </div>
  );
}

// ── 1. Menú Principal Infantil ───────────────────────────────────────────────
function KidsMenu({
  kidName,
  stars,
  onSelectMode,
  onEditName,
}: {
  kidName: string;
  stars: number;
  onSelectMode: (m: GameMode) => void;
  onEditName: (n: string) => void;
  }) {
  const [editing, setEditing] = useState(false);
  const [inputVal, setInputVal] = useState(kidName);

  const saveName = () => {
    if (inputVal.trim()) {
      onEditName(inputVal.trim());
    }
    setEditing(false);
  };

  const games = [
    {
      id: "sorting" as GameMode,
      title: "El Superclasificador 3R",
      desc: "Arrastra y lanza la basura en su contenedor mágico según su color",
      emoji: "♻️",
      badge: "¡Favorito!",
      color: "from-emerald-500 to-green-600",
      starsReward: "+3 ⭐",
    },
    {
      id: "garden" as GameMode,
      title: "Riega y Salva el Bosque",
      desc: "Limpia los desechos del suelo, da agüita mágica y haz florecer el jardín",
      emoji: "🌸",
      badge: "Naturaleza",
      color: "from-amber-500 to-emerald-600",
      starsReward: "+3 ⭐",
    },
    {
      id: "lake" as GameMode,
      title: "Guardianes del Lago de Maracaibo",
      desc: "Rescata a las toninas y peces zulianos retirando el plástico flotante",
      emoji: "🐬",
      badge: "Zulia Sostenible",
      color: "from-sky-500 to-blue-600",
      starsReward: "+4 ⭐",
    },
    {
      id: "trivia" as GameMode,
      title: "Eco Trivia con Dibujos",
      desc: "Descubre cómo cuidar el agua y la energía adivinando la opción correcta",
      emoji: "🧠",
      badge: "Aprende Jugando",
      color: "from-purple-500 to-pink-600",
      starsReward: "+3 ⭐",
    },
  ];

  return (
    <div className="space-y-5">
      {/* Banner de Bienvenida con Mascota Lumi */}
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="p-6 sm:p-7 rounded-3xl bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 text-white shadow-xl relative overflow-hidden"
      >
        <div className="absolute -right-6 -bottom-6 text-9xl opacity-20 pointer-events-none select-none">
          ✨
        </div>
        <div className="flex flex-col sm:flex-row items-center sm:items-center gap-4 sm:gap-6 relative z-10 text-center sm:text-left">
          <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-white/20 backdrop-blur-md flex items-center justify-center text-5xl sm:text-6xl shadow-inner shrink-0 animate-bounce">
            🐿️
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-center sm:justify-start gap-2">
              <span className="text-xs sm:text-sm font-black uppercase tracking-wider text-amber-200">
                ¡Hola, Gran Amiguito Eco!
              </span>
            </div>
            {editing ? (
              <div className="flex items-center justify-center sm:justify-start gap-2 mt-1.5">
                <input
                  type="text"
                  value={inputVal}
                  onChange={(e) => setInputVal(e.target.value)}
                  className="px-3 py-1 rounded-xl text-slate-800 text-base font-bold w-48 outline-none shadow-md"
                  maxLength={20}
                  autoFocus
                />
                <button
                  onClick={saveName}
                  className="px-3.5 py-1 rounded-xl bg-amber-400 text-slate-900 font-black text-sm shadow-md hover:bg-amber-300"
                >
                  Guardar
                </button>
              </div>
            ) : (
              <h2
                onClick={() => setEditing(true)}
                className="text-2xl sm:text-3xl font-black leading-tight cursor-pointer hover:underline flex items-center justify-center sm:justify-start gap-2 mt-0.5"
                title="Toca para cambiar nombre"
              >
                <span>{kidName}</span>
                <span className="text-sm font-normal opacity-80">✏️</span>
              </h2>
            )}
            <p className="text-sm sm:text-base text-emerald-100 mt-1 font-medium">
              ¡Diviértete completando misiones ecológicas y gana Eco-Estrellas!
            </p>
          </div>
        </div>
      </motion.div>

      {/* Diploma Card Callout */}
      <motion.button
        whileHover={{ scale: 1.015 }}
        whileTap={{ scale: 0.985 }}
        onClick={() => onSelectMode("diploma")}
        className="w-full p-4 sm:p-5 rounded-3xl bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-400 text-amber-950 font-black text-base sm:text-lg shadow-md flex items-center justify-between cursor-pointer border-3 border-white/80 transition-transform"
      >
        <div className="flex items-center gap-3.5">
          <span className="text-3xl sm:text-4xl">📜</span>
          <div className="text-left">
            <p className="leading-tight">Mi Diploma Oficial EcoKids</p>
            <p className="text-xs sm:text-sm font-bold opacity-80">
              Certificado de Pequeño Guardián de la Naturaleza
            </p>
          </div>
        </div>
        <span className="text-xs sm:text-sm px-3.5 py-1.5 bg-white/80 rounded-full font-black shadow-xs">
          Ver Diploma ✨
        </span>
      </motion.button>

      {/* Grid of Minigames - 2 Columns on sm+ */}
      <div>
        <h3 className="text-sm sm:text-base font-black text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-2">
          <span>🎮 Elige un Minijuego:</span>
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {games.map((g, idx) => (
            <motion.div
              key={g.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.08 }}
              whileHover={{ scale: 1.025, y: -2 }}
              whileTap={{ scale: 0.975 }}
              onClick={() => onSelectMode(g.id)}
              className={`p-5 sm:p-6 rounded-3xl bg-gradient-to-br ${g.color} text-white shadow-lg cursor-pointer relative overflow-hidden group min-h-[140px] flex flex-col justify-between`}
            >
              <div className="absolute right-2 top-2 text-7xl sm:text-8xl opacity-15 select-none pointer-events-none group-hover:scale-110 transition-transform">
                {g.emoji}
              </div>

              <div className="flex items-start gap-4 relative z-10">
                <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-4xl shadow-sm shrink-0">
                  {g.emoji}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[11px] font-black px-2.5 py-0.5 rounded-full bg-white/30 text-white">
                      {g.badge}
                    </span>
                    <span className="text-xs sm:text-sm font-black text-amber-200 ml-auto">
                      {g.starsReward}
                    </span>
                  </div>
                  <h3 className="font-black text-lg sm:text-xl leading-tight drop-shadow-xs">
                    {g.title}
                  </h3>
                  <p className="text-xs sm:text-sm opacity-95 mt-1.5 leading-snug">
                    {g.desc}
                  </p>
                </div>
              </div>

              <div className="mt-3 pt-2 border-t border-white/20 flex items-center justify-between text-xs font-black text-white/90">
                <span>Toca para jugar</span>
                <span>¡Jugar ahora! →</span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── 2. Mini-Juego: El Superclasificador 3R ──────────────────────────────────
function GameSorting({
  onComplete,
  onBack,
}: {
  onComplete: (points: number) => void;
  onBack: () => void;
}) {
  const [items, setItems] = useState<TrashItem[]>(TRASH_ITEMS);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<{ isCorrect: boolean; text: string } | null>(null);

  const currentItem = items[currentIndex];

  const handlePickBin = (binType: string) => {
    if (!currentItem) return;

    if (currentItem.binType === binType) {
      playEcoActionSound();
      triggerHapticSuccess();
      setScore((s) => s + 1);
      setFeedback({
        isCorrect: true,
        text: `¡Excelente! ${currentItem.name} va en ${binType === "plastic" ? "Plásticos" : binType === "paper" ? "Papel" : binType === "glass" ? "Vidrio" : "Orgánico"} 🎉`,
      });
    } else {
      triggerHapticImpact();
      setFeedback({
        isCorrect: false,
        text: `¡Casi! ${currentItem.tip}`,
      });
    }

    setTimeout(() => {
      setFeedback(null);
      if (currentIndex + 1 < items.length) {
        setCurrentIndex((i) => i + 1);
      } else {
        // Fin del juego
        onComplete(score >= 5 ? 4 : 2);
      }
    }, 1300);
  };

  return (
    <div className="space-y-4">
      {/* Sub-header navigation */}
      <div className="flex items-center justify-between px-1">
        <button
          onClick={onBack}
          className="text-xs sm:text-sm font-black text-emerald-700 dark:text-emerald-400 hover:underline flex items-center gap-1"
        >
          ← Volver a Juegos
        </button>
        <span className="text-xs sm:text-sm font-black text-amber-600 dark:text-amber-400">
          Aciertos acumulados: {score} ⭐
        </span>
      </div>

      {/* Main Game Card */}
      <GlassCard className="p-4 sm:p-8 text-center relative overflow-hidden bg-white/90 dark:bg-black/40 border-2 border-emerald-400/40">
        <div className="flex items-center justify-between mb-2 border-b border-black/5 dark:border-white/5 pb-2">
          <span className="text-xs sm:text-sm font-black text-emerald-700 dark:text-emerald-400 uppercase tracking-wide">
            Objeto {currentIndex + 1} de {items.length}
          </span>
          <div className="flex items-center gap-1 text-xs sm:text-sm font-extrabold text-slate-500">
            <span>Progreso:</span>
            <div className="w-20 sm:w-36 h-2.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500 transition-all duration-300"
                style={{ width: `${((currentIndex + 1) / items.length) * 100}%` }}
              />
            </div>
          </div>
        </div>

        {/* Current Item Card - Generous and responsive */}
        <div className="my-2.5 sm:my-5 py-4 sm:py-8 px-4 sm:px-6 rounded-3xl bg-gradient-to-b from-white to-emerald-50 dark:from-white/10 dark:to-emerald-950/30 border-2 sm:border-3 border-emerald-300 dark:border-emerald-700 shadow-md flex flex-col items-center">
          <motion.div
            key={currentItem.id}
            initial={{ scale: 0.3, rotate: -20 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 280, damping: 20 }}
            className="text-6xl sm:text-8xl mb-2 filter drop-shadow-md select-none"
          >
            {currentItem.emoji}
          </motion.div>
          <h3 className="text-xl sm:text-3xl font-black text-slate-900 dark:text-slate-100">
            {currentItem.name}
          </h3>
          <p className="text-xs sm:text-base text-slate-600 dark:text-slate-300 mt-0.5 font-semibold">
            ¿En cuál contenedor debe ir este residuo?
          </p>
        </div>

        {/* Feedback message banner */}
        {feedback && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className={`p-3 sm:p-4 rounded-2xl mb-4 text-xs sm:text-base font-black flex items-center justify-center gap-2 shadow-md ${
              feedback.isCorrect
                ? "bg-emerald-500 text-white animate-pulse"
                : "bg-amber-500 text-white"
            }`}
          >
            {feedback.isCorrect ? <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" /> : <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />}
            <span>{feedback.text}</span>
          </motion.div>
        )}

        {/* Bins selection - Large responsive 4-column layout on sm+ */}
        <p className="text-xs sm:text-sm font-black text-slate-700 dark:text-slate-300 mb-2.5 uppercase tracking-wider">
          Toca el contenedor correcto:
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-4">
          {BINS.map((b) => (
            <motion.button
              key={b.type}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.94 }}
              onClick={() => handlePickBin(b.type)}
              className={`p-3.5 sm:p-5 rounded-2xl sm:rounded-3xl text-white font-extrabold flex flex-col items-center justify-center gap-1 sm:gap-2 shadow-lg ${b.color} cursor-pointer border-b-4 sm:border-b-6 ${b.border} transition-all`}
            >
              <span className="text-3xl sm:text-5xl">{b.emoji}</span>
              <span className="text-sm sm:text-lg font-black">{b.name}</span>
              <span className="text-[10px] sm:text-xs opacity-90">{b.subtitle}</span>
            </motion.button>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}

// ── 3. Mini-Juego: Riega y Salva el Bosque ──────────────────────────────────
function GameGarden({
  onComplete,
  onBack,
}: {
  onComplete: (points: number) => void;
  onBack: () => void;
}) {
  const [waterCount, setWaterCount] = useState(0);
  const [cleanedLitter, setCleanedLitter] = useState(0);
  const [plantsState, setPlantsState] = useState([
    { id: 1, name: "Girasol Sol", stage: 1, icon: "🌱", label: "Girasol" },
    { id: 2, name: "Arbolito Roble", stage: 1, icon: "🌱", label: "Roble" },
    { id: 3, name: "Flor Orquídea", stage: 1, icon: "🌱", label: "Orquídea" },
    { id: 4, name: "Cactus Dulce", stage: 1, icon: "🪴", label: "Cactus" },
  ]);
  const [litterList, setLitterList] = useState([
    { id: "l1", icon: "🥫", name: "Lata" },
    { id: "l2", icon: "🥤", name: "Vaso" },
    { id: "l3", icon: "📦", name: "Caja" },
  ]);

  const isCompleted = cleanedLitter >= 3 && waterCount >= 6;

  const waterPlant = (id: number) => {
    playEcoActionSound();
    triggerHapticSuccess();
    setPlantsState((prev) =>
      prev.map((p) => {
        if (p.id === id) {
          const nextStage = p.stage + 1;
          let icon = p.icon;
          if (id === 1) icon = nextStage >= 3 ? "🌻" : "🌿";
          if (id === 2) icon = nextStage >= 3 ? "🌳" : "🌿";
          if (id === 3) icon = nextStage >= 3 ? "🌺" : "🌸";
          if (id === 4) icon = nextStage >= 3 ? "🪷" : "🌵";
          return { ...p, stage: nextStage, icon };
        }
        return p;
      })
    );
    setWaterCount((w) => {
      const next = w + 1;
      if (next >= 6 && litterList.length === 0) {
        setTimeout(() => onComplete(3), 1400);
      }
      return next;
    });
  };

  const removeLitter = (id: string) => {
    playEcoActionSound();
    triggerHapticSuccess();
    setLitterList((prev) => prev.filter((item) => item.id !== id));
    setCleanedLitter((c) => {
      const next = c + 1;
      if (next >= 3 && waterCount >= 6) {
        setTimeout(() => onComplete(3), 1400);
      }
      return next;
    });
  };

  return (
    <div className="space-y-4">
      {/* Sub-header navigation */}
      <div className="flex items-center justify-between px-1">
        <button
          onClick={onBack}
          className="text-xs sm:text-sm font-black text-emerald-700 dark:text-emerald-400 hover:underline flex items-center gap-1"
        >
          ← Volver a Juegos
        </button>
        <span className="text-xs sm:text-sm font-black text-emerald-600 dark:text-emerald-400">
          Misión: Limpiar suelo y regar plantas 🌸
        </span>
      </div>

      <GlassCard className="p-3.5 sm:p-6 text-center bg-white/90 dark:bg-black/40 border-2 border-emerald-400/40 relative">
        <h3 className="text-xl sm:text-2xl font-black text-emerald-800 dark:text-emerald-300">
          🌸 Jardín Mágico de BioKids
        </h3>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1 mb-3 font-semibold">
          1. Toca la basura para recogerla • 2. Toca las plantitas para regarlas
        </p>

        {/* Meadow area - Beautiful spacious garden canvas */}
        <div className="relative rounded-3xl bg-gradient-to-b from-sky-200 via-emerald-100 to-emerald-200 dark:from-sky-950 dark:via-emerald-950 dark:to-emerald-900 border-4 border-emerald-400 p-3 sm:p-5 shadow-inner select-none space-y-3 overflow-hidden">
          {/* Decorative sky clouds and sun */}
          <div className="flex items-center justify-between px-1 text-2xl sm:text-3xl">
            <div className="flex items-center gap-2">
              <span className="animate-pulse">☁️</span>
              <span className="opacity-80 animate-bounce text-xl">🦋</span>
            </div>
            <span className="animate-spin-slow">☀️</span>
          </div>

          {/* Litter cleanup strip / lawn cleanup */}
          {litterList.length > 0 ? (
            <div className="bg-amber-100/90 dark:bg-amber-950/70 border-2 border-dashed border-amber-400 dark:border-amber-600 rounded-2xl p-2.5 sm:p-3 shadow-xs">
              <div className="flex items-center justify-between mb-1.5 px-1">
                <span className="text-xs sm:text-sm font-black text-amber-900 dark:text-amber-200 flex items-center gap-1.5">
                  🧹 ¡Basura tirada! Tócala para recoger ({litterList.length}):
                </span>
                <span className="text-[11px] font-extrabold text-amber-700 dark:text-amber-300 animate-pulse">
                  ¡Toca aquí! 👇
                </span>
              </div>
              <div className="flex items-center justify-center gap-2 sm:gap-4 py-1">
                {litterList.map((lit) => (
                  <motion.button
                    key={lit.id}
                    whileHover={{ scale: 1.15 }}
                    whileTap={{ scale: 0.85 }}
                    onClick={() => removeLitter(lit.id)}
                    className="flex-1 max-w-[110px] p-2 bg-white/95 dark:bg-black/60 rounded-xl shadow-md border-2 border-red-400 dark:border-red-500 flex flex-col items-center gap-1 cursor-pointer animate-bounce"
                    title={`¡Toca para recoger ${lit.name}!`}
                  >
                    <span className="text-3xl sm:text-4xl">{lit.icon}</span>
                    <span className="text-[11px] font-black text-red-600 dark:text-red-400">
                      {lit.name}
                    </span>
                    <span className="text-[9px] font-bold text-slate-500 bg-red-50 dark:bg-red-950/60 px-1.5 py-0.5 rounded-full">
                      Recoger 👆
                    </span>
                  </motion.button>
                ))}
              </div>
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-emerald-100/90 dark:bg-emerald-950/70 border-2 border-emerald-400 rounded-2xl p-2 sm:p-2.5 text-center shadow-xs flex items-center justify-center gap-2"
            >
              <span className="text-base sm:text-lg">✨</span>
              <span className="text-xs sm:text-sm font-black text-emerald-800 dark:text-emerald-200">
                ¡Césped 100% limpio! No hay basura. ¡Ahora haz florecer las plantitas! 🌸🌱
              </span>
            </motion.div>
          )}

          {/* 4 Plants in responsive 2x2 grid on mobile, 4 columns on desktop */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3.5 my-1">
            {plantsState.map((plant) => (
              <motion.div
                key={plant.id}
                whileHover={{ scale: 1.02 }}
                className={`p-2.5 sm:p-3.5 rounded-2xl bg-white/90 dark:bg-black/60 border-2 transition-all shadow-md flex flex-col items-center justify-between text-center gap-1.5 ${
                  plant.stage >= 3
                    ? "border-amber-400 dark:border-amber-400 ring-2 ring-amber-300/40 bg-gradient-to-b from-white to-amber-50 dark:from-black/60 dark:to-amber-950/20"
                    : "border-emerald-300 dark:border-emerald-700 hover:border-emerald-400"
                }`}
              >
                {/* Plant Icon & Bounce */}
                <motion.button
                  whileHover={{ scale: 1.15 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => waterPlant(plant.id)}
                  className="relative p-1 cursor-pointer"
                  title={`Toca para regar ${plant.label}`}
                >
                  <div className="text-5xl sm:text-6xl md:text-7xl filter drop-shadow-md select-none">
                    {plant.icon}
                  </div>
                  {plant.stage >= 3 && (
                    <span className="absolute -top-1 -right-1 text-base sm:text-lg animate-spin-slow">
                      ✨
                    </span>
                  )}
                </motion.button>

                {/* Label */}
                <span className="text-xs sm:text-sm font-black text-slate-800 dark:text-slate-100">
                  {plant.label}
                </span>

                {/* Stage Dots / Progress */}
                <div className="flex items-center gap-1">
                  {[1, 2, 3].map((step) => (
                    <div
                      key={step}
                      className={`w-2 h-2 rounded-full transition-all ${
                        plant.stage >= step
                          ? "bg-emerald-500 scale-110"
                          : "bg-slate-300 dark:bg-slate-700"
                      }`}
                    />
                  ))}
                  <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 ml-1">
                    {plant.stage >= 3 ? "¡Listo!" : `${plant.stage}/3`}
                  </span>
                </div>

                {/* Action Button */}
                <motion.button
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.94 }}
                  onClick={() => waterPlant(plant.id)}
                  className={`w-full py-1.5 px-2 rounded-xl text-xs font-black shadow-xs flex items-center justify-center gap-1 cursor-pointer transition-all ${
                    plant.stage >= 3
                      ? "bg-amber-400 hover:bg-amber-500 text-amber-950 ring-1 ring-amber-300"
                      : "bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white"
                  }`}
                >
                  {plant.stage >= 3 ? (
                    <>
                      <span>🌟</span>
                      <span>¡Floreció!</span>
                    </>
                  ) : (
                    <>
                      <span>💧</span>
                      <span>Regar</span>
                    </>
                  )}
                </motion.button>
              </motion.div>
            ))}
          </div>

          <div className="text-center text-[11px] sm:text-xs font-bold text-emerald-800/80 dark:text-emerald-300/80 pt-0.5">
            🌱 Suelo fértil cuidado con amor por BioKids 🌱
          </div>

          {/* Victory overlay when completed */}
          {isCompleted && (
            <motion.div
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              className="absolute inset-0 flex flex-col items-center justify-center bg-emerald-950/90 backdrop-blur-xs text-white p-6 z-30 rounded-3xl"
            >
              <span className="text-6xl sm:text-7xl animate-bounce">🎉🌸✨</span>
              <p className="font-black text-xl sm:text-2xl mt-3 text-center">¡El Jardín Mágico está Florecido!</p>
              <p className="text-xs sm:text-sm text-emerald-100 max-w-sm text-center mt-1">
                ¡Recogiste toda la basura y cuidaste cada plantita con agua fresca!
              </p>
              <div className="mt-3 px-4 py-1.5 bg-amber-400 text-amber-950 font-black text-xs sm:text-sm rounded-full shadow-lg animate-pulse">
                +3 ⭐ para tu diploma
              </div>
            </motion.div>
          )}
        </div>

        {/* Counters & Progress summary */}
        <div className="mt-4 pt-3 border-t border-emerald-500/20 space-y-2">
          <div className="flex items-center justify-between text-xs sm:text-sm font-black text-slate-700 dark:text-slate-200 px-1">
            <span className="flex items-center gap-1.5">
              💧 Riegos: <strong className="text-base text-blue-600 dark:text-blue-400">{waterCount}/6</strong>
            </span>
            <span className="flex items-center gap-1.5">
              🧹 Basuras retiradas: <strong className="text-base text-emerald-600 dark:text-emerald-400">{cleanedLitter}/3</strong>
            </span>
          </div>

          {/* Overall progress bar */}
          <div className="w-full h-2.5 sm:h-3 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden shadow-inner">
            <motion.div
              className="h-full bg-gradient-to-r from-blue-500 via-emerald-500 to-green-500 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(100, ((waterCount + cleanedLitter) / 9) * 100)}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 text-center font-bold">
            {isCompleted
              ? "¡Misión cumplida con éxito! 🎉"
              : `Progreso: ${Math.round(Math.min(100, ((waterCount + cleanedLitter) / 9) * 100))}% de la misión`}
          </p>
        </div>
      </GlassCard>
    </div>
  );
}

// ── 4. Mini-Juego: Guardianes del Lago de Maracaibo (Versión Ultra-Visual Infantil) ──
interface LakeDebris {
  id: number;
  emoji: string;
  name: string;
  x: number;
  y: number;
  color: string;
  bobDelay: number;
}

const INITIAL_LAKE_DEBRIS: LakeDebris[] = [
  { id: 1, emoji: "🧴", name: "Botella", x: 20, y: 46, color: "from-sky-400 to-blue-500", bobDelay: 0 },
  { id: 2, emoji: "🛍️", name: "Bolsa", x: 76, y: 42, color: "from-pink-400 to-rose-500", bobDelay: 0.6 },
  { id: 3, emoji: "🥤", name: "Vaso", x: 48, y: 55, color: "from-amber-400 to-orange-500", bobDelay: 1.2 },
  { id: 4, emoji: "🥫", name: "Lata", x: 80, y: 68, color: "from-red-400 to-rose-600", bobDelay: 0.3 },
  { id: 5, emoji: "🛞", name: "Caucho", x: 22, y: 70, color: "from-slate-500 to-slate-700", bobDelay: 0.9 },
  { id: 6, emoji: "📦", name: "Caja", x: 50, y: 76, color: "from-amber-600 to-yellow-700", bobDelay: 1.5 },
];


function GameLakeMaracaibo({
  onComplete,
  onBack,
}: {
  onComplete: (points: number) => void;
  onBack: () => void;
}) {
  const [debris, setDebris] = useState<LakeDebris[]>(INITIAL_LAKE_DEBRIS);
  const [collected, setCollected] = useState<LakeDebris[]>([]);
  const [toninaJumping, setToninaJumping] = useState(false);
  const [splashes, setSplashes] = useState<{ id: number; x: number; y: number; text: string }[]>([]);
  const [toniSpeech, setToniSpeech] = useState<string>("¡Hola! Toca la basura para salvar nuestro Lago 🐬");

  const cleanLakeItem = (item: LakeDebris) => {
    // Sonido acuático y respuesta háptica
    playWaterSplashSound();
    triggerHapticSuccess();

    // Tonina salta de alegría
    setToninaJumping(true);
    setTimeout(() => setToninaJumping(false), 900);

    // Efecto visual de salpicadura de agua
    const splashId = Date.now() + Math.random();
    setSplashes((prev) => [
      ...prev,
      { id: splashId, x: item.x, y: item.y, text: `¡Salvaste ${item.name}! 💦` },
    ]);
    setTimeout(() => {
      setSplashes((prev) => prev.filter((s) => s.id !== splashId));
    }, 1200);

    // Mover a recolectados
    setDebris((prev) => prev.filter((d) => d.id !== item.id));
    setCollected((prev) => {
      const next = [...prev, item];
      // Actualizar diálogo de Toni
      if (next.length === 1) setToniSpeech("¡Qué rico! ¡El agua se pone más limpia! 🌊✨");
      else if (next.length === 2) setToniSpeech("¡Mira cómo sonríen los pececitos! 🐠");
      else if (next.length === 3) setToniSpeech("¡La mitad del Lago está limpia! ¡Sigue! 🌟");
      else if (next.length === 4) setToniSpeech("¡Eres un héroe del ambiente! 💖");
      else if (next.length === 5) setToniSpeech("¡Solo falta UN residuo! ¡Tú puedes! 🎯");
      else if (next.length >= 6) {
        setToniSpeech("¡EL LAGO DE MARACAIBO ESTÁ LIMPIO! 🎉🐬✨");
        confetti({
          particleCount: 120,
          spread: 80,
          origin: { y: 0.5 },
          colors: ["#38bdf8", "#06b6d4", "#fbbf24", "#34d399", "#f472b6"],
        });
        setTimeout(() => onComplete(4), 2200);
      }
      return next;
    });
  };

  const restartGame = () => {
    setDebris(INITIAL_LAKE_DEBRIS);
    setCollected([]);
    setToniSpeech("¡Vamos a limpiar el Lago otra vez! 🐬💪");
  };

  const collectedCount = collected.length;
  const purityPercent = Math.round((collectedCount / 6) * 100);

  return (
    <div className="space-y-3 sm:space-y-4 max-w-4xl mx-auto">
      {/* Barra superior de navegación amigable para niños */}
      <div className="flex items-center justify-between px-1">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onBack}
          className="px-3.5 py-1.5 rounded-2xl bg-white/90 dark:bg-black/60 border-2 border-sky-400 text-sky-800 dark:text-sky-300 text-xs sm:text-sm font-black shadow-md flex items-center gap-1.5 cursor-pointer"
        >
          <span>←</span>
          <span>Volver a Juegos</span>
        </motion.button>

        {/* Resumen de rescate con estrellas */}
        <div className="flex items-center gap-2 bg-gradient-to-r from-amber-400 to-amber-500 text-amber-950 px-3.5 py-1.5 rounded-2xl font-black text-xs sm:text-sm shadow-md">
          <span>🐬 Rescate:</span>
          <span className="text-white text-sm sm:text-base font-black">
            {collectedCount}/6
          </span>
          <span className="text-xs">⭐</span>
        </div>
      </div>

      {/* Tarjeta y Escenario del Lago - Adaptado a la altura de la pantalla móvil (62vh) */}
      <GlassCard className="p-3 sm:p-5 bg-white/90 dark:bg-black/40 border-3 border-sky-400/50 shadow-xl overflow-hidden">
        {/* Cabecera del Juego */}
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="text-xl sm:text-2xl animate-bounce">🌊</span>
            <div>
              <h2 className="text-sm sm:text-base font-black text-sky-900 dark:text-sky-200 leading-tight">
                Rescate en el Lago de Maracaibo
              </h2>
              <p className="text-[11px] sm:text-xs text-sky-700 dark:text-sky-400 font-bold">
                Toca los plásticos para sacarlos del agua y salvar a las toninas
              </p>
            </div>
          </div>

          {/* Medidor de pureza */}
          <div className="text-right hidden xs:block">
            <div className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Agua Limpia
            </div>
            <div className="text-xs sm:text-sm font-black text-emerald-600 dark:text-emerald-400">
              {purityPercent}% 💧
            </div>
          </div>
        </div>

        {/* Barra de progreso de Pureza del Lago */}
        <div className="w-full h-3 sm:h-3.5 bg-slate-200 dark:bg-slate-700/80 rounded-full overflow-hidden shadow-inner p-0.5 mb-3 border border-sky-300/40">
          <motion.div
            className={`h-full rounded-full transition-all duration-500 ${
              purityPercent === 100
                ? "bg-gradient-to-r from-emerald-400 to-teal-400 shadow-md"
                : "bg-gradient-to-r from-amber-400 via-sky-400 to-blue-500"
            }`}
            initial={{ width: 0 }}
            animate={{ width: `${Math.max(8, purityPercent)}%` }}
          />
        </div>

        {/* ── ESCENARIO DEL LAGO DE MARACAIBO (Canvas Adaptable) ────────────────── */}
        <div
          className={`relative w-full h-[58vh] min-h-[460px] max-h-[620px] sm:h-[520px] rounded-3xl overflow-hidden select-none border-4 transition-colors duration-700 shadow-2xl ${
            purityPercent === 100
              ? "border-emerald-400 bg-gradient-to-b from-sky-200 via-cyan-300 to-blue-600"
              : purityPercent >= 50
              ? "border-sky-400 bg-gradient-to-b from-sky-300 via-cyan-500 to-blue-700"
              : "border-sky-500 bg-gradient-to-b from-sky-300 via-teal-600/80 to-blue-900"
          }`}
        >
          {/* 1. CIELO Y SOL ZULIANO ☀️ */}
          <div className="absolute top-2 left-3 flex items-center gap-2 z-10 pointer-events-none">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 25, ease: "linear" }}
              className="text-4xl sm:text-5xl filter drop-shadow-md"
            >
              ☀️
            </motion.div>
            <div className="bg-white/80 dark:bg-black/50 backdrop-blur-xs px-2.5 py-1 rounded-full border border-white/60 shadow-xs">
              <span className="text-[10px] sm:text-xs font-black text-amber-700 dark:text-amber-300">
                Sol Zuliano Radiante 💛
              </span>
            </div>
          </div>

          {/* Nubes flotantes */}
          <motion.div
            animate={{ x: [-100, 400] }}
            transition={{ repeat: Infinity, duration: 28, ease: "linear" }}
            className="absolute top-4 left-0 text-3xl opacity-75 pointer-events-none z-10"
          >
            ☁️
          </motion.div>
          <motion.div
            animate={{ x: [400, -100] }}
            transition={{ repeat: Infinity, duration: 34, ease: "linear" }}
            className="absolute top-8 left-0 text-2xl opacity-60 pointer-events-none z-10"
          >
            ☁️
          </motion.div>

          {/* Garza Morena volando */}
          <motion.div
            animate={{ x: [-60, 440], y: [0, -8, 0, 6, 0] }}
            transition={{ repeat: Infinity, duration: 18, ease: "easeInOut" }}
            className="absolute top-12 left-0 text-3xl sm:text-4xl pointer-events-none z-10 filter drop-shadow-xs"
            title="Garza Zuliana volando sobre el Lago"
          >
            🦩
          </motion.div>

          {/* 2. BOTE ECO-GUARDIÁN & CANASTA DE RECICLAJE (Top Right) */}
          <div className="absolute top-2 right-2 z-20 bg-white/90 dark:bg-black/70 backdrop-blur-md p-2 rounded-2xl border-2 border-sky-400 shadow-lg max-w-[170px] sm:max-w-[210px]">
            <div className="flex items-center justify-between gap-1 mb-1 text-[10px] sm:text-xs font-black text-sky-800 dark:text-sky-200">
              <span className="flex items-center gap-1">
                🚤 <span>Bote Limpiador</span>
              </span>
              <span className="text-amber-500">{collectedCount}/6</span>
            </div>
            {/* 6 ranuras de residuos rescatados */}
            <div className="grid grid-cols-6 gap-1">
              {[0, 1, 2, 3, 4, 5].map((slotIdx) => {
                const item = collected[slotIdx];
                return (
                  <motion.div
                    key={slotIdx}
                    initial={item ? { scale: 0 } : false}
                    animate={item ? { scale: [0, 1.25, 1] } : {}}
                    className={`h-6 sm:h-7 rounded-lg flex items-center justify-center text-xs sm:text-sm border ${
                      item
                        ? "bg-emerald-100 dark:bg-emerald-950/70 border-emerald-400 shadow-xs"
                        : "bg-slate-100/60 dark:bg-slate-800/40 border-dashed border-slate-300 dark:border-slate-600"
                    }`}
                  >
                    {item ? item.emoji : "○"}
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* 3. ILUSTRACIÓN VECTORIAL DEL PUENTE GENERAL RAFAEL URDANETA 🌉 */}
          <div className="absolute top-14 sm:top-16 left-0 right-0 z-0 pointer-events-none opacity-90">
            {/* Silueta del Puente con Pilas dobles en V y tirantes */}
            <svg
              className="w-full h-16 sm:h-20 text-slate-700/50 dark:text-slate-300/40"
              viewBox="0 0 800 120"
              preserveAspectRatio="none"
              fill="none"
              stroke="currentColor"
            >
              {/* Tablero de la carretera */}
              <line x1="0" y1="80" x2="800" y2="80" strokeWidth="6" stroke="#475569" />
              <line x1="0" y1="77" x2="800" y2="77" strokeWidth="2" stroke="#94a3b8" />

              {/* Pilares y Torres en 'H' invertida características de Urdaneta */}
              {[120, 240, 360, 480, 600, 720].map((px) => (
                <g key={px}>
                  {/* Base de concreto en el agua */}
                  <rect x={px - 14} y="78" width="28" height="42" fill="#64748b" stroke="#334155" strokeWidth="2" />
                  {/* Torre vertical */}
                  <line x1={px - 8} y1="80" x2={px - 4} y2="15" strokeWidth="4" stroke="#94a3b8" />
                  <line x1={px + 8} y1="80" x2={px + 4} y2="15" strokeWidth="4" stroke="#94a3b8" />
                  <line x1={px - 6} y1="35" x2={px + 6} y2="35" strokeWidth="3" stroke="#94a3b8" />
                  {/* Tirantes de suspensión (cables) */}
                  <line x1={px} y1="18" x2={px - 50} y2="78" strokeWidth="1.2" stroke="#cbd5e1" />
                  <line x1={px} y1="18" x2={px - 30} y2="78" strokeWidth="1.2" stroke="#cbd5e1" />
                  <line x1={px} y1="18" x2={px + 30} y2="78" strokeWidth="1.2" stroke="#cbd5e1" />
                  <line x1={px} y1="18" x2={px + 50} y2="78" strokeWidth="1.2" stroke="#cbd5e1" />
                </g>
              ))}
            </svg>

            {/* Carrito en movimiento sobre el puente */}
            <motion.div
              animate={{ x: [-20, 820] }}
              transition={{ repeat: Infinity, duration: 16, ease: "linear" }}
              className="absolute top-11 text-xs"
            >
              🚗
            </motion.div>

            {/* Cartel identificador del Puente */}
            <div className="text-center -mt-2">
              <span className="inline-block px-3 py-0.5 rounded-full bg-white/70 dark:bg-black/60 backdrop-blur-xs text-[10px] sm:text-xs font-black text-sky-900 dark:text-sky-200 tracking-wider uppercase shadow-xs border border-white/50">
                🌉 Puente Gral. Rafael Urdaneta · Maracaibo
              </span>
            </div>
          </div>

          {/* 4. OLAS DE AGUA EN MOVIMIENTO (Superficie del Lago) 🌊 */}
          <div className="absolute top-28 sm:top-32 left-0 right-0 h-10 overflow-hidden pointer-events-none z-10">
            <motion.div
              animate={{ x: [-20, 20, -20] }}
              transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
              className="w-[110%] -ml-4"
            >
              <svg viewBox="0 0 1200 120" preserveAspectRatio="none" className="w-full h-10 fill-sky-200/50">
                <path d="M0,0 C150,60 350,-40 500,20 C650,80 900,-20 1200,30 L1200,120 L0,120 Z" />
              </svg>
            </motion.div>
          </div>

          {/* Rayos de luz submarina */}
          <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-white/15 pointer-events-none" />

          {/* Burbujitas ascendentes continuas */}
          {[15, 35, 55, 75, 90].map((bx, i) => (
            <motion.div
              key={i}
              animate={{ y: [480, -20], opacity: [0, 0.8, 0] }}
              transition={{
                repeat: Infinity,
                duration: 6 + i * 1.5,
                delay: i * 1.2,
                ease: "easeOut",
              }}
              style={{ left: `${bx}%` }}
              className="absolute bottom-0 text-base sm:text-lg pointer-events-none select-none z-10"
            >
              🫧
            </motion.div>
          ))}

          {/* 5. FONDO DEL LAGO: ALGAS Y ARENA 🌿 */}
          <div className="absolute bottom-0 left-0 right-0 h-14 bg-gradient-to-t from-amber-700/30 via-amber-600/10 to-transparent pointer-events-none z-10 flex items-end justify-between px-4 pb-1">
            {/* Algas marinas danzantes */}
            <motion.div
              animate={{ rotate: [-6, 6, -6] }}
              transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
              className="text-2xl sm:text-3xl origin-bottom"
            >
              🌿
            </motion.div>

            {/* Conchas y caracoles */}
            <div className="flex items-center gap-2 text-xl opacity-80">
              <span>🐚</span>
              <span>⭐</span>
            </div>

            {/* Cangrejito Panchito caminando de lado */}
            <motion.div
              animate={{ x: [-30, 30, -30] }}
              transition={{ repeat: Infinity, duration: 5, ease: "easeInOut" }}
              className="text-2xl sm:text-3xl"
              title="Panchito el Cangrejito del Lago"
            >
              🦀
            </motion.div>

            <motion.div
              animate={{ rotate: [6, -6, 6] }}
              transition={{ repeat: Infinity, duration: 2.5, ease: "easeInOut" }}
              className="text-2xl sm:text-3xl origin-bottom"
            >
              🌿
            </motion.div>
          </div>

          {/* Pececitos nadando en grupo 🐠 */}
          <motion.div
            animate={{ x: [-50, 420], y: [0, -10, 0, 10, 0] }}
            transition={{ repeat: Infinity, duration: 12, ease: "linear" }}
            className="absolute top-44 left-0 flex items-center gap-2 pointer-events-none z-15"
          >
            <span className="text-2xl filter drop-shadow-sm">🐠</span>
            <span className="text-xl filter drop-shadow-sm">🐟</span>
            <span className="text-lg filter drop-shadow-sm">🐡</span>
          </motion.div>

          {/* 6. TONI LA TONINA DEL LAGO (Delfín Rosado/Gris de Agua Dulce) 🐬 */}
          <motion.div
            animate={
              toninaJumping
                ? { y: [-65, 0], rotate: [-25, 10, 0], scale: [1, 1.3, 1] }
                : { x: [20, 140, 20], y: [0, -16, 0] }
            }
            transition={
              toninaJumping
                ? { duration: 0.8, ease: "easeOut" }
                : { repeat: Infinity, duration: 5, ease: "easeInOut" }
            }
            className="absolute top-28 left-6 z-25 flex flex-col items-center pointer-events-none"
          >
            {/* Bocadillo de diálogo de Toni */}
            <motion.div
              key={toniSpeech}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="mb-1 px-3 py-1 bg-white/95 dark:bg-black/80 rounded-2xl border-2 border-sky-400 shadow-md text-[10px] sm:text-xs font-black text-sky-900 dark:text-sky-200 max-w-[190px] text-center"
            >
              {toniSpeech}
            </motion.div>

            {/* Mascota Tonina */}
            <div className="relative">
              <span className="text-6xl sm:text-7xl filter drop-shadow-lg select-none block transform hover:scale-110 transition-transform">
                🐬
              </span>
              {toninaJumping && (
                <span className="absolute -bottom-2 -left-2 text-2xl animate-ping">
                  💦
                </span>
              )}
            </div>
            <span className="text-[10px] font-black text-white bg-sky-900/70 px-2 py-0.5 rounded-full shadow-xs mt-0.5">
              Toni la Tonina
            </span>
          </motion.div>

          {/* 7. PARTICULAS DE SALPICADURA AL TOCAR UN PLÁSTICO 💦 */}
          <AnimatePresence>
            {splashes.map((s) => (
              <motion.div
                key={s.id}
                initial={{ opacity: 1, scale: 0.5, y: 0 }}
                animate={{ opacity: 0, scale: 1.6, y: -45 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.1 }}
                style={{ left: `${s.x}%`, top: `${s.y}%` }}
                className="absolute z-35 pointer-events-none flex flex-col items-center -translate-x-1/2 -translate-y-1/2"
              >
                <div className="flex items-center gap-1 text-3xl">
                  <span>💦</span>
                  <span>✨</span>
                  <span>🫧</span>
                </div>
                <span className="text-xs sm:text-sm font-black text-white bg-blue-600/90 px-2.5 py-0.5 rounded-full shadow-lg">
                  {s.text}
                </span>
              </motion.div>
            ))}
          </AnimatePresence>

          {/* 8. RESIDUOS FLOTANTES EN EL AGUA (Objetivos Táctiles Grandes para Niños) 🧴 */}
          {debris.map((d, idx) => (
            <motion.div
              key={d.id}
              animate={{
                y: [0, -12, 0],
                rotate: [-6, 6, -6],
              }}
              transition={{
                repeat: Infinity,
                duration: 3 + (idx % 3) * 0.5,
                delay: d.bobDelay,
                ease: "easeInOut",
              }}
              style={{ left: `${d.x}%`, top: `${d.y}%` }}
              className="absolute z-30 -translate-x-1/2 -translate-y-1/2"
            >

              {/* Aro salvavidas flotante y botón de recolección */}
              <motion.button
                whileHover={{ scale: 1.25 }}
                whileTap={{ scale: 0.8 }}
                onClick={() => cleanLakeItem(d)}
                className="relative group p-3 sm:p-4 rounded-full bg-white/95 dark:bg-slate-900/90 shadow-2xl border-4 border-amber-400 dark:border-amber-300 cursor-pointer flex flex-col items-center justify-center transition-all hover:border-emerald-400"
                title={`Toca para rescatar ${d.name}`}
              >
                {/* Ondulación de agua debajo del objeto */}
                <span className="absolute -inset-2 rounded-full border-2 border-cyan-300/60 animate-ping pointer-events-none" />

                {/* Emoji gigante del residuo */}
                <span className="text-4xl sm:text-5xl filter drop-shadow-md select-none group-hover:scale-110 transition-transform">
                  {d.emoji}
                </span>

                {/* Etiqueta con nombre amigable para niños */}
                <span className="absolute -bottom-5 px-2 py-0.5 rounded-full bg-amber-500 text-amber-950 text-[10px] sm:text-xs font-black shadow-md whitespace-nowrap">
                  {d.name} 👆
                </span>
              </motion.button>
            </motion.div>
          ))}

          {/* 9. PANTALLA DE VICTORIA CELEBRATORIA 🎉 */}
          {debris.length === 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: "spring", stiffness: 200, damping: 18 }}
              className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-sky-600/90 via-blue-700/95 to-indigo-900/95 backdrop-blur-md text-white p-6 z-40 text-center"
            >
              {/* Animación festiva de Toni con corona y amigos */}
              <motion.div
                animate={{ y: [0, -15, 0], rotate: [-4, 4, -4] }}
                transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                className="text-7xl sm:text-8xl mb-2 filter drop-shadow-2xl"
              >
                🐬👑✨
              </motion.div>

              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400 text-amber-950 font-black text-xs uppercase tracking-wider mb-2 shadow-md">
                ⭐ ¡MISIÓN CUMPLIDA CON ÉXITO! ⭐
              </div>

              <h3 className="font-black text-2xl sm:text-3xl text-white drop-shadow-md">
                ¡El Lago de Maracaibo está Limpio!
              </h3>
              <p className="text-xs sm:text-sm text-sky-100 max-w-md mt-1.5 font-bold leading-relaxed">
                ¡Eres un verdadero Guardián Ecológico! Las toninas, garzas y peces pueden nadar libres y felices gracias a tu ayuda.
              </p>

              {/* Animalitos agradecidos */}
              <div className="flex items-center gap-3 text-3xl my-3">
                <span className="animate-bounce">🐬</span>
                <span className="animate-bounce delay-100">🦩</span>
                <span className="animate-bounce delay-200">🐠</span>
                <span className="animate-bounce delay-300">🦀</span>
                <span className="animate-bounce delay-400">🐢</span>
              </div>

              {/* Botones de acción infantiles */}
              <div className="flex flex-col sm:flex-row items-center gap-2.5 mt-2 w-full max-w-xs">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={restartGame}
                  className="w-full py-2.5 px-4 rounded-2xl bg-amber-400 hover:bg-amber-500 text-amber-950 font-black text-xs sm:text-sm shadow-lg flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>¡Jugar Otra Vez!</span>
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => onComplete(4)}
                  className="w-full py-2.5 px-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-black text-xs sm:text-sm shadow-lg flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Trophy className="w-4 h-4 text-amber-300" />
                  <span>Reclamar Estrellas (+4 ⭐)</span>
                </motion.button>
              </div>
            </motion.div>
          )}
        </div>
      </GlassCard>
    </div>
  );
}


// ── 5. Mini-Juego: Eco Trivia Infantil con Dibujos ─────────────────────────
function GameTrivia({
  onComplete,
  onBack,
}: {
  onComplete: (points: number) => void;
  onBack: () => void;
}) {
  const [currentQ, setCurrentQ] = useState(0);
  const [triviaScore, setTriviaScore] = useState(0);

  const questions = [
    {
      q: "¿Qué debemos hacer con el grifo de agua al cepillarnos los dientes?",
      icon: "🚰",
      options: [
        { text: "Cerrar el grifo para no botar agua", icon: "✅", correct: true },
        { text: "Dejar correr el agua todo el tiempo", icon: "❌", correct: false },
      ],
      tip: "¡Cerrar el grifo ahorra muchos litros de agua limpia!",
    },
    {
      q: "¿Dónde debemos botar la cáscara de un cambur o manzana?",
      icon: "🍎",
      options: [
        { text: "En el contenedor morado de restos orgánicos", icon: "🟣", correct: true },
        { text: "Tirarla al piso en la calle", icon: "🚯", correct: false },
      ],
      tip: "¡Los restos de frutas sirven de abono para las flores!",
    },
    {
      q: "¿Qué debemos apagar cuando salimos de una habitación?",
      icon: "💡",
      options: [
        { text: "Apagar la luz y el aire si no se usan", icon: "💡", correct: true },
        { text: "Dejar todo encendido todo el día", icon: "⚡", correct: false },
      ],
      tip: "¡Ahorrar energía eléctrica cuida el planeta Tierra!",
    },
    {
      q: "¿Qué es mejor llevar para hacer compras en el supermercado?",
      icon: "🛍️",
      options: [
        { text: "Una bolsa de tela mágica reutilizable", icon: "👜", correct: true },
        { text: "Pedir 10 bolsas plásticas desechables", icon: "🗑️", correct: false },
      ],
      tip: "¡Las bolsas de tela se usan muchas veces sin contaminar!",
    },
  ];

  const q = questions[currentQ];

  const handleAnswer = (isCorrect: boolean) => {
    if (isCorrect) {
      playEcoActionSound();
      triggerHapticSuccess();
      setTriviaScore((s) => s + 1);
      toast.success("¡Respuesta Correcta! ⭐", { duration: 1200 });
    } else {
      triggerHapticImpact();
      toast.info(q.tip, { duration: 1500 });
    }

    setTimeout(() => {
      if (currentQ + 1 < questions.length) {
        setCurrentQ((idx) => idx + 1);
      } else {
        onComplete(triviaScore >= 2 ? 3 : 2);
      }
    }, 1100);
  };

  return (
    <div className="space-y-4">
      {/* Sub-header navigation */}
      <div className="flex items-center justify-between px-1">
        <button
          onClick={onBack}
          className="text-xs sm:text-sm font-black text-purple-700 dark:text-purple-400 hover:underline flex items-center gap-1"
        >
          ← Volver a Juegos
        </button>
        <span className="text-xs sm:text-sm font-black text-purple-600 dark:text-purple-400">
          Pregunta {currentQ + 1} de {questions.length}
        </span>
      </div>

      <GlassCard className="p-5 sm:p-8 text-center bg-white/90 dark:bg-black/40 border-2 border-purple-400/40">
        {/* Big Question Stage */}
        <div className="my-3 p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-purple-100 to-pink-100 dark:from-purple-950/40 dark:to-pink-950/40 border-3 border-purple-300 dark:border-purple-700">
          <div className="text-6xl sm:text-7xl mb-3">{q.icon}</div>
          <h3 className="text-lg sm:text-2xl font-black text-slate-900 dark:text-slate-100 leading-snug">
            {q.q}
          </h3>
        </div>

        {/* Options - Big Buttons */}
        <div className="space-y-3.5 mt-4">
          {q.options.map((opt, i) => (
            <motion.button
              key={i}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleAnswer(opt.correct)}
              className="w-full p-5 sm:p-6 rounded-3xl bg-white dark:bg-white/10 border-3 border-purple-200 dark:border-purple-800 hover:border-purple-500 font-black text-base sm:text-lg flex items-center justify-between shadow-md cursor-pointer transition-all"
            >
              <div className="flex items-center gap-3.5">
                <span className="text-3xl sm:text-4xl">{opt.icon}</span>
                <span className="text-left text-slate-900 dark:text-slate-100">
                  {opt.text}
                </span>
              </div>
              <span className="text-purple-600 dark:text-purple-300 font-extrabold text-sm">
                Seleccionar →
              </span>
            </motion.button>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}

// ── 6. Diploma Infantil: Pequeño Guardián de la Tierra ───────────────────────
function KidsDiploma({
  kidName,
  stars,
  onBack,
}: {
  kidName: string;
  stars: number;
  onBack: () => void;
}) {
  const dateStr = new Date().toLocaleDateString("es-VE", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="space-y-5 max-w-2xl mx-auto">
      <motion.div
        initial={{ scale: 0.92, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="p-6 sm:p-10 rounded-3xl bg-gradient-to-br from-amber-50 via-yellow-100 to-amber-200 dark:from-[#1b2612] dark:via-[#163f28] dark:to-[#0f2e1f] border-4 border-amber-400 text-center shadow-2xl relative overflow-hidden text-slate-800 dark:text-slate-100"
      >
        <div className="absolute top-3 left-4 text-3xl">🌱</div>
        <div className="absolute top-3 right-4 text-3xl">✨</div>

        <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-amber-500/20 border-2 border-amber-500 text-amber-900 dark:text-amber-300 font-black text-xs uppercase tracking-widest mb-3">
          🏆 BioCampus Kids · Certificado Oficial Zuliano
        </div>

        <h2 className="text-2xl sm:text-4xl font-black text-amber-950 dark:text-amber-200">
          DIPLOMA DE HONOR
        </h2>
        <p className="text-xs sm:text-sm text-amber-800 dark:text-amber-300 font-bold mt-1">
          Se otorga con orgullo y alegría a:
        </p>

        <div className="my-4 py-3 px-6 rounded-2xl bg-white/90 dark:bg-black/40 border-3 border-dashed border-amber-400 inline-block shadow-sm">
          <span className="text-2xl sm:text-3xl font-black text-emerald-700 dark:text-emerald-400">
            {kidName}
          </span>
        </div>

        <p className="text-sm sm:text-base text-slate-700 dark:text-slate-200 leading-relaxed max-w-md mx-auto">
          Por su valiosa labor como <strong>Pequeño Guardián del Medio Ambiente</strong>,
          clasificando residuos, cuidando a las plantitas y protegiendo el Lago de Maracaibo.
        </p>

        <div className="flex items-center justify-center gap-4 sm:gap-6 my-5">
          <div className="p-3 sm:p-4 rounded-2xl bg-white/80 dark:bg-white/10 text-center shadow-xs border border-amber-300 min-w-[100px]">
            <span className="text-3xl sm:text-4xl block">⭐</span>
            <span className="text-sm sm:text-base font-black text-amber-600">{stars} Estrellas</span>
          </div>
          <div className="p-3 sm:p-4 rounded-2xl bg-white/80 dark:bg-white/10 text-center shadow-xs border border-amber-300 min-w-[100px]">
            <span className="text-3xl sm:text-4xl block">🏅</span>
            <span className="text-sm sm:text-base font-black text-emerald-600">Medalla Oro</span>
          </div>
        </div>

        <div className="pt-3 border-t border-amber-400/40 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
          <span>Emitido con amor en Maracaibo, Zulia · {dateStr}</span>
        </div>

        <button
          onClick={() => {
            triggerHapticSuccess();
            confetti({ particleCount: 140, spread: 80 });
            toast.success("¡Felicidades por cuidar el planeta! 🌿✨");
          }}
          className="mt-5 w-full py-3.5 sm:py-4 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-black text-sm sm:text-base shadow-lg active:scale-95 transition-all cursor-pointer"
        >
          ¡Celebrar con Confeti! 🎉
        </button>
      </motion.div>

      <button
        onClick={onBack}
        className="w-full py-3 rounded-2xl bg-white dark:bg-white/10 text-slate-700 dark:text-slate-200 font-black text-sm shadow-sm hover:bg-slate-50 transition-colors"
      >
        ← Volver a Juegos
      </button>
    </div>
  );
}
