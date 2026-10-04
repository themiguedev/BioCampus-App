import { useState } from "react";
import { motion } from "motion/react";
import { ChevronRight, Leaf } from "lucide-react";

interface Props {
  onDone: () => void;
}

const SLIDES = [
  {
    emoji: "🌿",
    gradient: "from-[#2d7a4f] to-[#52b788]",
    title: "¡Bienvenido a BioCampus!",
    body: "Gana puntos de experiencia (XP) haciendo acciones ecológicas en el campus de URBE. ¡El planeta y tu perfil te lo agradecerán!",
    cta: "Siguiente",
  },
  {
    emoji: "♻️",
    gradient: "from-[#1f5a38] to-[#2d7a4f]",
    title: "Actúa por el Campus",
    body: "Recicla materiales, riega plantas, limpia zonas verdes y haz check-in en diferentes áreas. Cada acción suma XP y te acerca al siguiente nivel.",
    cta: "Siguiente",
  },
  {
    emoji: "🏆",
    gradient: "from-[#ffd700] to-[#cd7f32]",
    title: "Compite y Personaliza",
    body: "Escala en el ranking de URBE, desbloquea avatares, mascotas y títulos exclusivos. ¡Demuestra que eres el más eco del campus!",
    cta: "¡Empezar!",
  },
];

export function Onboarding({ onDone }: Props) {
  const [current, setCurrent] = useState(0);
  const [dir, setDir] = useState(1);

  const slide = SLIDES[current];

  const next = () => {
    if (current < SLIDES.length - 1) {
      setDir(1);
      setCurrent((c) => c + 1);
    } else {
      localStorage.setItem("biocampus-onboarding-done", "1");
      onDone();
    }
  };

  const skip = () => {
    localStorage.setItem("biocampus-onboarding-done", "1");
    onDone();
  };

  return (
    <div className="fixed inset-0 z-[90] bg-gradient-to-br from-[#f0fdf4] via-[#d8f3dc] to-[#b7e4c7] dark:from-[#081a11] dark:via-[#0f2e1f] dark:to-[#163f28] flex flex-col">
      {/* Skip */}
      <div className="flex justify-end p-6">
        {current < SLIDES.length - 1 && (
          <button
            onClick={skip}
            className="text-sm font-semibold text-[#5a7a68] dark:text-[#8fcc9e] hover:text-[#2d7a4f] dark:hover:text-[#52b788] transition-colors"
          >
            Omitir
          </button>
        )}
      </div>

      {/* Slide area */}
      <div className="flex-1 flex flex-col items-center justify-center px-8 overflow-hidden">
        <motion.div
          key={current}
          initial={{ opacity: 0, x: dir * 60 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -dir * 60 }}
          transition={{ type: "spring", stiffness: 280, damping: 26 }}
          className="flex flex-col items-center text-center w-full max-w-sm"
        >
          {/* Icon circle */}
          <motion.div
            initial={{ scale: 0.5, rotate: -15 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 240, damping: 18, delay: 0.1 }}
            className={`w-32 h-32 rounded-3xl bg-gradient-to-br ${slide.gradient} flex items-center justify-center text-6xl shadow-2xl mb-8`}
          >
            {slide.emoji}
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.18 }}
            className="text-3xl font-bold text-[#0f2e1f] dark:text-[#d8f3dc] mb-4 leading-tight"
          >
            {slide.title}
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.26 }}
            className="text-base text-[#5a7a68] dark:text-[#8fcc9e] leading-relaxed"
          >
            {slide.body}
          </motion.p>
        </motion.div>
      </div>

      {/* Bottom controls */}
      <div className="px-8 pb-12 flex flex-col items-center gap-6">
        {/* Dot indicators */}
        <div className="flex gap-2">
          {SLIDES.map((_, i) => (
            <motion.div
              key={i}
              animate={{
                width: i === current ? 24 : 8,
                backgroundColor: i === current ? "#2d7a4f" : "#8fcc9e",
              }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              className="h-2 rounded-full"
            />
          ))}
        </div>

        {/* CTA button */}
        <motion.button
          whileTap={{ scale: 0.96 }}
          onClick={next}
          className={`w-full max-w-sm h-14 rounded-2xl bg-gradient-to-r ${slide.gradient} text-white font-bold text-lg shadow-xl flex items-center justify-center gap-2 transition-all`}
        >
          {slide.cta}
          {current < SLIDES.length - 1 && <ChevronRight className="h-5 w-5" />}
        </motion.button>
      </div>
    </div>
  );
}
