import React from "react";
import { cn } from "../components/ui/utils";

export interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

export const GlassCard = React.forwardRef<HTMLDivElement, GlassCardProps>(
  ({ children, className, onClick, ...props }, ref) => {
    return (
      <div
        ref={ref}
        onClick={onClick}
        {...props}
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
);

GlassCard.displayName = "GlassCard";
