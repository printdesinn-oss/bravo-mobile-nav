import type { TVipProgressLevel, TVipProgressResponse } from "@/types/vip.types";
import { getVipStatus } from "./helpers";

const NAMES = ["Explorer", "Adventurer", "Challenger"];

// As the backend answers: levels under the earned one are achieved, the earned one is active, the rest are locked.
const getAnswer = (current: number | null, earned: number | null, progress: number): TVipProgressResponse => {
  const levels = NAMES.map((name, index): TVipProgressLevel => {
    if (index === (earned ?? 0)) {
      return { tagId: index, name, state: "active", progress };
    }

    return index < (earned ?? 0)
      ? { tagId: index, name, state: "achieved", progress: 100 }
      : { tagId: index, name, state: "locked", progress: 0 };
  });

  return {
    currentLevel: current === null ? null : levels[current],
    predictedLevel: earned === null ? null : levels[earned],
    levels
  } as TVipProgressResponse;
};

describe("getVipStatus", () => {
  it("names the status of this month and shows the one earned for the next month", () => {
    expect(getVipStatus(getAnswer(0, 1, 50))).toEqual({ currentName: "Explorer", reachedLevel: 2, progress: 50 });
  });

  it("starts the way again for a player with a high status", () => {
    expect(getVipStatus(getAnswer(2, 0, 10))).toEqual({ currentName: "Challenger", reachedLevel: 1, progress: 10 });
  });

  it("has no earned level before the first one", () => {
    expect(getVipStatus(getAnswer(0, null, 30))).toEqual({ currentName: "Explorer", reachedLevel: null, progress: 30 });
  });

  it("keeps the way to the first level for a player with no status", () => {
    expect(getVipStatus(getAnswer(null, null, 30))).toEqual({ currentName: null, reachedLevel: null, progress: 30 });
  });

  it("fills the ring on the last level and waits for the data", () => {
    expect(getVipStatus(getAnswer(0, 2, 100))?.progress).toBe(100);
    expect(getVipStatus(undefined)).toBeNull();
  });
});
