import { ReactNode } from "react";

interface ActionBtnProps {
  onClick?: () => void;
  children: ReactNode;
  variant?: "primary" | "outline" | "gold";
  disabled?: boolean;
  className?: string;
  fullWidth?: boolean;
}

export function ActionBtn({
  onClick,
  children,
  variant = "primary",
  disabled = false,
  className = "",
  fullWidth = false,
}: ActionBtnProps) {
  const base =
    "flex items-center justify-center gap-2 px-5 py-3 rounded-2xl font-semibold text-sm transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed select-none";

  const variants = {
    primary:
      "bg-gradient-to-r from-[#2d7a4f] to-[#52b788] text-white shadow-lg shadow-[#2d7a4f]/30 hover:shadow-[#2d7a4f]/50",
    outline:
      "border-2 border-[#52b788] text-[#2d7a4f] dark:text-[#52b788] bg-white/40 dark:bg-white/5 backdrop-blur-sm hover:bg-[#52b788]/10",
    gold: "bg-gradient-to-r from-[#ffd700] to-[#f4a800] text-[#0f2e1f] shadow-lg shadow-[#ffd700]/30 hover:shadow-[#ffd700]/50",
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`${base} ${variants[variant]} ${fullWidth ? "w-full" : ""} ${className}`}
    >
      {children}
    </button>
  );
}
