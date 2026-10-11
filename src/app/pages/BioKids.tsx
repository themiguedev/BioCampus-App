import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useNavigate } from "react-router";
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
  Heart,
  CheckCircle2,
  X,
  Trees,
  Fish,
  HelpCircle,
  Trophy,
} from "lucide-react";
import { GlassCard } from "../components/GlassCard";
import { triggerHapticSuccess, triggerHapticImpact } from "../../lib/haptics";
import { playSuccessSound, playEcoActionSound } from "../../lib/audio";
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
  { id: "8", name: "Vaso de Vidrio Roto", emoji: "🍸", binType: "glass", tip: "¡Vidrio con cuidado al contenedor verde!" },
];

const BINS = [
  { type: "plastic", name: "Plástico", emoji: "🧴", color: "bg-blue-500", border: "border-blue-600", text: "text-blue-600" },
  { type: "paper", name: "Papel", emoji: "📄", color: "bg-amber-500", border: "border-amber-600", text: "text-amber-600" },
  { type: "glass", name: "Vidrio", emoji: "🫙", color: "bg-emerald-500", border: "border-emerald-600", text: "text-emerald-600" },
  { type: "organic", name: "Orgánico", emoji: "🍎", color: "bg-purple-500", border: "border-purple-600", text: "text-purple-600" },
] as const;

export function BioKids() {
  const navigate = useNavigate();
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
    <div className="min-h-screen bg-gradient-to-b from-[#bbf7d0] via-[#bae6fd] to-[#fed7aa] dark:from-[#062413] dark:via-[#0c2f3d] dark:to-[#1f2937] text-slate-800 dark:text-slate-100 pb-16">
      {/* Top Header Kids Friendly */}
      <div className="sticky top-0 z-30 bg-white/80 dark:bg-black/40 backdrop-blur-md border-b border-white/40 dark:border-white/10 px-4 py-3 flex items-center justify-between shadow-sm">
        <button
          onClick={() => {
            if (mode === "menu") {
              navigate("/app");
            } else {
              setMode("menu");
            }
          }}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-white dark:bg-white/10 shadow-sm border border-emerald-500/20 text-[#2d7a4f] dark:text-[#52b788] font-bold text-xs hover:scale-105 active:scale-95 transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{mode === "menu" ? "Volver a BioCampus" : "Menú Niños"}</span>
        </button>

        {/* Brand center */}
        <div className="flex items-center gap-1.5">
          <span className="text-2xl animate-bounce">🌱</span>
          <span className="font-black text-lg tracking-wider bg-gradient-to-r from-emerald-600 via-teal-500 to-amber-500 bg-clip-text text-transparent">
            BioKids 🎮
          </span>
        </div>

        {/* Stars counter */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 px-3 py-1 rounded-full bg-amber-400/20 border border-amber-400 text-amber-700 dark:text-amber-300 font-extrabold text-xs shadow-xs">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500 animate-spin-slow" />
            <span>{stars}</span>
          </div>

          <button
            onClick={() => setSoundOn(!soundOn)}
            className="p-1.5 rounded-full bg-white dark:bg-white/10 border border-black/5 dark:border-white/10 text-slate-600 dark:text-slate-300"
            title={soundOn ? "Silenciar sonido" : "Activar sonido"}
          >
            {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
        </div>
      </div>

      <div className="max-w-md mx-auto p-4 space-y-4">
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
      desc: "Arrastra y lanza la basura en su contenedor mágico",
      emoji: "♻️",
      badge: "¡Muy Divertido!",
      color: "from-emerald-400 to-green-600",
      starsReward: "+3 ⭐",
    },
    {
      id: "garden" as GameMode,
      title: "Riega y Salva el Bosque",
      desc: "Limpia la tierra, da agüita y haz florecer las plantitas",
      emoji: "🌸",
      badge: "Naturaleza",
      color: "from-amber-400 to-emerald-500",
      starsReward: "+3 ⭐",
    },
    {
      id: "lake" as GameMode,
      title: "Guardianes del Lago de Maracaibo",
      desc: "Rescata a las toninas y peces recogiendo el plástico",
      emoji: "🐬",
      badge: "Zulia Sostenible",
      color: "from-sky-400 to-blue-600",
      starsReward: "+4 ⭐",
    },
    {
      id: "trivia" as GameMode,
      title: "Eco Trivia con Dibujos",
      desc: "Adivina la mejor acción para proteger el planeta",
      emoji: "🧠",
      badge: "Aprende Jugando",
      color: "from-purple-400 to-pink-600",
      starsReward: "+3 ⭐",
    },
  ];

  return (
    <div className="space-y-4">
      {/* Banner de Bienvenida con Mascota Lumi */}
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="p-5 rounded-3xl bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 text-white shadow-xl relative overflow-hidden"
      >
        <div className="absolute -right-4 -bottom-4 text-7xl opacity-20 pointer-events-none">
          ✨
        </div>
        <div className="flex items-center gap-3.5">
          <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center text-4xl shadow-inner shrink-0 animate-bounce">
            🐿️
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-amber-200">
                ¡Hola, Amiguito Eco!
              </span>
            </div>
            {editing ? (
              <div className="flex items-center gap-1.5 mt-1">
                <input
                  type="text"
                  value={inputVal}
                  onChange={(e) => setInputVal(e.target.value)}
                  className="px-2 py-0.5 rounded-lg text-slate-800 text-sm font-bold w-36 outline-none"
                  maxLength={18}
                />
                <button
                  onClick={saveName}
                  className="px-2 py-0.5 rounded-lg bg-amber-400 text-slate-900 font-extrabold text-xs"
                >
                  OK
                </button>
              </div>
            ) : (
              <h2
                onClick={() => setEditing(true)}
                className="text-xl font-black leading-tight cursor-pointer hover:underline flex items-center gap-1.5"
                title="Toca para cambiar nombre"
              >
                <span>{kidName}</span>
                <span className="text-xs font-normal opacity-80">✏️</span>
              </h2>
            )}
            <p className="text-xs text-emerald-100 mt-0.5 font-medium">
              ¡Aprende a cuidar el medio ambiente jugando!
            </p>
          </div>
        </div>
      </motion.div>

      {/* Diploma Card Callout */}
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => onSelectMode("diploma")}
        className="w-full p-3.5 rounded-2xl bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-400 text-amber-950 font-black text-sm shadow-md flex items-center justify-between cursor-pointer border-2 border-white/60"
      >
        <div className="flex items-center gap-2.5">
          <span className="text-2xl">📜</span>
          <div className="text-left">
            <p className="leading-tight">Ver Mi Diploma Ecológico</p>
            <p className="text-[10px] font-bold opacity-80">Premio oficial de Pequeño Guardián</p>
          </div>
        </div>
        <span className="text-xs px-2 py-1 bg-white/70 rounded-full font-extrabold">
          Ver Diploma ✨
        </span>
      </motion.button>

      {/* Grid of Minigames */}
      <div className="grid grid-cols-1 gap-3.5 pt-1">
        {games.map((g, idx) => (
          <motion.div
            key={g.id}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.08 }}
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => onSelectMode(g.id)}
            className={`p-4 rounded-3xl bg-gradient-to-br ${g.color} text-white shadow-lg cursor-pointer relative overflow-hidden group`}
          >
            <div className="absolute right-2 top-2 text-6xl opacity-15 select-none pointer-events-none group-hover:scale-110 transition-transform">
              {g.emoji}
            </div>
            <div className="flex items-start gap-3.5 relative z-10">
              <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-3xl shadow-sm shrink-0">
                {g.emoji}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-white/30 text-white">
                    {g.badge}
                  </span>
                  <span className="text-xs font-black text-amber-200 ml-auto">
                    {g.starsReward}
                  </span>
                </div>
                <h3 className="font-black text-base leading-tight drop-shadow-xs">
                  {g.title}
                </h3>
                <p className="text-xs opacity-90 mt-1 leading-snug line-clamp-2">
                  {g.desc}
                </p>
              </div>
            </div>
          </motion.div>
        ))}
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
    }, 1200);
  };

  return (
    <div className="space-y-4">
      {/* Game Card Header */}
      <GlassCard className="p-4 text-center relative overflow-hidden bg-white/80 dark:bg-black/30">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400">
            Objeto {currentIndex + 1} de {items.length}
          </span>
          <span className="text-xs font-black text-amber-500">
            Aciertos: {score} ⭐
          </span>
        </div>

        {/* Current Item Card */}
        <div className="my-4 py-6 px-4 rounded-3xl bg-gradient-to-b from-white to-emerald-50 dark:from-white/10 dark:to-emerald-950/20 border-2 border-emerald-300 dark:border-emerald-700 shadow-inner flex flex-col items-center">
          <motion.div
            key={currentItem.id}
            initial={{ scale: 0, rotate: -20 }}
            animate={{ scale: 1, rotate: 0 }}
            className="text-7xl mb-2 filter drop-shadow-md select-none"
          >
            {currentItem.emoji}
          </motion.div>
          <h3 className="text-xl font-black text-slate-800 dark:text-slate-100">
            {currentItem.name}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            ¿En cuál contenedor debe ir este residuo?
          </p>
        </div>

        {/* Feedback message */}
        {feedback && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`p-3 rounded-2xl mb-4 text-xs font-black flex items-center justify-center gap-2 ${
              feedback.isCorrect
                ? "bg-emerald-500 text-white shadow-md animate-pulse"
                : "bg-amber-500 text-white shadow-md"
            }`}
          >
            {feedback.isCorrect ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <Sparkles className="w-4 h-4 shrink-0" />}
            <span>{feedback.text}</span>
          </motion.div>
        )}

        {/* Bins selection */}
        <p className="text-xs font-extrabold text-slate-600 dark:text-slate-300 mb-2">
          Toca el contenedor correcto:
        </p>
        <div className="grid grid-cols-2 gap-3">
          {BINS.map((b) => (
            <motion.button
              key={b.type}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handlePickBin(b.type)}
              className={`p-3.5 rounded-2xl text-white font-extrabold flex items-center justify-center gap-2 shadow-md ${b.color} active:brightness-110 cursor-pointer border-b-4 ${b.border}`}
            >
              <span className="text-2xl">{b.emoji}</span>
              <span className="text-sm">{b.name}</span>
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
    { id: 1, name: "Girasol Sol", stage: 1, icon: "🌱", needsWater: true },
    { id: 2, name: "Arbolito Roble", stage: 1, icon: "🌿", needsWater: true },
    { id: 3, name: "Flor Margarita", stage: 1, icon: "🌱", needsWater: true },
    { id: 4, name: "Cactus Dulce", stage: 1, icon: "🌵", needsWater: true },
  ]);
  const [litterList, setLitterList] = useState([
    { id: "l1", icon: "🥫", x: "15%", y: "20%" },
    { id: "l2", icon: "🥤", x: "75%", y: "45%" },
    { id: "l3", icon: "📦", x: "30%", y: "80%" },
  ]);

  const waterPlant = (id: number) => {
    playEcoActionSound();
    triggerHapticSuccess();
    setPlantsState((prev) =>
      prev.map((p) => {
        if (p.id === id) {
          const nextStage = p.stage + 1;
          let icon = "🌸";
          if (id === 1) icon = nextStage >= 3 ? "🌻" : "🌱";
          if (id === 2) icon = nextStage >= 3 ? "🌳" : "🌿";
          if (id === 3) icon = nextStage >= 3 ? "🌺" : "🌸";
          if (id === 4) icon = nextStage >= 3 ? "🌵" : "🪴";
          return { ...p, stage: nextStage, icon };
        }
        return p;
      })
    );
    setWaterCount((w) => {
      const next = w + 1;
      if (next >= 6 && litterList.length === 0) {
        setTimeout(() => onComplete(3), 1000);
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
        setTimeout(() => onComplete(3), 1000);
      }
      return next;
    });
  };

  return (
    <div className="space-y-4">
      <GlassCard className="p-4 text-center bg-white/80 dark:bg-black/30">
        <h3 className="text-lg font-black text-emerald-800 dark:text-emerald-300">
          🌸 Jardín Mágico de BioKids
        </h3>
        <p className="text-xs text-slate-600 dark:text-slate-300 mb-3">
          1. Toca la basura para limpiarla • 2. Toca las plantitas para regarlas con agüita
        </p>

        {/* Meadow area */}
        <div className="relative h-64 rounded-3xl bg-gradient-to-b from-sky-200 via-emerald-100 to-emerald-300 dark:from-sky-950 dark:via-emerald-950 dark:to-emerald-900 border-4 border-emerald-400 p-4 overflow-hidden shadow-inner flex items-center justify-around">
          {/* Decorative clouds and sun */}
          <div className="absolute top-2 left-4 text-2xl animate-pulse">☁️</div>
          <div className="absolute top-2 right-4 text-3xl animate-spin-slow">☀️</div>
          <div className="absolute bottom-1 w-full text-center text-xs opacity-40 font-mono">
            🌱 Suelo fértil y limpio 🌱
          </div>

          {/* Scattered Litter */}
          {litterList.map((lit) => (
            <motion.button
              key={lit.id}
              whileHover={{ scale: 1.2 }}
              whileTap={{ scale: 0.8 }}
              onClick={() => removeLitter(lit.id)}
              style={{ left: lit.x, top: lit.y }}
              className="absolute text-3xl p-1 bg-red-400/20 rounded-full cursor-pointer animate-bounce z-20"
              title="¡Toca para limpiar!"
            >
              {lit.icon}
            </motion.button>
          ))}

          {/* Plants */}
          {plantsState.map((plant) => (
            <motion.button
              key={plant.id}
              whileHover={{ scale: 1.15 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => waterPlant(plant.id)}
              className="flex flex-col items-center gap-1 cursor-pointer z-10"
            >
              <div className="text-5xl select-none filter drop-shadow-md">
                {plant.icon}
              </div>
              <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-white/80 dark:bg-black/60 shadow-xs">
                {plant.name}
              </span>
              <span className="text-[9px] text-emerald-800 dark:text-emerald-300 font-extrabold">
                {plant.stage >= 3 ? "¡Floreció! 🌟" : "💧 Regar"}
              </span>
            </motion.button>
          ))}
        </div>

        <div className="flex items-center justify-around mt-4 pt-2 border-t border-emerald-500/20 text-xs font-bold text-emerald-800 dark:text-emerald-300">
          <span>💧 Riegos: {waterCount}/6</span>
          <span>🧹 Basuras retiradas: {cleanedLitter}/3</span>
        </div>
      </GlassCard>
    </div>
  );
}

// ── 4. Mini-Juego: Guardianes del Lago de Maracaibo ─────────────────────────
function GameLakeMaracaibo({
  onComplete,
  onBack,
}: {
  onComplete: (points: number) => void;
  onBack: () => void;
}) {
  const [debrisCount, setDebrisCount] = useState(0);
  const [debris, setDebris] = useState([
    { id: 1, emoji: "🧴", name: "Botella", x: 10, y: 30 },
    { id: 2, emoji: "🛍️", name: "Bolsa plástica", x: 60, y: 55 },
    { id: 3, emoji: "🥤", name: "Vaso", x: 35, y: 25 },
    { id: 4, emoji: "🥫", name: "Lata", x: 80, y: 70 },
    { id: 5, emoji: "🛞", name: "Caucho viejo", x: 25, y: 65 },
    { id: 6, emoji: "📦", name: "Empaque", x: 50, y: 40 },
  ]);

  const cleanLakeItem = (id: number) => {
    playEcoActionSound();
    triggerHapticSuccess();
    setDebris((prev) => prev.filter((d) => d.id !== id));
    setDebrisCount((c) => {
      const next = c + 1;
      if (next >= 6) {
        setTimeout(() => onComplete(4), 900);
      }
      return next;
    });
  };

  return (
    <div className="space-y-4">
      <GlassCard className="p-4 text-center bg-white/80 dark:bg-black/30">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-black text-sky-700 dark:text-sky-300">
            🌊 Rescate en el Lago de Maracaibo
          </span>
          <span className="text-xs font-black text-amber-500">
            Limpiados: {debrisCount}/6 🐬
          </span>
        </div>
        <p className="text-xs text-slate-600 dark:text-slate-300 mb-3">
          Toca el plástico flotante para salvar a las toninas y peces del Lago
        </p>

        {/* Lake View Canvas */}
        <div className="relative h-64 rounded-3xl bg-gradient-to-b from-sky-300 via-blue-400 to-indigo-600 border-4 border-sky-400 p-4 overflow-hidden shadow-inner select-none">
          {/* Bridge background landmark */}
          <div className="absolute top-2 left-0 right-0 text-center text-xs font-black text-white/50 tracking-widest uppercase">
            🌉 Puente General Rafael Urdaneta
          </div>

          {/* Swimming Lake Creatures */}
          <motion.div
            animate={{ x: [0, 60, 0], y: [0, -10, 0] }}
            transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
            className="absolute top-16 left-6 text-4xl pointer-events-none"
            title="Tonina del Lago"
          >
            🐬
          </motion.div>

          <motion.div
            animate={{ x: [80, 0, 80], y: [0, 8, 0] }}
            transition={{ repeat: Infinity, duration: 3.5, ease: "easeInOut" }}
            className="absolute bottom-8 right-10 text-3xl pointer-events-none"
            title="Pececito del Lago"
          >
            🐟
          </motion.div>

          <motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{ repeat: Infinity, duration: 2.5, ease: "easeInOut" }}
            className="absolute top-10 right-20 text-3xl pointer-events-none"
            title="Garza Blanca Zuliana"
          >
            🦤
          </motion.div>

          {/* Floating rubbish to be cleaned */}
          {debris.map((d) => (
            <motion.button
              key={d.id}
              whileHover={{ scale: 1.25 }}
              whileTap={{ scale: 0.8 }}
              onClick={() => cleanLakeItem(d.id)}
              style={{ left: `${d.x}%`, top: `${d.y}%` }}
              className="absolute text-3xl p-1 bg-white/40 dark:bg-black/40 rounded-full shadow-lg border border-white cursor-pointer animate-pulse"
              title={`Limpiar ${d.name}`}
            >
              {d.emoji}
            </motion.button>
          ))}

          {debris.length === 0 && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-blue-600/60 backdrop-blur-xs text-white">
              <span className="text-5xl animate-bounce">🎉🐬</span>
              <p className="font-black text-base mt-2">¡El Lago está limpio y feliz!</p>
              <p className="text-xs text-blue-100">¡Gracias por proteger la fauna zuliana!</p>
            </div>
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
      q: "¿Qué hacemos con el grifo de agua al cepillarnos los dientes?",
      icon: "🚰",
      options: [
        { text: "Cerrar el grifo para no botar agua", icon: "✅", correct: true },
        { text: "Dejar correr el agua todo el tiempo", icon: "❌", correct: false },
      ],
      tip: "¡Cerrar el grifo salva litros de agua pura!",
    },
    {
      q: "¿Dónde debemos botar la cáscara de manzana o cambur?",
      icon: "🍎",
      options: [
        { text: "En el bote de restos orgánicos", icon: "🟣", correct: true },
        { text: "Tirarla al piso en la calle", icon: "🚯", correct: false },
      ],
      tip: "¡Los restos de frutas sirven de abono para las flores!",
    },
    {
      q: "¿Qué debemos apagar al salir de un cuarto iluminado?",
      icon: "💡",
      options: [
        { text: "Apagar la luz y el aire si no se usan", icon: "💡", correct: true },
        { text: "Dejar todo prendido todo el día", icon: "⚡", correct: false },
      ],
      tip: "¡Ahorrar energía cuida nuestro planeta Tierra!",
    },
    {
      q: "¿Qué es mejor llevar para hacer compras?",
      icon: "🛍️",
      options: [
        { text: "Bolsa de tela mágica reutilizable", icon: "👜", correct: true },
        { text: "Pedir 10 bolsas plásticas de un solo uso", icon: "🗑️", correct: false },
      ],
      tip: "¡Las bolsas de tela se usan muchas veces!",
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
    }, 1000);
  };

  return (
    <div className="space-y-4">
      <GlassCard className="p-4 text-center bg-white/80 dark:bg-black/30">
        <span className="text-xs font-black text-purple-600 dark:text-purple-400">
          Pregunta {currentQ + 1} de {questions.length}
        </span>

        <div className="my-4 p-5 rounded-3xl bg-gradient-to-br from-purple-100 to-pink-100 dark:from-purple-950/40 dark:to-pink-950/40 border-2 border-purple-300 dark:border-purple-700">
          <div className="text-5xl mb-2">{q.icon}</div>
          <h3 className="text-base font-black text-slate-800 dark:text-slate-100 leading-snug">
            {q.q}
          </h3>
        </div>

        <div className="space-y-2.5">
          {q.options.map((opt, i) => (
            <motion.button
              key={i}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleAnswer(opt.correct)}
              className="w-full p-4 rounded-2xl bg-white dark:bg-white/10 border-2 border-purple-200 dark:border-purple-800 hover:border-purple-500 font-bold text-sm flex items-center justify-between shadow-sm cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <span className="text-2xl">{opt.icon}</span>
                <span className="text-left text-slate-800 dark:text-slate-100">
                  {opt.text}
                </span>
              </div>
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
    <div className="space-y-4">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="p-6 rounded-3xl bg-gradient-to-br from-amber-50 via-yellow-100 to-amber-200 dark:from-[#1b2612] dark:via-[#163f28] dark:to-[#0f2e1f] border-4 border-amber-400 text-center shadow-2xl relative overflow-hidden text-slate-800 dark:text-slate-100"
      >
        <div className="absolute top-2 left-2 text-2xl">🌱</div>
        <div className="absolute top-2 right-2 text-2xl">✨</div>

        <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-500 text-amber-800 dark:text-amber-300 font-black text-[10px] uppercase tracking-widest mb-2">
          🏆 BioCampus Kids · Certificado Oficial
        </div>

        <h2 className="text-2xl font-black text-amber-900 dark:text-amber-300">
          DIPLOMA DE HONOR
        </h2>
        <p className="text-xs text-amber-800 dark:text-amber-200 font-medium">
          Se otorga con orgullo y alegría a:
        </p>

        <div className="my-3 py-2 px-4 rounded-2xl bg-white/80 dark:bg-black/30 border-2 border-dashed border-amber-400 inline-block">
          <span className="text-xl font-black text-emerald-700 dark:text-emerald-400">
            {kidName}
          </span>
        </div>

        <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed max-w-xs mx-auto">
          Por su valiente labor como <strong>Pequeño Guardián del Medio Ambiente</strong>,
          clasificando residuos, cuidando a las plantitas y protegiendo el Lago de Maracaibo.
        </p>

        <div className="flex items-center justify-center gap-4 my-4">
          <div className="p-2.5 rounded-2xl bg-white/70 dark:bg-white/10 text-center shadow-xs">
            <span className="text-2xl block">⭐</span>
            <span className="text-xs font-black text-amber-600">{stars} Estrellas</span>
          </div>
          <div className="p-2.5 rounded-2xl bg-white/70 dark:bg-white/10 text-center shadow-xs">
            <span className="text-2xl block">🏅</span>
            <span className="text-xs font-black text-emerald-600">Medalla Oro</span>
          </div>
        </div>

        <div className="pt-2 border-t border-amber-400/40 text-[10px] text-slate-600 dark:text-slate-400">
          <span>Emitido con amor en Maracaibo, Zulia · {dateStr}</span>
        </div>

        <button
          onClick={() => {
            triggerHapticSuccess();
            confetti({ particleCount: 120, spread: 70 });
            toast.success("¡Felicidades por cuidar el planeta! 🌿✨");
          }}
          className="mt-4 w-full py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-extrabold text-xs shadow-lg active:scale-95 transition-all cursor-pointer"
        >
          ¡Celebrar con Confeti! 🎉
        </button>
      </motion.div>

      <button
        onClick={onBack}
        className="w-full py-2.5 rounded-2xl bg-white dark:bg-white/10 text-slate-600 dark:text-slate-300 font-bold text-xs"
      >
        ← Volver a Juegos
      </button>
    </div>
  );
}
