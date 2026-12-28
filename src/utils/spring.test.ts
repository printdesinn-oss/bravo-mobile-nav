import { spring } from "./spring";

describe("spring", () => {
  it("starts at 0 and ends exactly at 1", () => {
    [spring({ damping: 0.82, response: 0.32 }), spring({ damping: 1, response: 0.3, velocity: 12 })].forEach(
      ({ ease }) => {
        expect(ease(0)).toBeCloseTo(0, 5);
        expect(ease(1)).toBeCloseTo(1, 5);
      }
    );
  });

  it("overshoots only when it is underdamped", () => {
    const getPeak = (ease: (progress: number) => number) =>
      Math.max(...Array.from({ length: 101 }, (_, index) => ease(index / 100)));

    expect(getPeak(spring({ damping: 0.78, response: 0.5 }).ease)).toBeGreaterThan(1.005);
    expect(getPeak(spring({ damping: 1, response: 0.3 }).ease)).toBeLessThan(1.001);
  });

  it("moves faster at the start when the swipe is faster", () => {
    const slow = spring({ damping: 1, response: 0.32 });
    const fast = spring({ damping: 1, response: 0.32, velocity: 15 });

    expect(fast.ease(0.02 / fast.duration)).toBeGreaterThan(slow.ease(0.02 / slow.duration));
  });
});
