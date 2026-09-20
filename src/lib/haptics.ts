import { Haptics, ImpactStyle, NotificationType } from "@capacitor/haptics";

/**
 * Dispara una respuesta háptica de éxito (vibración corta y agradable).
 * Funciona de manera nativa en Android/iOS y con fallback en web.
 */
export async function triggerHapticSuccess() {
  try {
    await Haptics.notification({ type: NotificationType.Success });
  } catch {
    if (typeof navigator !== "undefined" && navigator.vibrate) {
      navigator.vibrate([40, 60, 40]);
    }
  }
}

/**
 * Dispara un impacto háptico ligero (para toques de botones o selección).
 */
export async function triggerHapticImpact(style: ImpactStyle = ImpactStyle.Light) {
  try {
    await Haptics.impact({ style });
  } catch {
    if (typeof navigator !== "undefined" && navigator.vibrate) {
      navigator.vibrate(25);
    }
  }
}

/**
 * Dispara una respuesta háptica al cambiar selección o navegar.
 */
export async function triggerHapticSelection() {
  try {
    await Haptics.selectionStart();
    await Haptics.selectionChanged();
  } catch {
    if (typeof navigator !== "undefined" && navigator.vibrate) {
      navigator.vibrate(15);
    }
  }
}

/**
 * Dispara una respuesta háptica de advertencia o error.
 */
export async function triggerHapticWarning() {
  try {
    await Haptics.notification({ type: NotificationType.Warning });
  } catch {
    if (typeof navigator !== "undefined" && navigator.vibrate) {
      navigator.vibrate([100, 50, 100]);
    }
  }
}
