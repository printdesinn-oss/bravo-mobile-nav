"use client";

import { ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";
import clsx from "clsx";
import gsap from "gsap";
import { createPortal } from "react-dom";
import { MobileSheetSide } from "@/enums/mobile-nav.enums";
import { useFocusTrap } from "@/hooks/useFocusTrap";
import { isReducedMotion } from "./helpers";
import styles from "./mobile-sheet.module.scss";
import { lockPage, restorePageFocus } from "./pageLock";
import { handOverScrim, hideScrim, showScrim } from "./scrimMotion";
import { reducedMotion, slideMotion } from "./slideMotion";
import { TSheetMotion } from "./types";
import { useSheetDrag } from "./useSheetDrag";

type TMobileSheetProps = {
  children: ReactNode;
  isOpen: boolean;
  onClose: VoidFunction;
  side: MobileSheetSide;
  label: string;
  motion?: TSheetMotion;
  hasHandle?: boolean;
  isModal?: boolean;
  isInline?: boolean;
  className?: string;
  testId?: string;
};

/**
 * Animated layer for the mobile menus: portal, scrim, focus trap, Escape, swipe to close and an exit animation.
 * Mark children with data-motion="step | pop | close" to give them an entrance, and the scroll container with
 * data-sheet-scroll. `isInline` shows the panel in place, with no motion: for the builder.
 */
const MobileSheet = ({
  children,
  isOpen,
  onClose,
  side,
  label,
  motion = slideMotion,
  hasHandle = false,
  isModal = true,
  isInline = false,
  className,
  testId = "mobile-sheet"
}: TMobileSheetProps) => {
  const [isRendered, setIsRendered] = useState(isOpen);
  const panelRef = useRef<HTMLDivElement>(null);
  const scrimRef = useRef<HTMLDivElement>(null);
  const contextRef = useRef<gsap.Context | null>(null);
  const velocityRef = useRef(0);
  const isExitingRef = useRef(false);
  const isActive = isOpen && !isInline;

  if (isOpen && !isRendered) {
    setIsRendered(true);
  }

  useFocusTrap({
    containerRef: panelRef,
    isEnabled: isActive,
    onEscape: onClose
  });

  useLayoutEffect(() => (isActive ? lockPage() : undefined), [isActive]);

  // After the focus trap of a sheet that this one replaces has returned its focus.
  useEffect(() => {
    if (!isActive) {
      return;
    }

    panelRef.current?.focus({ preventScroll: true });

    return restorePageFocus;
  }, [isActive]);

  useSheetDrag({
    panelRef,
    scrimRef,
    side,
    isEnabled: isActive,
    onDragStart: () => contextRef.current?.kill(),
    onDismiss: (velocity) => {
      velocityRef.current = velocity;
      onClose();
    }
  });

  useLayoutEffect(() => {
    const panel = panelRef.current;
    const scrim = scrimRef.current;

    if (!isRendered || isInline || !panel || !scrim) {
      return;
    }

    const { enter, exit } = isReducedMotion() ? reducedMotion : motion;
    const motionContext = {
      panel,
      side,
      velocity: velocityRef.current,
      isReopening: isExitingRef.current,
      onComplete: () => {
        isExitingRef.current = false;
        handOverScrim(scrim);
        setIsRendered(false);
      }
    };

    velocityRef.current = 0;

    const context = gsap.context(() => {
      if (isOpen) {
        showScrim(scrim);
        enter(motionContext);
      } else {
        hideScrim(scrim);
        exit(motionContext);
      }
    });

    isExitingRef.current = !isOpen;
    contextRef.current = context;

    return () => context.kill();
  }, [isOpen, isRendered, isInline, motion, side]);

  if (!isRendered) {
    return null;
  }

  const panel = (
    <div
      ref={panelRef}
      role="dialog"
      aria-modal={isModal || undefined}
      aria-label={label}
      tabIndex={-1}
      inert={!isOpen}
      className={clsx(
        styles["mobile-sheet"],
        styles[`mobile-sheet--${side}`],
        isInline && styles["mobile-sheet--inline"],
        className
      )}
      data-testid={testId}
    >
      {hasHandle && <span className={styles["mobile-sheet__handle"]} />}
      {children}
    </div>
  );

  if (isInline) {
    return isOpen ? panel : null;
  }

  return createPortal(
    <>
      <div
        ref={scrimRef}
        className={clsx(styles["scrim"], !isOpen && styles["scrim--closing"])}
        onClick={onClose}
        data-sheet-scrim={isOpen ? "open" : "closing"}
        data-testid={`${testId}-scrim`}
      />
      {panel}
    </>,
    document.querySelector("#modal-container") ?? document.body
  );
};

export default MobileSheet;
