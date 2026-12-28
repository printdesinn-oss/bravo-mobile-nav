import type { TVipProgressLevel, TVipProgressResponse } from "@/types/vip.types";

const NAMES = ["Explorer", "Adventurer", "Challenger", "Contender", "High Roller", "Elite"];

/** On the site this is the answer of the backend. Here `?vip=1..6` is the reached level. */
const getProgress = (): TVipProgressResponse => {
  const query = typeof window === "undefined" ? "" : window.location.search;
  const reached = Math.min(NAMES.length, Math.max(1, Number(new URLSearchParams(query).get("vip")) || 1));
  const levels = NAMES.map((name, index): TVipProgressLevel => {
    if (index < reached) {
      return { tagId: index + 1, name, state: "achieved", progress: 100 };
    }

    return index === reached
      ? { tagId: index + 1, name, state: "active", progress: 40 }
      : { tagId: index + 1, name, state: "locked", progress: 0 };
  });

  // The status of this month is one level behind the reached one.
  return { currentLevel: levels[Math.max(0, reached - 2)], predictedLevel: levels[reached - 1], levels };
};

export const useVipProgress = ({ enabled }: { enabled: boolean; staleTime?: number }) => ({
  vipProgress: enabled ? getProgress() : undefined,
  isLoading: false
});
