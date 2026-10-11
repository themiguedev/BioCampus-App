import { createClient } from "@supabase/supabase-js";

// Configuración de Supabase cargada desde variables de entorno seguras
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || "YOUR_SUPABASE_URL";
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || "YOUR_SUPABASE_ANON_KEY";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  university?: string;
  avatar_url?: string;
  points: number;
  level: number;
  kg_recycled: number;
  created_at?: string;
}

export interface RecyclingLog {
  id?: string;
  user_id: string;
  material_type: string;
  weight_kg: number;
  points_earned: number;
  created_at?: string;
}

export interface CommunityPost {
  id?: string;
  user_id?: string | null;
  author_name: string;
  author_avatar?: string | null;
  author_role?: string | null;
  category: "reciclar" | "regar" | "limpiar" | "otro";
  location: string;
  text: string;
  xp_reward?: number;
  validations?: number;
  reactions?: { leaf: number; heart: number; clap: number };
  created_at?: string;
}

export function getUnlockedItems(supabaseUnlockedStr?: string | null, userId?: string | null): string[] {
  const DEFAULT_STARTERS = ["butterfly", "fox", "alma"];
  const fromSupabase = supabaseUnlockedStr
    ? supabaseUnlockedStr.split(",").map((s) => s.trim()).filter(Boolean)
    : [];

  let fromLocal: string[] = [];
  try {
    const rawGlobal = localStorage.getItem("biocampus_unlocked_global");
    if (rawGlobal) {
      fromLocal.push(...JSON.parse(rawGlobal));
    }
  } catch (e) {}

  if (userId) {
    try {
      const raw = localStorage.getItem(`biocampus_unlocked_${userId}`);
      if (raw) {
        fromLocal.push(...JSON.parse(raw));
      }
    } catch (e) {
      console.error("Error leyendo biocampus_unlocked:", e);
    }
  }

  return Array.from(new Set([...DEFAULT_STARTERS, ...fromSupabase, ...fromLocal]));
}

export function addUnlockedItemLocally(itemKey: string, userId?: string | null): string[] {
  const current = getUnlockedItems(null, userId);
  if (!current.includes(itemKey)) {
    current.push(itemKey);
  }
  try {
    localStorage.setItem("biocampus_unlocked_global", JSON.stringify(current));
    if (userId) {
      localStorage.setItem(`biocampus_unlocked_${userId}`, JSON.stringify(current));
    }
  } catch (e) {
    console.error("Error guardando en localStorage:", e);
  }
  return current;
}

export function getEquippedTitle(supabaseTitle?: string | null, userId?: string | null): string {
  if (supabaseTitle) return supabaseTitle;
  if (userId) {
    try {
      const stored = localStorage.getItem(`biocampus_title_${userId}`);
      if (stored) return stored;
    } catch (e) {}
  }
  try {
    const storedGlobal = localStorage.getItem("biocampus_title_global");
    if (storedGlobal) return storedGlobal;
  } catch (e) {}
  return "alma";
}

export function setEquippedTitleLocally(titleKey: string, userId?: string | null) {
  try {
    localStorage.setItem("biocampus_title_global", titleKey);
    if (userId) {
      localStorage.setItem(`biocampus_title_${userId}`, titleKey);
    }
  } catch (e) {}
}

export function getEquippedPet(supabasePet?: string | null, userId?: string | null): string {
  if (supabasePet) return supabasePet;
  if (userId) {
    try {
      const stored = localStorage.getItem(`biocampus_pet_${userId}`);
      if (stored) return stored;
    } catch (e) {}
  }
  try {
    const storedGlobal = localStorage.getItem("biocampus_pet_global");
    if (storedGlobal) return storedGlobal;
  } catch (e) {}
  return "butterfly";
}

export function setEquippedPetLocally(petKey: string, userId?: string | null) {
  try {
    localStorage.setItem("biocampus_pet_global", petKey);
    if (userId) {
      localStorage.setItem(`biocampus_pet_${userId}`, petKey);
    }
  } catch (e) {}
}

// ── Lifetime XP / Historial Acumulado de Experiencia ─────────────────────
// Mantiene el récord histórico de XP ganado por cada usuario sin que las compras
// en la tienda (que gastan EcoPuntos) afecten o reduzcan su puesto en el ranking.
export function getLifetimeXp(userId?: string | null, currentPoints: number = 0): number {
  let highest = Math.max(0, currentPoints || 0);

  try {
    // 1. Verificar mapa general de todos los usuarios
    const mapRaw = localStorage.getItem("biocampus_ranking_lifetime_xp");
    if (mapRaw && userId) {
      const map = JSON.parse(mapRaw);
      if (typeof map[userId] === "number" && map[userId] > highest) {
        highest = map[userId];
      }
    }

    // 2. Verificar récord personal por ID
    if (userId) {
      const userStored = localStorage.getItem(`biocampus_lifetime_xp_${userId}`);
      if (userStored) {
        const val = parseInt(userStored, 10);
        if (!isNaN(val) && val > highest) highest = val;
      }
    }

    // 3. Verificar récord global en dispositivo SOLO si no hay userId
    if (!userId) {
      const globalStored = localStorage.getItem("biocampus_lifetime_xp_global");
      if (globalStored) {
        const val = parseInt(globalStored, 10);
        if (!isNaN(val) && val > highest) highest = val;
      }
    }
  } catch (e) {}

  return highest;
}

export function recordLifetimeXp(userId?: string | null, xpValue: number = 0): number {
  const current = getLifetimeXp(userId, xpValue);
  const updated = Math.max(current, xpValue || 0);

  try {
    if (userId) {
      localStorage.setItem(`biocampus_lifetime_xp_${userId}`, String(updated));

      // Actualizar en el mapa general de usuarios del ranking
      const mapRaw = localStorage.getItem("biocampus_ranking_lifetime_xp");
      const map = mapRaw ? JSON.parse(mapRaw) : {};
      map[userId] = updated;
      localStorage.setItem("biocampus_ranking_lifetime_xp", JSON.stringify(map));
    }
    localStorage.setItem("biocampus_lifetime_xp_global", String(updated));
  } catch (e) {}

  return updated;
}

export function addLifetimeXp(userId: string | null, xpEarned: number): number {
  if (xpEarned <= 0) return getLifetimeXp(userId);
  const current = getLifetimeXp(userId);
  return recordLifetimeXp(userId, current + xpEarned);
}

export function recordAllUsersLifetimeXp(users: Array<{ id: string; points?: number; [key: string]: any }>) {
  try {
    const mapRaw = localStorage.getItem("biocampus_ranking_lifetime_xp");
    const map: Record<string, number> = mapRaw ? JSON.parse(mapRaw) : {};
    let changed = false;

    for (const u of users) {
      if (!u.id) continue;
      const pts = u.points || 0;
      if (!map[u.id] || pts > map[u.id]) {
        map[u.id] = pts;
        changed = true;
      }
    }

    if (changed) {
      localStorage.setItem("biocampus_ranking_lifetime_xp", JSON.stringify(map));
    }
  } catch (e) {}
}

// ── Profile Offline Caching ────────────────────────────────────────────────
export function cacheProfileLocally(profile: any, userId: string) {
  if (!userId || !profile) return;
  try {
    localStorage.setItem(`biocampus_cached_profile_${userId}`, JSON.stringify(profile));
  } catch (e) {}
}

export function getCachedProfileLocally(userId: string) {
  if (!userId) return null;
  try {
    const raw = localStorage.getItem(`biocampus_cached_profile_${userId}`);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

// ── Daily Streak Counter ──────────────────────────────────────────────────
export function updateDailyStreak(userId: string): number {
  if (!userId) return 1;
  const todayStr = new Date().toISOString().slice(0, 10);
  const streakKey = `biocampus_streak_${userId}`;
  const lastActiveKey = `biocampus_last_active_${userId}`;

  try {
    const lastActive = localStorage.getItem(lastActiveKey);
    let streak = parseInt(localStorage.getItem(streakKey) || "1", 10);

    if (lastActive === todayStr) {
      return streak; // Already registered activity today
    }

    if (lastActive) {
      const lastDate = new Date(lastActive);
      const todayDate = new Date(todayStr);
      const diffTime = Math.abs(todayDate.getTime() - lastDate.getTime());
      const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays === 1) {
        streak += 1; // Consecutive day streak increase!
      } else if (diffDays > 1) {
        streak = 1; // Reset streak
      }
    } else {
      streak = 1;
    }

    localStorage.setItem(streakKey, String(streak));
    localStorage.setItem(lastActiveKey, todayStr);
    return streak;
  } catch (e) {
    return 1;
  }
}

export function getDailyStreak(userId: string): number {
  if (!userId) return 1;
  try {
    return parseInt(localStorage.getItem(`biocampus_streak_${userId}`) || "1", 10);
  } catch (e) {
    return 1;
  }
}

// ── Voluntary Account Deactivation (Baja voluntaria de cuenta) ─────────────
export async function deactivateUserAccount(userId?: string | null): Promise<{ success: boolean; message?: string }> {
  try {
    if (userId && import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_URL !== "YOUR_SUPABASE_URL") {
      // 1. Desactivar en Supabase (baja lógica, preservando histórico de acciones ecológicas)
      await supabase
        .from("profiles")
        .update({
          is_active: false,
          deactivated_at: new Date().toISOString(),
          full_name: "Cuenta Desactivada",
        })
        .eq("id", userId);

      // 2. Cerrar sesión en el servicio de Auth
      await supabase.auth.signOut().catch(() => {});
    }

    // 3. Limpiar almacenamiento local de sesión
    localStorage.removeItem("biocampus-session-active");
    localStorage.removeItem("biocampus_user_points");
    localStorage.removeItem("biocampus_last_celebrated_level");
    if (userId) {
      localStorage.removeItem(`biocampus_profile_${userId}`);
      localStorage.removeItem(`biocampus_streak_${userId}`);
      localStorage.removeItem(`biocampus_last_active_${userId}`);
      localStorage.removeItem(`biocampus_unlocked_${userId}`);
      localStorage.removeItem(`biocampus_custom_avatar_${userId}`);
    }

    return { success: true };
  } catch (error: any) {
    console.error("Error al desactivar cuenta:", error);
    return { success: false, message: error?.message || "No se pudo procesar la baja de la cuenta" };
  }
}

