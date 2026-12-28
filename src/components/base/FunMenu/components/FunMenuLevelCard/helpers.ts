import type { TVipProgressResponse } from "@/types/vip.types";

export type TVipStatus = {
  /** The status the player holds this month. Null when the player has none. */
  currentName: string | null;
  /** The status earned this month: it applies from the next one. Null while nothing is earned yet. */
  reachedLevel: number | null;
  /** From the earned status to the next one. */
  progress: number;
};

export const getVipStatus = (vipProgress?: TVipProgressResponse): TVipStatus | null => {
  const { currentLevel, predictedLevel, levels } = vipProgress ?? {};

  if (!levels) {
    return null;
  }

  const reachedIndex = levels.findIndex(({ tagId }) => tagId === predictedLevel?.tagId);
  // The backend marks the earned level as active and puts the way to the next one on it.
  const progress = levels.find(({ state }) => state === "active")?.progress ?? 0;

  return {
    currentName: currentLevel?.name ?? null,
    reachedLevel: reachedIndex >= 0 ? reachedIndex + 1 : null,
    progress: Math.min(100, Math.max(0, progress))
  };
};
