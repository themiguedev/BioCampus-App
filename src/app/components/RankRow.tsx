interface RankRowProps {
  rank: number;
  name: string;
  level: number;
  xp: number;
  avatar: string;
  isCurrentUser?: boolean;
}

export function RankRow({ rank, name, level, xp, avatar, isCurrentUser }: RankRowProps) {
  return (
    <div
      className={`flex items-center gap-3 px-4 py-3 rounded-2xl transition-all ${
        isCurrentUser
          ? "bg-gradient-to-r from-[#52b788]/20 to-[#2d7a4f]/10 border border-[#52b788]/30"
          : "bg-white/30 dark:bg-white/5 hover:bg-white/50 dark:hover:bg-white/10"
      }`}
    >
      {/* Rank number */}
      <div className="w-7 text-center font-bold text-sm text-[#5a7a68] dark:text-[#8fcc9e]">
        {rank}
      </div>

      {/* Avatar mini */}
      <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#8fcc9e] to-[#52b788] flex items-center justify-center text-lg shadow-sm flex-shrink-0">
        {avatar}
      </div>

      {/* Name + level */}
      <div className="flex-1 min-w-0">
        <p
          className={`font-semibold text-sm truncate ${
            isCurrentUser
              ? "text-[#2d7a4f] dark:text-[#52b788]"
              : "text-[#0f2e1f] dark:text-[#d8f3dc]"
          }`}
        >
          {name} {isCurrentUser && <span className="text-xs font-normal">(tú)</span>}
        </p>
        <p className="text-xs text-[#5a7a68] dark:text-[#8fcc9e]">Nv. {level}</p>
      </div>

      {/* XP */}
      <div className="text-right flex-shrink-0">
        <p className="font-bold text-sm text-[#2d7a4f] dark:text-[#52b788]">
          {xp.toLocaleString()}
        </p>
        <p className="text-[10px] text-[#5a7a68] dark:text-[#8fcc9e]">XP</p>
      </div>
    </div>
  );
}
