import type { TVipProgressLevel, TVipProgressResponse } from "@/types/vip.types";
import { getVipStatus } from "./helpers";

const names = ["Explorer", "Adventurer", "Captain"];
const getProgress = (reached: number, levels: Pick<TVipProgressLevel, "state" | "progress">[]) =>
  ({
    currentLevel: { tagId: 0, name: names[0] },
    predictedLevel: { tagId: reached, name: names[reached] },
    levels: levels.map((level, tagId) => ({ tagId, name: names[tagId], ...level }))
  }) as TVipProgressResponse;

describe("getVipStatus", () => {
  it("names the status of this month and takes the icon and the ring from the reached one", () => {
    const progress = getProgress(1, [
      { state: "achieved", progress: 100 },
      { state: "achieved", progress: 100 },
      { state: "active", progress: 40 }
    ]);

    expect(getVipStatus(progress)).toEqual({ currentName: "Explorer", reachedLevel: 2, progress: 40 });
  });

  it("fills the ring on the last level and waits for the data", () => {
    const achieved = { state: "achieved", progress: 100 } as const;

    expect(getVipStatus(getProgress(2, [achieved, achieved, achieved]))?.progress).toBe(100);
    expect(getVipStatus(undefined)).toBeNull();
  });
});
