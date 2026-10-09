import confetti from "canvas-confetti";

/**
 * Dispara una ráfaga de confetti multicolor para celebrar subidas de nivel o grandes logros.
 */
export function triggerLevelUpConfetti() {
  try {
    // Ráfaga 1: Izquierda y Derecha
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6, x: 0.2 },
      colors: ["#2d7a4f", "#52b788", "#ffd700", "#ffffff"],
    });
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6, x: 0.8 },
      colors: ["#2d7a4f", "#52b788", "#ffd700", "#ffffff"],
    });

    // Ráfaga 2: Lluvia central después de 250ms
    setTimeout(() => {
      confetti({
        particleCount: 100,
        startVelocity: 30,
        spread: 360,
        origin: { x: 0.5, y: 0.4 },
        colors: ["#52b788", "#8fcc9e", "#ffd700"],
      });
    }, 250);
  } catch (e) {
    console.log("Confetti no disponible:", e);
  }
}

/**
 * Dispara una ráfaga dorada/verde focalizada al desbloquear insignias o comprar ítems.
 */
export function triggerBadgeConfetti() {
  try {
    confetti({
      particleCount: 50,
      angle: 90,
      spread: 60,
      origin: { y: 0.7 },
      colors: ["#ffd700", "#52b788", "#ffffff"],
      ticks: 150,
    });
  } catch (e) {
    console.log("Confetti no disponible:", e);
  }
}

/**
 * Detiene y limpia cualquier lluvia de confetti activa en pantalla.
 */
export function clearConfetti() {
  try {
    confetti.reset();
  } catch (e) {
    // ignore
  }
}

