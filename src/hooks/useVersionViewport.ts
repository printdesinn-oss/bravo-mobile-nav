import { useSyncExternalStore } from "react";
import { useAppMediaQuery } from "@/hooks/useAppMediaQuery";

type TVersionViewport = {
  isMobileRendered: boolean;
  isDesktopRendered: boolean;
};

const subscribe = () => () => {};

/**
 * V3 is mobile only. The server does not know the viewport, so both trees are rendered until the page is
 * hydrated (and always in the builder), and CSS shows the right one. After that only one tree stays mounted.
 */
export const useVersionViewport = (isEditMode = false): TVersionViewport => {
  const { isMobile } = useAppMediaQuery();
  const isHydrated = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );
  const areBothRendered = !isHydrated || isEditMode;

  return {
    isMobileRendered: areBothRendered || isMobile,
    isDesktopRendered: areBothRendered || !isMobile
  };
};
