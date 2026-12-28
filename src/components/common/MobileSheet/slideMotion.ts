import gsap from "gsap";
import { MobileSheetSide } from "@/enums/mobile-nav.enums";
import { spring } from "@/utils/spring";
import { getSheetAxis } from "./helpers";
import { TSheetMotion } from "./types";

const SHADOW_GAP = 10;
const MAX_EXIT_VELOCITY = 20;

const STEP_MOTION = {
  [MobileSheetSide.Left]: {
    offset: { x: -18 },
    duration: 0.24,
    delay: 0.07,
    stagger: 0.016
  },
  [MobileSheetSide.Right]: {
    offset: { x: 18 },
    duration: 0.24,
    delay: 0.07,
    stagger: 0.016
  },
  [MobileSheetSide.Bottom]: {
    offset: { y: 10 },
    duration: 0.22,
    delay: 0.08,
    stagger: 0.022
  },
  [MobileSheetSide.Floating]: {
    offset: { y: 14 },
    duration: 0.24,
    delay: 0.07,
    stagger: 0.035
  }
};

export const slideMotion: TSheetMotion = {
  enter: ({ panel, scrim, side, isReopening }) => {
    const { property, direction, size } = getSheetAxis(panel, side);
    const { offset, ...stepTiming } = STEP_MOTION[side];
    const isVertical = property === "y";
    const from = isReopening ? gsap.getProperty(panel, property) : direction * (size + SHADOW_GAP);
    const find = (name: string) => panel.querySelectorAll(`[data-motion="${name}"]`);

    gsap.to(scrim, { opacity: 1, duration: 0.2, ease: "none" });
    gsap.fromTo(
      panel,
      { [property]: from },
      {
        [property]: 0,
        ...spring({ damping: 0.88, response: isVertical ? 0.38 : 0.36 })
      }
    );

    if (isReopening) {
      return;
    }

    gsap.fromTo(find("step"), { opacity: 0, ...offset }, { opacity: 1, x: 0, y: 0, ease: "power4.out", ...stepTiming });

    if (find("close").length) {
      gsap.fromTo(
        find("close"),
        { rotation: -90, scale: 0.6, opacity: 0 },
        {
          rotation: 0,
          scale: 1,
          opacity: 1,
          duration: 0.3,
          ease: "back.out(1.6)",
          delay: 0.1
        }
      );
    }

    if (find("pop").length) {
      gsap.fromTo(
        find("pop"),
        { scale: 0.5, y: 8, opacity: 0 },
        {
          scale: 1,
          y: 0,
          opacity: 1,
          duration: 0.34,
          ease: "back.out(1.8)",
          delay: 0.16,
          stagger: 0.02
        }
      );
    }
  },
  exit: ({ panel, scrim, side, velocity, onComplete }) => {
    const { property, direction, size } = getSheetAxis(panel, side);
    const target = size + SHADOW_GAP;
    const position = Number(gsap.getProperty(panel, property)) * direction;
    const distance = Math.max(target - position, 1);
    const response = property === "y" ? 0.32 : 0.3;

    gsap.to(scrim, { opacity: 0, duration: 0.2, ease: "none" });
    gsap.to(panel, {
      [property]: direction * target,
      ...spring({
        damping: 1,
        response,
        velocity: Math.min(velocity / distance, MAX_EXIT_VELOCITY)
      }),
      onComplete
    });
  }
};

export const reducedMotion: TSheetMotion = {
  enter: ({ panel, scrim }) => {
    gsap.fromTo([scrim, panel], { opacity: 0 }, { opacity: 1, duration: 0.15, ease: "none" });
  },
  exit: ({ panel, scrim, onComplete }) => {
    gsap.to([scrim, panel], {
      opacity: 0,
      duration: 0.15,
      ease: "none",
      onComplete
    });
  }
};
