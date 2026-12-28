import type { TVipProgressLevel, TVipProgressResponse } from "@/types/vip.types";

const NAMES = ["Explorer", "Adventurer", "Challenger", "Contender", "High Roller", "Elite"];
const HALF_WAY = 50;

/**
 * On the site this is the answer of the backend.
 * Here `?now=0..6` is the status of this month (0: none) and `?vip=0..6` the one earned for the next month (0: nothing yet).
 */
const getProgress = (): TVipProgressResponse => {
  const params = new URLSearchParams(typeof window === "undefined" ? "" : window.location.search);
  const now = Math.min(NAMES.length, Math.max(0, Number(params.get("now") || 1)));
  const earned = Math.min(NAMES.length, Math.max(0, Number(params.get("vip") || 2)));
  const activeIndex = Math.max(0, earned - 1);
  const levels = NAMES.map((name, index): TVipProgressLevel => {
    if (index === activeIndex) {
      return { tagId: index + 1, name, state: "active", progress: earned === NAMES.length ? 100 : HALF_WAY };
    }

    return index < activeIndex
      ? { tagId: index + 1, name, state: "achieved", progress: 100 }
      : { tagId: index + 1, name, state: "locked", progress: 0 };
  });

  return { currentLevel: now ? levels[now - 1] : null, predictedLevel: earned ? levels[earned - 1] : null, levels };
};

export const useVipProgress = ({ enabled }: { enabled: boolean; staleTime?: number }) => ({
  vipProgress: enabled ? getProgress() : undefined,
  isLoading: false
});
