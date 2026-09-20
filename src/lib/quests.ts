// Helper for managing weekly quests progress in local storage & state

export function incrementQuestProgress(category: 'recycling' | 'green' | 'checkin', amount: number = 1): number {
  try {
    const key = `biocampus_quest_${category}`;
    const current = parseInt(localStorage.getItem(key) || "0", 10);
    const updated = current + amount;
    localStorage.setItem(key, String(updated));
    return updated;
  } catch (e) {
    return 1;
  }
}

export function getQuestProgress(category: 'recycling' | 'green' | 'checkin'): number {
  try {
    const key = `biocampus_quest_${category}`;
    return parseInt(localStorage.getItem(key) || "0", 10);
  } catch (e) {
    return 0;
  }
}

export function isQuestClaimed(questId: string): boolean {
  try {
    return localStorage.getItem(`biocampus_quest_claimed_${questId}`) === "true";
  } catch (e) {
    return false;
  }
}

export function setQuestClaimed(questId: string): void {
  try {
    localStorage.setItem(`biocampus_quest_claimed_${questId}`, "true");
  } catch (e) {
    console.error("Error setting quest claimed state:", e);
  }
}
