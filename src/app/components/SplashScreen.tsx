import { useEffect } from "react";
import { motion } from "motion/react";

interface Props {
  onDone: () => void;
}

export function SplashScreen({ onDone }: Props) {
  useEffect(() => {
    const t = setTimeout(onDone, 1800);
    return () => clearTimeout(t);
  }, [onDone]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-gradient-to-br from-[#081a11] via-[#0f2e1f] to-[#163f28]"
    >
      {/* Ambient glow */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <motion.div
          animate={{ scale: [1, 1.4, 1], opacity: [0.15, 0.3, 0.15] }}
          transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
          className="w-72 h-72 rounded-full bg-[#52b788] blur-3xl"
        />
      </div>

      {/* Icon */}
      <motion.div
        initial={{ scale: 0.4, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 180, damping: 16, delay: 0.1 }}
        className="relative mb-8"
      >
        <svg viewBox="0 0 200 200" width="140" height="140" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="s-bg" x1="0.1" y1="0.95" x2="0.9" y2="0.05">
              <stop offset="0%" stopColor="#081a11" />
              <stop offset="60%" stopColor="#163f28" />
              <stop offset="100%" stopColor="#2d7a4f" />
            </linearGradient>
            <linearGradient id="s-lL" x1="1" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor="#40a070" />
              <stop offset="100%" stopColor="#c8eedd" />
            </linearGradient>
            <linearGradient id="s-lR" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0%" stopColor="#48b07a" />
              <stop offset="100%" stopColor="#ddf5e8" />
            </linearGradient>
            <linearGradient id="s-stem" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor="#7fc9a0" />
              <stop offset="100%" stopColor="rgba(255,255,255,0.88)" />
            </linearGradient>
          </defs>
          <rect width="200" height="200" rx="43" fill="url(#s-bg)" />
          {/* Hex */}
          <path d="M100 48 L143 73 L143 123 L100 148 L57 123 L57 73 Z"
            fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.22)" strokeWidth="1.2" />
          {/* Left leaf */}
          <path d="M99 106 C88 102, 63 90, 65 75 C67 65, 91 84, 99 106Z" fill="url(#s-lL)" opacity="0.93" />
          {/* Right leaf */}
          <path d="M101 88 C112 83, 137 72, 131 58 C127 49, 105 70, 101 88Z" fill="url(#s-lR)" opacity="0.96" />
          {/* Stem */}
          <path d="M100 131 C100 122, 99.5 114, 100 105 C100.5 95, 100 87, 100 57"
            stroke="url(#s-stem)" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          {/* Star */}
          <path d="M136 54 L137.5 58.5 L142 58.5 L138.5 61 L139.7 65.5 L136 63 L132.3 65.5 L133.5 61 L130 58.5 L134.5 58.5 Z"
            fill="rgba(255,215,80,0.85)" />
        </svg>
      </motion.div>

      {/* Name */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.55, duration: 0.5 }}
        className="text-center"
      >
        <h1 className="text-4xl font-bold text-white tracking-tight">BioCampus</h1>
        <p className="text-[#8fcc9e] text-sm mt-2 tracking-wide">Universidad URBE · Maracaibo</p>
      </motion.div>

      {/* Loading dots */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.9 }}
        className="flex gap-2 mt-10"
      >
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            animate={{ scale: [1, 1.5, 1], opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.18 }}
            className="w-2 h-2 rounded-full bg-[#52b788]"
          />
        ))}
      </motion.div>
    </motion.div>
  );
}
