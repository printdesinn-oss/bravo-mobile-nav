import { MobileSheetSide } from "@/enums/mobile-nav.enums";

export type TSheetAxis = {
  property: "x" | "y";
  direction: 1 | -1;
  size: number;
};

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

export const MOTION_TARGETS_SELECTOR = "[data-motion]";

export const isReducedMotion = (): boolean => window.matchMedia(REDUCED_MOTION_QUERY).matches;

/** The axis and the direction in which the sheet leaves the screen. */
export const getSheetAxis = (panel: HTMLElement, side: MobileSheetSide): TSheetAxis => {
  if (side === MobileSheetSide.Left || side === MobileSheetSide.Right) {
    return {
      property: "x",
      direction: side === MobileSheetSide.Left ? -1 : 1,
      size: panel.offsetWidth
    };
  }

  return { property: "y", direction: 1, size: panel.offsetHeight };
};
