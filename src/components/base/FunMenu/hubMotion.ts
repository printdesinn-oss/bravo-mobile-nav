import gsap from "gsap";
import { TSheetMotion } from "@/components/common/MobileSheet/types";
import { spring } from "@/utils/spring";

export const FUN_MENU_COIN_ATTRIBUTE = "data-fun-menu-coin";

const OUT = "power4.out";
const CLOSED_SCALE = 0.18;

type TPoint = { x: number; y: number };

const getCenter = (element: Element): TPoint => {
  const { left, top, width, height } = element.getBoundingClientRect();

  return { x: left + width / 2, y: top + height / 2 };
};

/** The hub grows out of the coin and goes back into it. Icons fly from the coin, the nearest one first. */
export const hubMotion: TSheetMotion = {
  enter: ({ panel, scrim, isReopening }) => {
    const coin = document.querySelector(`[${FUN_MENU_COIN_ATTRIBUTE}]`);

    gsap.to(scrim, { opacity: 1, duration: 0.24, ease: OUT });

    if (isReopening) {
      gsap.to(panel, {
        scale: 1,
        opacity: 1,
        ...spring({ damping: 0.82, response: 0.32 })
      });
      gsap.to(panel.children, { opacity: 1, duration: 0.12 });

      return;
    }

    gsap.set(panel, { clearProps: "transform" });

    const panelBox = panel.getBoundingClientRect();
    const origin = coin ? getCenter(coin) : { x: panelBox.right, y: panelBox.bottom };
    const icons = gsap.utils.toArray<HTMLElement>("[data-motion='fly']", panel);
    const vectors = icons.map((icon) => {
      const center = getCenter(icon);

      return { x: origin.x - center.x, y: origin.y - center.y };
    });
    const distances = vectors.map(({ x, y }) => Math.hypot(x, y));
    const nearest = Math.min(...distances);
    const getDelay = (index: number) => 0.09 + ((distances[index] - nearest) / 100) * 0.035;

    gsap.fromTo(
      panel,
      {
        scale: CLOSED_SCALE,
        transformOrigin: `${origin.x - panelBox.left}px ${origin.y - panelBox.top}px`
      },
      { scale: 1, ...spring({ damping: 0.82, response: 0.32 }) }
    );
    gsap.fromTo(panel, { opacity: 0 }, { opacity: 1, duration: 0.1, ease: "none" });
    gsap.from(panel.querySelectorAll("[data-motion='step']"), {
      y: 14,
      opacity: 0,
      duration: 0.24,
      ease: OUT,
      delay: 0.07,
      stagger: 0.035
    });

    icons.forEach((icon, index) => {
      gsap.from(icon, {
        x: vectors[index].x * 0.35,
        y: vectors[index].y * 0.35,
        scale: 0.6,
        duration: 0.3,
        ease: "back.out(1.5)",
        delay: getDelay(index)
      });
      gsap.from(icon.parentElement, {
        opacity: 0,
        duration: 0.12,
        delay: getDelay(index)
      });
    });

    gsap.from(panel.querySelectorAll("[data-motion='pop']"), {
      scale: 0.5,
      opacity: 0,
      duration: 0.24,
      ease: "back.out(2.2)",
      delay: 0.4,
      stagger: 0.08
    });

    panel.querySelectorAll<SVGElement>("[data-motion='ring']").forEach((ring) => {
      gsap.fromTo(
        ring,
        { "--ring-progress": 0 },
        {
          "--ring-progress": Number(ring.dataset.progress),
          duration: 0.6,
          ease: "power3.out",
          delay: 0.14
        }
      );
    });
  },
  exit: ({ panel, scrim, onComplete }) => {
    gsap.to(scrim, { opacity: 0, duration: 0.2 });
    gsap.to(panel.children, { opacity: 0, duration: 0.09 });
    gsap.to(panel, {
      scale: CLOSED_SCALE,
      ...spring({ damping: 1, response: 0.27 }),
      onComplete
    });
    gsap.to(panel, { opacity: 0, duration: 0.1, delay: 0.14 });
  }
};
