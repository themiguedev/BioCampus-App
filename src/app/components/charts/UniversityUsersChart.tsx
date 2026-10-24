import React, { useState, useRef } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  CartesianGrid,
} from "recharts";
import { GraduationCap, Users, Trophy, Sparkles, Recycle, ChevronDown, Check } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { UniversityUserStat } from "../../../lib/universityStats";
import { MARACAIBO_UNIVERSITIES, UniversityCode, getUniversity } from "../../../lib/universities";
import { triggerHapticSelection } from "../../../lib/haptics";
import { PdfExportButton } from "../PdfExportButton";

interface UniversityUsersChartProps {
  usersByUniversity: Record<UniversityCode, UniversityUserStat[]>;
  accountUniversityCode: UniversityCode;
  selectedUniversityCode?: UniversityCode;
  onUniversityChange?: (code: UniversityCode) => void;
  onSelectUser?: (user: UniversityUserStat) => void;
}

type MetricType = "xp" | "kg";

export function UniversityUsersChart({
  usersByUniversity,
  accountUniversityCode,
  selectedUniversityCode,
  onUniversityChange,
  onSelectUser,
}: UniversityUsersChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  // Inicialmente usar la universidad de la cuenta ("según la cuenta")
  const [activeCode, setActiveCode] = useState<UniversityCode>(
    selectedUniversityCode || accountUniversityCode || "URBE"
  );
  const [metric, setMetric] = useState<MetricType>("xp");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  // Sincronizar si cambian las props
  const effectiveCode = selectedUniversityCode || activeCode;
  const universityInfo = getUniversity(effectiveCode);
  const isAccountUniversity = effectiveCode === accountUniversityCode;

  // Lista de usuarios de la universidad seleccionada
  const rawUsers = usersByUniversity[effectiveCode] || [];

  // Ordenar y preparar datos para la gráfica
  const sortedUsers = [...rawUsers].sort((a, b) => {
    if (metric === "xp") return b.xp - a.xp;
    return b.kg - a.kg;
  });

  const chartData = sortedUsers.map((u, idx) => ({
    ...u,
    value: metric === "xp" ? u.xp : u.kg,
    uniRank: idx + 1,
  }));

  const maxVal = Math.max(...chartData.map((d) => d.value), 1);
  const myStat = chartData.find((u) => u.isCurrentUser);
  const totalUniXp = rawUsers.reduce((sum, u) => sum + u.xp, 0);
  const totalUniKg = Math.round(rawUsers.reduce((sum, u) => sum + u.kg, 0) * 10) / 10;
  const avgXp = rawUsers.length > 0 ? Math.round(totalUniXp / rawUsers.length) : 0;

  const unit = metric === "xp" ? "XP" : "kg";

  const handleSelectUni = (code: UniversityCode) => {
    triggerHapticSelection();
    setActiveCode(code);
    setIsDropdownOpen(false);
    onUniversityChange?.(code);
  };

  return (
    <div ref={containerRef} className="p-4 sm:p-5 rounded-2xl bg-white/70 dark:bg-white/5 border border-[#52b788]/25 shadow-sm space-y-4">
      {/* Encabezado con selector de universidad (según la cuenta) y métrica */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#2d7a4f] to-[#52b788] flex items-center justify-center text-white shadow-md shrink-0">
            <GraduationCap className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-1.5 flex-wrap">
              <h4 className="font-bold text-sm sm:text-base text-[#0f2e1f] dark:text-[#d8f3dc]">
                Gráfico General de Usuarios por Universidad
              </h4>
              {isAccountUniversity && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#52b788]/20 text-[#2d7a4f] dark:text-[#52b788] border border-[#52b788]/40">
                  Según tu cuenta 🎓
                </span>
              )}
            </div>
            <p className="text-xs text-[#5a7a68] dark:text-[#8fcc9e]">
              Todos los estudiantes registrados en <strong className="text-[#0f2e1f] dark:text-[#d8f3dc]">{universityInfo.name}</strong>
            </p>
          </div>
        </div>

        {/* Controles de métrica y Exportación PDF */}
        <div className="flex items-center gap-2 self-start sm:self-auto flex-wrap">
          <div className="flex bg-black/5 dark:bg-white/10 p-1 rounded-xl gap-1 text-xs font-semibold">
            <button
              onClick={() => {
                triggerHapticSelection();
                setMetric("xp");
              }}
              className={`px-2.5 py-1 rounded-lg transition-all whitespace-nowrap flex items-center gap-1 ${
                metric === "xp"
                  ? "bg-gradient-to-r from-[#2d7a4f] to-[#52b788] text-white shadow-sm"
                  : "text-[#5a7a68] dark:text-[#8fcc9e] hover:bg-black/5 dark:hover:bg-white/5"
              }`}
            >
              <Sparkles className="w-3 h-3" />
              <span>XP</span>
            </button>
            <button
              onClick={() => {
                triggerHapticSelection();
                setMetric("kg");
              }}
              className={`px-2.5 py-1 rounded-lg transition-all whitespace-nowrap flex items-center gap-1 ${
                metric === "kg"
                  ? "bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-sm"
                  : "text-[#5a7a68] dark:text-[#8fcc9e] hover:bg-black/5 dark:hover:bg-white/5"
              }`}
            >
              <Recycle className="w-3 h-3" />
              <span>Kg</span>
            </button>
          </div>

          <PdfExportButton
            targetRef={containerRef}
            title={`Reporte de Estudiantes - ${universityInfo.name}`}
            subtitle={`Clasificación y Rendimiento Ecológico (${metric === "xp" ? "Puntos XP" : "Kg Reciclados"})`}
            fileName={`Reporte_Estudiantes_${effectiveCode}`}
            metadata={[
              { label: "Universidad", value: universityInfo.shortName },
              { label: "Estudiantes", value: `${rawUsers.length} alumnos` },
              { label: "Total Acumulado", value: metric === "xp" ? `${totalUniXp.toLocaleString()} XP` : `${totalUniKg} kg` },
            ]}
            variant="button"
            size="sm"
            label="PDF"
          />
        </div>
      </div>

      {/* Selector Desplegable de Universidad */}
      <div className="relative">
        <button
          onClick={() => setIsDropdownOpen(!isDropdownOpen)}
          className="w-full flex items-center justify-between p-2.5 rounded-xl bg-[#52b788]/10 dark:bg-white/5 border border-[#52b788]/30 text-xs font-bold text-[#0f2e1f] dark:text-[#d8f3dc] hover:bg-[#52b788]/15 transition-all"
        >
          <div className="flex items-center gap-2 truncate">
            <span className="text-base">{universityInfo.emoji}</span>
            <span className="truncate">{universityInfo.shortName} · {universityInfo.campusName}</span>
            {isAccountUniversity && (
              <span className="text-[9px] px-1.5 py-0.5 rounded-md bg-[#2d7a4f] text-white shrink-0">
                Tu Cuenta
              </span>
            )}
          </div>
          <ChevronDown className={`w-4 h-4 text-[#5a7a68] transition-transform ${isDropdownOpen ? "rotate-180" : ""}`} />
        </button>

        <AnimatePresence>
          {isDropdownOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="absolute top-full left-0 right-0 mt-1.5 p-1.5 bg-white dark:bg-[#0f2e1f] border border-[#52b788]/40 rounded-xl shadow-2xl z-50 max-h-56 overflow-y-auto space-y-1 text-xs"
            >
              {MARACAIBO_UNIVERSITIES.map((u) => {
                const isSelected = u.code === effectiveCode;
                const isUserUni = u.code === accountUniversityCode;

                return (
                  <button
                    key={u.code}
                    onClick={() => handleSelectUni(u.code)}
                    className={`w-full flex items-center justify-between p-2 rounded-lg text-left transition-all ${
                      isSelected
                        ? "bg-[#52b788]/20 font-bold text-[#2d7a4f] dark:text-[#52b788]"
                        : "hover:bg-black/5 dark:hover:bg-white/5 text-[#0f2e1f] dark:text-[#d8f3dc]"
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <span>{u.emoji}</span>
                      <span className="truncate">{u.shortName} - {u.campusName}</span>
                      {isUserUni && (
                        <span className="text-[9px] px-1 py-0.2 rounded bg-blue-600 text-white shrink-0">
                          Tu Cuenta
                        </span>
                      )}
                    </div>
                    {isSelected && <Check className="w-3.5 h-3.5 text-[#2d7a4f] dark:text-[#52b788] shrink-0" />}
                  </button>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Resumen de la Universidad Seleccionada */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
        <div className="p-2.5 rounded-xl bg-white/60 dark:bg-white/5 border border-black/5 dark:border-white/10">
          <span className="text-[10px] text-[#5a7a68] dark:text-[#8fcc9e] flex items-center gap-1">
            <Users className="w-3 h-3 text-[#52b788]" /> Estudiantes
          </span>
          <span className="font-extrabold text-sm text-[#0f2e1f] dark:text-[#d8f3dc] block mt-0.5">
            {chartData.length} registrados
          </span>
          <span className="text-[10px] text-[#5a7a68] dark:text-[#8fcc9e]">en {universityInfo.shortName}</span>
        </div>

        <div className="p-2.5 rounded-xl bg-white/60 dark:bg-white/5 border border-black/5 dark:border-white/10">
          <span className="text-[10px] text-[#5a7a68] dark:text-[#8fcc9e] flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-amber-500" /> Puntos Totales
          </span>
          <span className="font-extrabold text-sm text-[#0f2e1f] dark:text-[#d8f3dc] block mt-0.5">
            {totalUniXp.toLocaleString()} XP
          </span>
          <span className="text-[10px] text-[#5a7a68] dark:text-[#8fcc9e]">Promedio: {avgXp} XP</span>
        </div>

        <div className="p-2.5 rounded-xl bg-white/60 dark:bg-white/5 border border-black/5 dark:border-white/10">
          <span className="text-[10px] text-[#5a7a68] dark:text-[#8fcc9e] flex items-center gap-1">
            <Recycle className="w-3 h-3 text-[#2d7a4f]" /> Reciclaje Total
          </span>
          <span className="font-extrabold text-sm text-[#0f2e1f] dark:text-[#d8f3dc] block mt-0.5">
            {totalUniKg} kg
          </span>
          <span className="text-[10px] text-[#5a7a68] dark:text-[#8fcc9e]">Campus verde</span>
        </div>

        <div className="p-2.5 rounded-xl bg-[#52b788]/15 dark:bg-[#52b788]/20 border border-[#52b788]/30">
          <span className="text-[10px] font-bold text-[#2d7a4f] dark:text-[#52b788] flex items-center gap-1">
            <Trophy className="w-3 h-3" /> Tu Posición
          </span>
          <span className="font-extrabold text-sm text-[#0f2e1f] dark:text-[#d8f3dc] block mt-0.5">
            {myStat ? `#${myStat.uniRank} de ${chartData.length}` : "No inscrito"}
          </span>
          <span className="text-[10px] text-[#5a7a68] dark:text-[#8fcc9e]">
            {myStat ? `${myStat.value.toLocaleString()} ${unit}` : "Cambia a tu universidad"}
          </span>
        </div>
      </div>

      {/* Gráfica de Barras con Todos los Usuarios de la Universidad */}
      <div className="w-full h-56 sm:h-64 my-1">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} barSize={24} margin={{ top: 15, right: 10, left: -15, bottom: 25 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(82,183,136,0.15)" />
            <XAxis
              dataKey="displayName"
              tick={(props) => {
                const { x, y, payload } = props;
                const item = chartData.find((d) => d.displayName === payload.value);
                const isMe = item?.isCurrentUser;
                return (
                  <g transform={`translate(${x},${y})`}>
                    <text
                      x={0}
                      y={0}
                      dy={14}
                      textAnchor="middle"
                      fill={isMe ? "#2d7a4f" : "#5a7a68"}
                      fontWeight={isMe ? "bold" : "normal"}
                      fontSize={11}
                    >
                      {payload.value}
                    </text>
                    {isMe && (
                      <text x={0} y={0} dy={26} textAnchor="middle" fill="#2d7a4f" fontSize={9} fontWeight="bold">
                        (Tú)
                      </text>
                    )}
                  </g>
                );
              }}
              axisLine={{ stroke: "rgba(82,183,136,0.2)" }}
              tickLine={false}
              interval={0}
            />
            <YAxis
              tick={{ fontSize: 10, fill: "#5a7a68" }}
              axisLine={false}
              tickLine={false}
              unit={metric === "xp" ? " XP" : " kg"}
            />
            <Tooltip
              cursor={{ fill: "rgba(82,183,136,0.08)", radius: 6 }}
              content={({ active, payload }) => {
                if (!active || !payload || !payload.length) return null;
                const d = payload[0].payload as typeof chartData[0];

                return (
                  <div className="bg-white/95 dark:bg-[#0f2e1f]/95 border border-[#52b788]/40 rounded-xl p-3 shadow-xl backdrop-blur-md text-xs z-50 min-w-[190px]">
                    <div className="flex items-center justify-between gap-2 border-b border-black/5 dark:border-white/10 pb-1.5 mb-1.5">
                      <div className="flex items-center gap-1.5 font-bold text-[#0f2e1f] dark:text-[#d8f3dc]">
                        <span className="text-base">{d.avatar}</span>
                        <span>{d.name}</span>
                      </div>
                      <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-[#2d7a4f] dark:text-[#52b788]">
                        #{d.uniRank}
                      </span>
                    </div>

                    {d.isCurrentUser && (
                      <div className="text-[10px] font-bold text-amber-700 dark:text-amber-300 bg-amber-500/15 px-2 py-0.5 rounded-md mb-2 flex items-center gap-1">
                        <span>⭐</span> ¡Este eres tú en {universityInfo.shortName}!
                      </div>
                    )}

                    <div className="space-y-1 text-[11px]">
                      <div className="flex justify-between text-[#5a7a68] dark:text-[#8fcc9e]">
                        <span>Puntos XP:</span>
                        <strong className="text-amber-600 dark:text-amber-400">{d.xp.toLocaleString()} XP</strong>
                      </div>
                      <div className="flex justify-between text-[#5a7a68] dark:text-[#8fcc9e]">
                        <span>Kg Reciclados:</span>
                        <strong className="text-[#2d7a4f] dark:text-[#52b788]">{d.kg} kg</strong>
                      </div>
                      <div className="text-[10px] text-[#5a7a68] dark:text-[#8fcc9e] pt-1 border-t border-black/5 dark:border-white/5">
                        {universityInfo.name}
                      </div>
                    </div>
                  </div>
                );
              }}
            />
            <Bar dataKey="value" radius={[6, 6, 0, 0]}>
              {chartData.map((entry, index) => {
                const isMe = entry.isCurrentUser;
                return (
                  <Cell
                    key={`user-cell-${index}`}
                    fill={
                      isMe
                        ? "#d97706"
                        : entry.uniRank === 1
                        ? "#2d7a4f"
                        : entry.uniRank <= 3
                        ? "#52b788"
                        : "#8fcc9e"
                    }
                    stroke={isMe ? "#ffd700" : undefined}
                    strokeWidth={isMe ? 2 : 0}
                    className="cursor-pointer transition-all hover:opacity-85"
                    onClick={() => onSelectUser?.(entry)}
                  />
                );
              })}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Lista / Ranking de usuarios dentro de la universidad */}
      <div className="pt-2 border-t border-black/5 dark:border-white/10">
        <p className="text-[11px] font-semibold text-[#5a7a68] dark:text-[#8fcc9e] mb-2 flex items-center justify-between">
          <span>👥 Clasificación de Estudiantes en {universityInfo.shortName}</span>
          <span className="text-[10px]">Toca cualquier estudiante</span>
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-48 overflow-y-auto">
          {chartData.map((u) => {
            const isMe = u.isCurrentUser;

            return (
              <div
                key={u.id}
                onClick={() => onSelectUser?.(u)}
                className={`flex items-center justify-between p-2 rounded-xl border text-xs cursor-pointer transition-all ${
                  isMe
                    ? "bg-amber-500/10 border-amber-500/40 ring-1 ring-amber-500/30"
                    : "bg-white/40 dark:bg-white/5 border-black/5 dark:border-white/5 hover:bg-black/5"
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-extrabold text-[11px] text-[#5a7a68] dark:text-[#8fcc9e] w-5 text-center">
                    #{u.uniRank}
                  </span>
                  <div className="w-7 h-7 rounded-lg bg-emerald-500/15 flex items-center justify-center text-sm shrink-0">
                    {u.avatar}
                  </div>
                  <div className="min-w-0">
                    <p className={`font-bold truncate ${isMe ? "text-amber-700 dark:text-amber-300" : "text-[#0f2e1f] dark:text-[#d8f3dc]"}`}>
                      {u.name}
                    </p>
                    <p className="text-[10px] text-[#5a7a68] dark:text-[#8fcc9e]">
                      {u.kg} kg reciclados
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="font-extrabold text-[#2d7a4f] dark:text-[#52b788]">
                    {u.xp.toLocaleString()} XP
                  </span>
                  {isMe && (
                    <span className="block text-[9px] font-bold text-amber-600 dark:text-amber-400">
                      Tú
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
