import type { TVipProgressResponse } from "@/types/vip.types";

/** This month: Explorer. Already reached: Adventurer. On the way to Captain. */
const PROGRESS: TVipProgressResponse = {
  currentLevel: { tagId: 1, name: "Explorer" },
  predictedLevel: { tagId: 2, name: "Adventurer" },
  levels: [
    { tagId: 1, name: "Explorer", state: "achieved", progress: 100 },
    { tagId: 2, name: "Adventurer", state: "achieved", progress: 100 },
    { tagId: 3, name: "Captain", state: "active", progress: 40 },
    { tagId: 4, name: "Admiral", state: "locked", progress: 0 }
  ]
};

export const useVipProgress = ({ enabled }: { enabled: boolean; staleTime?: number }) => ({
  vipProgress: enabled ? PROGRESS : undefined,
  isLoading: false
});
