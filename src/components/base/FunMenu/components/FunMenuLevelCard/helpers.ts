import type { TVipProgressResponse } from "@/types/vip.types";

export type TVipStatus = {
  /** The status of this month. */
  currentName: string;
  /** The status already reached this month: it applies from the next one. */
  reachedLevel: number | null;
  /** From the reached status to the next one. */
  progress: number;
};

export const getVipStatus = (vipProgress?: TVipProgressResponse): TVipStatus | null => {
  const { currentLevel, predictedLevel, levels } = vipProgress ?? {};

  if (!currentLevel?.name || !levels) {
    return null;
  }

  const reachedIndex = levels.findIndex(({ tagId }) => tagId === predictedLevel?.tagId);
  const isLastReached = reachedIndex >= 0 && reachedIndex === levels.length - 1;
  const progress = isLastReached ? 100 : (levels.find(({ state }) => state === "active")?.progress ?? 0);

  return {
    currentName: currentLevel.name,
    reachedLevel: reachedIndex >= 0 ? reachedIndex + 1 : null,
    progress: Math.min(100, Math.max(0, progress))
  };
};
