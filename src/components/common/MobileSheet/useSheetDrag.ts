import { RefObject, useEffect, useEffectEvent } from "react";
import gsap from "gsap";
import { MobileSheetSide } from "@/enums/mobile-nav.enums";
import { spring } from "@/utils/spring";
import { getSheetAxis, isReducedMotion, MOTION_TARGETS_SELECTOR } from "./helpers";

type TUseSheetDragOptions = {
  panelRef: RefObject<HTMLElement | null>;
  scrimRef: RefObject<HTMLElement | null>;
  side: MobileSheetSide;
  isEnabled: boolean;
  onDragStart: VoidFunction;
  onDismiss: (velocity: number) => void;
};

type TDrag = {
  start: number;
  crossStart: number;
  position: number;
  time: number;
  velocity: number;
  isActive: boolean;
  scroller: Element | null;
};

const DRAG_THRESHOLD = 8;
const RUBBER_BAND = 0.55;
const DISMISS_PART = 0.4;
const VELOCITY_LOOKAHEAD = 0.2;

export const SHEET_SCROLL_ATTRIBUTE = "data-sheet-scroll";

/** Swipe to close: down for bottom sheets, to the edge for side drawers. A scrolled list keeps the gesture. */
export const useSheetDrag = ({ panelRef, scrimRef, side, isEnabled, onDragStart, onDismiss }: TUseSheetDragOptions) => {
  const handleDragStart = useEffectEvent(onDragStart);
  const handleDismiss = useEffectEvent(onDismiss);

  useEffect(() => {
    const panel = panelRef.current;
    const scrim = scrimRef.current;

    if (!isEnabled || !panel || !scrim) {
      return;
    }

    const { property, direction } = getSheetAxis(panel, side);
    const isVertical = property === "y";
    let drag: TDrag | null = null;

    const getPoint = ({ clientX, clientY }: Touch) =>
      isVertical ? { main: clientY, cross: clientX } : { main: clientX * direction, cross: clientY };

    const handleTouchStart = (event: TouchEvent) => {
      if (event.touches.length > 1) {
        drag = null;

        return;
      }

      const { main, cross } = getPoint(event.touches[0]);
      const target = event.target instanceof Element ? event.target : null;

      drag = {
        start: main,
        crossStart: cross,
        position: main,
        time: performance.now(),
        velocity: 0,
        isActive: false,
        scroller: isVertical ? (target?.closest(`[${SHEET_SCROLL_ATTRIBUTE}]`) ?? null) : null
      };
    };

    const handleTouchMove = (event: TouchEvent) => {
      if (!drag) {
        return;
      }

      const { main, cross } = getPoint(event.touches[0]);
      const now = performance.now();
      const offset = main - drag.start;

      if (!drag.isActive) {
        const isOppositeWay = offset < -DRAG_THRESHOLD;
        const isCrossWay = Math.abs(cross - drag.crossStart) > Math.max(DRAG_THRESHOLD, offset);
        const isListScrolled = Boolean(drag.scroller && drag.scroller.scrollTop > 0);

        if (isOppositeWay || isCrossWay || isListScrolled) {
          drag = null;

          return;
        }

        if (offset < DRAG_THRESHOLD) {
          return;
        }

        drag.isActive = true;
        drag.start = main;
        drag.position = main;
        drag.time = now;
        handleDragStart();
        gsap.set(panel.querySelectorAll(MOTION_TARGETS_SELECTOR), {
          clearProps: "transform,opacity"
        });
        // A drag can start while the sheet still opens: it must not keep a part of that way.
        gsap.set(panel, { x: 0, y: 0, scale: 1, opacity: 1 });

        return;
      }

      if (event.cancelable) {
        event.preventDefault();
      }

      const speed = ((main - drag.position) / Math.max(now - drag.time, 1)) * 1000;

      drag.velocity = 0.7 * speed + 0.3 * drag.velocity;
      drag.position = main;
      drag.time = now;

      const { size } = getSheetAxis(panel, side);
      const rubber = offset * RUBBER_BAND;
      const shift = offset > 0 ? offset : (rubber * size) / (size - rubber);

      gsap.set(panel, { [property]: shift * direction });
      gsap.set(scrim, { opacity: 1 - Math.max(0, shift) / size });
    };

    const handleTouchEnd = () => {
      if (!drag?.isActive) {
        drag = null;

        return;
      }

      const { velocity } = drag;
      const { size } = getSheetAxis(panel, side);
      const position = Number(gsap.getProperty(panel, property)) * direction;

      drag = null;

      if (position + velocity * VELOCITY_LOOKAHEAD > size * DISMISS_PART) {
        handleDismiss(Math.max(velocity, 0));

        return;
      }

      gsap.to(panel, {
        [property]: 0,
        ...(isReducedMotion() ? { duration: 0 } : spring({ damping: 1, response: 0.4 }))
      });
      gsap.to(scrim, { opacity: 1, duration: 0.2 });
    };

    panel.addEventListener("touchstart", handleTouchStart, { passive: true });
    panel.addEventListener("touchmove", handleTouchMove, { passive: false });
    panel.addEventListener("touchend", handleTouchEnd);
    panel.addEventListener("touchcancel", handleTouchEnd);

    return () => {
      panel.removeEventListener("touchstart", handleTouchStart);
      panel.removeEventListener("touchmove", handleTouchMove);
      panel.removeEventListener("touchend", handleTouchEnd);
      panel.removeEventListener("touchcancel", handleTouchEnd);
    };
  }, [panelRef, scrimRef, side, isEnabled]);
};
