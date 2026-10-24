import { supabase } from "./supabase";
import {
  MARACAIBO_UNIVERSITIES,
  UniversityCode,
  UniversityInfo,
  getUserUniversity,
  getUniversity,
} from "./universities";

export interface UniversityUserStat {
  id: string;
  name: string;
  displayName: string;
  avatar: string;
  xp: number;
  kg: number;
  rank: number;
  isCurrentUser: boolean;
  universityCode: UniversityCode;
  email?: string;
}

export interface UniversityAggregateStat {
  code: UniversityCode;
  name: string;
  shortName: string;
  campusName: string;
  emoji: string;
  color: string;
  badgeBg: string;
  totalXp: number;
  totalKg: number;
  studentCount: number;
  rank: number;
  isUserUniversity: boolean;
  topStudentName?: string;
}

// ── Semillas de estudiantes representativos por universidad ──────────────────
// Garantizan que cada campus de Maracaibo tenga representación viva y dinámica
const SEED_COMMUNITY_USERS: Record<UniversityCode, Omit<UniversityUserStat, "rank" | "isCurrentUser">[]> = {
  URBE: [
    { id: "seed-urbe-1", name: "Valeria Morales", displayName: "Valeria M.", avatar: "🦊", xp: 1450, kg: 22.4, universityCode: "URBE" },
    { id: "seed-urbe-2", name: "Carlos Ramírez", displayName: "Carlos R.", avatar: "🌱", xp: 920, kg: 14.1, universityCode: "URBE" },
    { id: "seed-urbe-3", name: "Sofía Rivas", displayName: "Sofía R.", avatar: "🦋", xp: 640, kg: 9.8, universityCode: "URBE" },
    { id: "seed-urbe-4", name: "Andrés Villalobos", displayName: "Andrés V.", avatar: "🦉", xp: 430, kg: 7.2, universityCode: "URBE" },
    { id: "seed-urbe-5", name: "Gabriela Colmenarez", displayName: "Gabriela C.", avatar: "🐢", xp: 310, kg: 5.5, universityCode: "URBE" },
  ],
  LUZ: [
    { id: "seed-luz-1", name: "Prof. Arnaldo Silva", displayName: "Prof. Arnaldo", avatar: "🦁", xp: 1850, kg: 28.5, universityCode: "LUZ" },
    { id: "seed-luz-2", name: "María González", displayName: "María G.", avatar: "🦅", xp: 1340, kg: 19.8, universityCode: "LUZ" },
    { id: "seed-luz-3", name: "Gabriel Ochoa", displayName: "Gabriel O.", avatar: "🐺", xp: 1050, kg: 15.2, universityCode: "LUZ" },
    { id: "seed-luz-4", name: "Patricia Romero", displayName: "Patricia R.", avatar: "🌱", xp: 780, kg: 11.4, universityCode: "LUZ" },
    { id: "seed-luz-5", name: "Daniel Méndez", displayName: "Daniel M.", avatar: "🦊", xp: 520, kg: 8.0, universityCode: "LUZ" },
  ],
  URU: [
    { id: "seed-uru-1", name: "Camila Ferrer", displayName: "Camila F.", avatar: "💧", xp: 1620, kg: 24.6, universityCode: "URU" },
    { id: "seed-uru-2", name: "Sebastián Urdaneta", displayName: "Sebastián U.", avatar: "🦎", xp: 1180, kg: 18.2, universityCode: "URU" },
    { id: "seed-uru-3", name: "Natalia Colina", displayName: "Natalia C.", avatar: "🦉", xp: 940, kg: 13.9, universityCode: "URU" },
    { id: "seed-uru-4", name: "Eduardo Bracho", displayName: "Eduardo B.", avatar: "🐢", xp: 680, kg: 10.3, universityCode: "URU" },
    { id: "seed-uru-5", name: "Mariana Paz", displayName: "Mariana P.", avatar: "🌱", xp: 460, kg: 6.8, universityCode: "URU" },
  ],
  UNICA: [
    { id: "seed-unica-1", name: "Lucía Parra", displayName: "Lucía P.", avatar: "🕊️", xp: 1290, kg: 20.1, universityCode: "UNICA" },
    { id: "seed-unica-2", name: "Roberto Alaña", displayName: "Roberto A.", avatar: "🐻", xp: 980, kg: 14.5, universityCode: "UNICA" },
    { id: "seed-unica-3", name: "Daniela Chacín", displayName: "Daniela C.", avatar: "🦋", xp: 710, kg: 10.8, universityCode: "UNICA" },
    { id: "seed-unica-4", name: "Javier Marín", displayName: "Javier M.", avatar: "🌱", xp: 510, kg: 7.6, universityCode: "UNICA" },
    { id: "seed-unica-5", name: "Elena Rosales", displayName: "Elena R.", avatar: "🦊", xp: 390, kg: 5.2, universityCode: "UNICA" },
  ],
  UJGH: [
    { id: "seed-ujgh-1", name: "Dr. Fernando Prieto", displayName: "Dr. Fernando", avatar: "🩺", xp: 1150, kg: 17.8, universityCode: "UJGH" },
    { id: "seed-ujgh-2", name: "Victoria Nava", displayName: "Victoria N.", avatar: "🌱", xp: 890, kg: 13.2, universityCode: "UJGH" },
    { id: "seed-ujgh-3", name: "Alejandro Boscán", displayName: "Alejandro B.", avatar: "🦅", xp: 650, kg: 9.7, universityCode: "UJGH" },
    { id: "seed-ujgh-4", name: "Paola Finol", displayName: "Paola F.", avatar: "🦉", xp: 440, kg: 6.4, universityCode: "UJGH" },
    { id: "seed-ujgh-5", name: "Manuel Rivas", displayName: "Manuel R.", avatar: "🐢", xp: 320, kg: 4.8, universityCode: "UJGH" },
  ],
  IUPSM: [
    { id: "seed-iupsm-1", name: "Ing. Marcos Rincón", displayName: "Ing. Marcos", avatar: "⚙️", xp: 980, kg: 15.0, universityCode: "IUPSM" },
    { id: "seed-iupsm-2", name: "Ana Carolina Soto", displayName: "Ana Soto", avatar: "🌱", xp: 720, kg: 11.2, universityCode: "IUPSM" },
    { id: "seed-iupsm-3", name: "Héctor Pirela", displayName: "Héctor P.", avatar: "🦊", xp: 540, kg: 8.4, universityCode: "IUPSM" },
    { id: "seed-iupsm-4", name: "Dayana Leal", displayName: "Dayana L.", avatar: "🦋", xp: 410, kg: 6.1, universityCode: "IUPSM" },
  ],
  UNERMB: [
    { id: "seed-unermb-1", name: "Rosaura Marval", displayName: "Rosaura M.", avatar: "📖", xp: 850, kg: 13.4, universityCode: "UNERMB" },
    { id: "seed-unermb-2", name: "Guillermo Vera", displayName: "Guillermo V.", avatar: "🌱", xp: 610, kg: 9.5, universityCode: "UNERMB" },
    { id: "seed-unermb-3", name: "Adriana Godoy", displayName: "Adriana G.", avatar: "🐻", xp: 460, kg: 7.0, universityCode: "UNERMB" },
    { id: "seed-unermb-4", name: "Jorge Montiel", displayName: "Jorge M.", avatar: "🦅", xp: 340, kg: 5.1, universityCode: "UNERMB" },
  ],
  OTRA: [
    { id: "seed-otra-1", name: "Ricardo Barboza", displayName: "Ricardo B.", avatar: "🌱", xp: 620, kg: 9.8, universityCode: "OTRA" },
    { id: "seed-otra-2", name: "Yelitza Castillo", displayName: "Yelitza C.", avatar: "🦊", xp: 450, kg: 7.1, universityCode: "OTRA" },
    { id: "seed-otra-3", name: "Fabián León", displayName: "Fabián L.", avatar: "🐢", xp: 310, kg: 4.8, universityCode: "OTRA" },
  ],
};

const AVATAR_MAP: Record<string, string> = {
  fox: "🦊",
  owl: "🦉",
  plant: "🌱",
  turtle: "🐢",
  drop: "💧",
  bear: "🐻",
  lion: "🦁",
  eagle: "🦅",
  wolf: "🐺",
  chameleon: "🦎",
  panda: "🐼",
  dragon: "🐉",
};

/**
 * Deduce el código de universidad a partir del correo o información del perfil
 */
export function resolveUniversityCodeFromProfile(profile: any, currentUserId?: string | null): UniversityCode {
  if (profile.id === currentUserId) {
    const userUni = getUserUniversity(currentUserId);
    return userUni.code;
  }

  if (profile.university) {
    const norm = String(profile.university).toUpperCase().trim();
    const found = MARACAIBO_UNIVERSITIES.find((u) => u.code === norm);
    if (found) return found.code;
  }

  const email = (profile.email || "").toLowerCase();
  if (email.includes("@urbe")) return "URBE";
  if (email.includes("@luz")) return "LUZ";
  if (email.includes("@uru")) return "URU";
  if (email.includes("@unica")) return "UNICA";
  if (email.includes("@ujgh")) return "UJGH";
  if (email.includes("@psm") || email.includes("@santiagomarino")) return "IUPSM";
  if (email.includes("@unermb")) return "UNERMB";

  // Distribución determinista balanceada para usuarios sin universidad explícita
  const hash = (profile.id || profile.email || "")
    .split("")
    .reduce((acc: number, ch: string) => acc + ch.charCodeAt(0), 0);
  
  // Asignar mayor probabilidad a URBE (sede principal de la app) y distribuir el resto
  const bucket = hash % 10;
  if (bucket < 5) return "URBE";
  if (bucket === 5) return "LUZ";
  if (bucket === 6) return "URU";
  if (bucket === 7) return "UNICA";
  if (bucket === 8) return "UJGH";
  return "IUPSM";
}

export interface UniversityStatsDataset {
  universityUsersMap: Record<UniversityCode, UniversityUserStat[]>;
  universitiesAggregate: UniversityAggregateStat[];
  accountUniversity: UniversityInfo;
  currentUser?: UniversityUserStat;
}

/**
 * Carga usuarios reales de Supabase combinados con la comunidad y genera
 * las estadísticas y clasificaciones tanto por universidad como interuniversitarias.
 */
export async function getUniversityStatsData(
  currentUserId?: string | null,
  currentUserPoints: number = 0,
  currentUserKg: number = 0,
  currentUserName: string = "Tú"
): Promise<UniversityStatsDataset> {
  const accountUni = getUserUniversity(currentUserId);

  let realProfiles: any[] = [];
  try {
    if (import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_URL !== "YOUR_SUPABASE_URL") {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .limit(100);

      if (!error && data) {
        realProfiles = data;
      }
    }
  } catch (e) {
    console.warn("No se pudo cargar perfiles remotos de Supabase, usando locales/seed:", e);
  }

  // Mapa de usuarios por universidad
  const usersByUni: Record<UniversityCode, UniversityUserStat[]> = {
    URBE: [],
    LUZ: [],
    URU: [],
    UNICA: [],
    UJGH: [],
    IUPSM: [],
    UNERMB: [],
    OTRA: [],
  };

  // 1. Agregar usuarios de semillas base para que todas las universidades tengan representación
  Object.entries(SEED_COMMUNITY_USERS).forEach(([code, seedList]) => {
    seedList.forEach((seed) => {
      usersByUni[code as UniversityCode].push({
        ...seed,
        rank: 1,
        isCurrentUser: false,
      });
    });
  });

  // 2. Procesar perfiles reales de Supabase
  let currentFoundInSupabase = false;

  realProfiles.forEach((p) => {
    const isMe = p.id === currentUserId;
    if (isMe) currentFoundInSupabase = true;

    const uniCode = resolveUniversityCodeFromProfile(p, currentUserId);
    let avatarEmoji = "🌱";
    if (p.avatar_url) {
      avatarEmoji = AVATAR_MAP[p.avatar_url] || p.avatar_url;
    }

    const rawName = p.full_name || (p.email ? p.email.split("@")[0] : "Estudiante");
    const nameParts = rawName.trim().split(" ");
    const shortDisplayName = isMe
      ? "Tú"
      : nameParts.length > 1
      ? `${nameParts[0]} ${nameParts[1][0]}.`
      : nameParts[0];

    const xpVal = isMe ? Math.max(p.points || 0, currentUserPoints) : p.points || 0;
    const kgVal = isMe ? Math.max(p.kg_recycled || 0, currentUserKg) : p.kg_recycled || 0;

    // Verificar si ya existe este usuario para no duplicar
    const existingIndex = usersByUni[uniCode].findIndex((u) => u.id === p.id);
    const userStat: UniversityUserStat = {
      id: p.id,
      name: isMe ? `${rawName} (Tú)` : rawName,
      displayName: shortDisplayName,
      avatar: avatarEmoji,
      xp: xpVal,
      kg: Math.round(kgVal * 10) / 10,
      rank: 1,
      isCurrentUser: isMe,
      universityCode: uniCode,
      email: p.email,
    };

    if (existingIndex >= 0) {
      usersByUni[uniCode][existingIndex] = userStat;
    } else {
      usersByUni[uniCode].push(userStat);
    }
  });

  // 3. Si el usuario actual no vino en la consulta de Supabase, incorporarlo obligatoriamente en su universidad
  if (!currentFoundInSupabase && currentUserId) {
    const uniCode = accountUni.code;
    const existingIndex = usersByUni[uniCode].findIndex((u) => u.id === currentUserId || u.isCurrentUser);
    const myStat: UniversityUserStat = {
      id: currentUserId,
      name: `${currentUserName} (Tú)`,
      displayName: "Tú",
      avatar: "🌱",
      xp: currentUserPoints,
      kg: Math.round(currentUserKg * 10) / 10,
      rank: 1,
      isCurrentUser: true,
      universityCode: uniCode,
    };

    if (existingIndex >= 0) {
      usersByUni[uniCode][existingIndex] = myStat;
    } else {
      usersByUni[uniCode].unshift(myStat);
    }
  }

  // 4. Ordenar usuarios dentro de cada universidad y asignar rank
  let currentUserStat: UniversityUserStat | undefined;

  Object.keys(usersByUni).forEach((codeKey) => {
    const code = codeKey as UniversityCode;
    usersByUni[code].sort((a, b) => b.xp - a.xp || b.kg - a.kg);
    usersByUni[code].forEach((u, idx) => {
      u.rank = idx + 1;
      if (u.isCurrentUser) {
        currentUserStat = u;
      }
    });
  });

  // 5. Calcular los agregados de todas las universidades juntas
  const aggregates: UniversityAggregateStat[] = MARACAIBO_UNIVERSITIES.map((uni) => {
    const list = usersByUni[uni.code] || [];
    const totalXp = list.reduce((sum, u) => sum + u.xp, 0);
    const totalKg = Math.round(list.reduce((sum, u) => sum + u.kg, 0) * 10) / 10;
    const topUser = list[0];

    return {
      code: uni.code,
      name: uni.name,
      shortName: uni.shortName,
      campusName: uni.campusName,
      emoji: uni.emoji,
      color: uni.color,
      badgeBg: uni.badgeBg,
      totalXp,
      totalKg,
      studentCount: list.length,
      rank: 1,
      isUserUniversity: uni.code === accountUni.code,
      topStudentName: topUser ? topUser.displayName : undefined,
    };
  });

  // Ordenar universidades por total de XP descendente
  aggregates.sort((a, b) => b.totalXp - a.totalXp || b.totalKg - a.totalKg);
  aggregates.forEach((item, index) => {
    item.rank = index + 1;
  });

  return {
    universityUsersMap: usersByUni,
    universitiesAggregate: aggregates,
    accountUniversity: accountUni,
    currentUser: currentUserStat,
  };
}
