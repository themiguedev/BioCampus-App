interface RankRowProps {
  rank: number;
  name: string;
  level: number;
  xp: number;
  avatar: string;
  title?: string;
  pet?: string;
  petName?: string;
  isCurrentUser?: boolean;
}

export function RankRow({ rank, name, level, xp, avatar, title, pet, petName, isCurrentUser }: RankRowProps) {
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

      {/* Avatar mini with pet companion badge */}
      <div className="relative flex-shrink-0">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#8fcc9e] to-[#52b788] flex items-center justify-center text-lg shadow-sm overflow-hidden">
          {avatar?.startsWith("data:image") || avatar?.startsWith("http") ? (
            <img src={avatar} alt="avatar" className="w-full h-full object-cover" />
          ) : (
            avatar
          )}
        </div>
        {pet && (
          <span
            className="absolute -bottom-1.5 -right-1.5 text-xs bg-white dark:bg-[#163f28] rounded-full p-0.5 border border-[#52b788]/50 shadow-md flex items-center justify-center"
            title={`Mascota: ${petName || "Compañero"}`}
          >
            {pet}
          </span>
        )}
      </div>


      {/* Name + level + title */}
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
        <div className="flex items-center gap-1.5 text-xs text-[#5a7a68] dark:text-[#8fcc9e]">
          <span>Nv. {level}</span>
          {title && <span className="font-semibold text-[#b8860b] dark:text-[#ffd700]">· {title}</span>}
        </div>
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
