import gsap from "gsap";
import { isReducedMotion } from "@/components/common/MobileSheet/helpers";
import { spring } from "@/utils/spring";

const OUT = "power4.out";
const LOOP_RESTART_DELAY = 0.45;
const ENTRY_HOP_DELAY = 0.9;

export type TCoinMotion = {
  flip: (isOpen: boolean) => void;
  hop: VoidFunction;
  destroy: VoidFunction;
};

/** Idle swing with a sheen and a star, a hop that asks for attention, and a jump with a flip when the hub opens or closes. */
export const createCoinMotion = (coin: HTMLElement, isInitiallyOpen: boolean): TCoinMotion => {
  const find = (part: string) => coin.querySelector(`[data-coin="${part}"]`);
  const [lift, turn, flipper, sheen, star, shadow] = ["lift", "turn", "flip", "sheen", "star", "shadow"].map(find);
  const isStatic = isReducedMotion();
  let loop: gsap.core.Timeline | null = null;
  let restart: gsap.core.Tween | null = null;
  let hopping: gsap.core.Timeline | null = null;
  let isHubOpen = isInitiallyOpen;

  const startLoop = () => {
    if (isStatic) {
      return;
    }

    const starTimeline = gsap
      .timeline({ repeat: -1, repeatDelay: 5.2 })
      .fromTo(
        star,
        { opacity: 0, scale: 0.2, rotation: 0 },
        {
          opacity: 1,
          scale: 1,
          rotation: 30,
          duration: 0.3,
          ease: "power2.out"
        }
      )
      .to(star, {
        opacity: 0,
        scale: 0.2,
        rotation: 70,
        duration: 0.5,
        ease: "sine.inOut"
      });
    const swing = { duration: 2.4, ease: "sine.inOut", yoyo: true, repeat: -1 };

    loop = gsap
      .timeline()
      .to(turn, { rotationY: 30, duration: 1.2, ease: "sine.out" }, 0)
      .to(sheen, { xPercent: -60, duration: 1.2, ease: "sine.out" }, 0)
      .to(turn, { rotationY: -30, ...swing }, 1.2)
      .to(sheen, { xPercent: 60, ...swing }, 1.2)
      .to(turn, { y: -2, ...swing }, 0)
      .add(starTimeline, 1.6);
  };

  const stopLoop = () => {
    loop?.kill();
    restart?.kill();
  };

  const hop = (delay = 0) => {
    // totalProgress also covers a hop that still waits for its delay.
    if (isStatic || isHubOpen || (hopping && hopping.totalProgress() < 1)) {
      return;
    }

    hopping = gsap
      .timeline({ delay })
      .to(lift, { scaleX: 1.06, scaleY: 0.92, duration: 0.1, ease: "sine.out" })
      .to(lift, { y: -16, scaleX: 0.97, scaleY: 1.05, duration: 0.2, ease: "power2.out" })
      .to(shadow, { scale: 0.75, opacity: 0.5, duration: 0.2, ease: "power2.out" }, "<")
      .to(lift, { y: 0, scaleX: 1.05, scaleY: 0.94, duration: 0.18, ease: "power2.in" })
      .to(shadow, { scale: 1, opacity: 1, duration: 0.18, ease: "power2.in" }, "<")
      .to(lift, { y: -6, scaleX: 1, scaleY: 1, duration: 0.14, ease: "power2.out" })
      .to(lift, { y: 0, duration: 0.14, ease: "power2.in" });
  };

  const flip = (isOpen: boolean) => {
    isHubOpen = isOpen;
    stopLoop();
    hopping?.kill();
    hopping = null;

    if (isStatic) {
      gsap.set(flipper, { rotationY: isOpen ? 180 : 0 });

      return;
    }

    gsap.to(turn, { rotationY: 0, y: 0, duration: 0.16, ease: OUT });
    gsap.to(sheen, { xPercent: 0, duration: 0.16, ease: OUT });
    gsap.to(star, { opacity: 0, duration: 0.08 });
    gsap.to(flipper, {
      rotationY: isOpen ? 180 : 0,
      ...spring(isOpen ? { damping: 0.78, response: 0.5 } : { damping: 0.86, response: 0.32 }),
      overwrite: true
    });

    const up = isOpen
      ? { y: -14, scale: 1.12, rotationX: -18, duration: 0.16 }
      : { y: -5, scale: 1, rotationX: -8, duration: 0.09 };
    const down = isOpen ? { y: 2, scale: 1, duration: 0.2 } : { y: 0, scale: 1, duration: 0.13 };
    const jump = gsap
      .timeline({ defaults: { overwrite: "auto" } })
      .to(lift, { ...up, ease: "sine.out" })
      .to(lift, { ...down, rotationX: 0, ease: "sine.in" });

    if (isOpen) {
      jump.to(lift, { y: 0, duration: 0.14, ease: "power2.out" });
    } else {
      jump.to(lift, { scale: 1.08, duration: 0.08 }).to(lift, { y: 0, scale: 1, duration: 0.16, ease: "power2.out" });
    }

    gsap
      .timeline()
      .to(shadow, {
        scale: isOpen ? 0.75 : 0.95,
        opacity: 0.5,
        duration: up.duration,
        ease: "sine.out"
      })
      .to(shadow, {
        scale: 1,
        opacity: 1,
        duration: down.duration,
        ease: "sine.in"
      });

    if (!isOpen) {
      restart = gsap.delayedCall(LOOP_RESTART_DELAY, startLoop);
    }
  };

  if (isInitiallyOpen) {
    gsap.set(flipper, { rotationY: 180 });
  } else {
    startLoop();
    hop(ENTRY_HOP_DELAY);
  }

  return {
    flip,
    hop: () => hop(),
    destroy: () => {
      stopLoop();
      hopping?.kill();
      gsap.killTweensOf([lift, turn, flipper, sheen, star, shadow]);
    }
  };
};
