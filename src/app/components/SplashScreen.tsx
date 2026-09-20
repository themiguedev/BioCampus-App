import { useEffect } from "react";
import { motion } from "motion/react";
import { BioCampusLogo } from "./BioCampusLogo";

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
        <BioCampusLogo size={140} variant="glow" idPrefix="splash-logo" />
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
