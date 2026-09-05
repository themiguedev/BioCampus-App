import { motion } from "motion/react";

interface Props {
  emoji: string;
  title: string;
  body: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ emoji, title, body, actionLabel, onAction }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className="flex flex-col items-center justify-center text-center py-12 px-6"
    >
      <motion.div
        animate={{ y: [0, -10, 0] }}
        transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
        className="text-6xl mb-5 select-none"
      >
        {emoji}
      </motion.div>

      <h3 className="text-lg font-bold text-[#0f2e1f] dark:text-[#d8f3dc] mb-2">{title}</h3>
      <p className="text-sm text-[#5a7a68] dark:text-[#8fcc9e] leading-relaxed max-w-xs">{body}</p>

      {actionLabel && onAction && (
        <motion.button
          whileTap={{ scale: 0.96 }}
          onClick={onAction}
          className="mt-5 px-6 py-2.5 rounded-2xl bg-gradient-to-r from-[#2d7a4f] to-[#52b788] text-white font-semibold text-sm shadow-lg"
        >
          {actionLabel}
        </motion.button>
      )}
    </motion.div>
  );
}
