import { cn } from "../components/ui/utils";

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

export function GlassCard({ children, className, onClick }: GlassCardProps) {
  return (
    <div
      onClick={onClick}
      className={cn(
        "backdrop-blur-xl bg-white/70 dark:bg-white/10",
        "border border-white/20 dark:border-white/10",
        "rounded-2xl shadow-lg hover:shadow-xl",
        "transition-all duration-300",
        onClick && "cursor-pointer hover:scale-[1.02]",
        className
      )}
    >
      {children}
    </div>
  );
}
