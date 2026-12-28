import { RefObject, useEffect, useRef } from "react";
import gsap from "gsap";
import { isReducedMotion } from "@/components/common/MobileSheet/helpers";
import { spring } from "@/utils/spring";

type TUseActivePillOptions = {
  barRef: RefObject<HTMLElement | null>;
  pillRef: RefObject<HTMLElement | null>;
  activeKey: string | null;
};

/** Keeps the highlight under the active tab: it slides between tabs and follows width changes with no motion. */
export const useActivePill = ({ barRef, pillRef, activeKey }: TUseActivePillOptions) => {
  const hasPositionRef = useRef(false);

  useEffect(() => {
    const bar = barRef.current;
    const pill = pillRef.current;

    if (!bar || !pill) {
      return;
    }

    const place = (isAnimated: boolean) => {
      const tab = bar.querySelector<HTMLElement>("[data-active]");

      if (!tab) {
        hasPositionRef.current = false;
        gsap.to(pill, { opacity: 0, duration: 0.12, overwrite: true });

        return;
      }

      const { left, width: tabWidth } = tab.getBoundingClientRect();
      const position = {
        x: left - bar.getBoundingClientRect().left,
        width: tabWidth,
        opacity: 1,
        overwrite: true
      };

      if (isAnimated && hasPositionRef.current && !isReducedMotion()) {
        gsap.to(pill, {
          ...position,
          ...spring({ damping: 0.85, response: 0.32 })
        });
      } else {
        gsap.set(pill, position);
      }

      hasPositionRef.current = true;
    };

    let width = bar.offsetWidth;

    place(true);

    const observer = new ResizeObserver(() => {
      if (bar.offsetWidth !== width) {
        width = bar.offsetWidth;
        place(false);
      }
    });

    observer.observe(bar);

    return () => observer.disconnect();
  }, [barRef, pillRef, activeKey]);
};
