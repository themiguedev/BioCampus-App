import { LocalNotifications } from "@capacitor/local-notifications";

/**
 * Solicita permisos e inicializa las notificaciones nativas en el dispositivo.
 */
export async function requestNotificationPermission(): Promise<boolean> {
  try {
    const perm = await LocalNotifications.requestPermissions();
    return perm.display === "granted";
  } catch (e) {
    console.log("Notificaciones no disponibles en este entorno:", e);
    return false;
  }
}

let lastInstantNotifTime = 0;

/**
 * Programa el recordatorio ecológico diario para la comunidad BioCampus URBE.
 * Asegura que se programe a futuro (9:00 AM) para evitar disparos accidentales inmediatos.
 */
export async function scheduleDailyEcoReminder() {
  try {
    const enabled = localStorage.getItem("biocampus-notifications-enabled");
    if (enabled === "false") return;

    const granted = await requestNotificationPermission();
    if (!granted) return;

    // Limpiar notificaciones previas del recordatorio diario
    await LocalNotifications.cancel({ notifications: [{ id: 1001 }] }).catch(() => {});

    // Calcular exactamente la próxima ocurrencia de las 9:00 AM
    // Si las 9:00 AM ya pasaron hoy, programar para las 9:00 AM del día siguiente
    const next9AM = new Date();
    next9AM.setHours(9, 0, 0, 0);
    if (next9AM.getTime() <= Date.now()) {
      next9AM.setDate(next9AM.getDate() + 1);
    }

    // Programar notificación diaria recurrente
    await LocalNotifications.schedule({
      notifications: [
        {
          id: 1001,
          title: "🌱 ¡Tu impacto en BioCampus URBE!",
          body: "Registra tus acciones de hoy, completa tus retos semanales y gana XP para tu nivel.",
          schedule: {
            at: next9AM,
            repeats: true,
            every: "day",
          },
        },
      ],
    });
    console.log("Recordatorio diario ecológico programado para:", next9AM.toLocaleString());
  } catch (e) {
    console.log("No se pudo programar el recordatorio diario:", e);
  }
}

/**
 * Desactiva todos los recordatorios diarios programados.
 */
export async function disableDailyEcoReminder() {
  try {
    await LocalNotifications.cancel({ notifications: [{ id: 1001 }] });
  } catch (e) {
    console.log("Error al desactivar notificaciones:", e);
  }
}

/**
 * Dispara una notificación nativa inmediata en el dispositivo con control anti-spam.
 */
export async function triggerInstantNotification(title: string, body: string) {
  try {
    const enabled = localStorage.getItem("biocampus-notifications-enabled");
    if (enabled === "false") return;

    const now = Date.now();
    // Limitar frecuencia: no emitir más de 1 notificación instantánea cada 15 minutos para evitar saturación
    if (now - lastInstantNotifTime < 15 * 60 * 1000) {
      console.log("Notificación instantánea omitida por control de frecuencia anti-spam.");
      return;
    }

    const granted = await requestNotificationPermission();
    if (!granted) return;

    lastInstantNotifTime = now;
    const notifId = Math.floor(Math.random() * 100000) + 2000;
    await LocalNotifications.schedule({
      notifications: [
        {
          id: notifId,
          title,
          body,
          schedule: { at: new Date(Date.now() + 500) },
        },
      ],
    });
  } catch (e) {
    console.log("Error al enviar notificación instantánea:", e);
  }
}
