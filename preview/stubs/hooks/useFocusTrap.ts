import { RefObject, useEffect, useEffectEvent, useState } from "react";

type TOptions = {
  containerRef: RefObject<HTMLElement | null>;
  isEnabled: boolean;
  onEscape?: VoidFunction;
};

/** Only the trap that opened last reacts to keys, as in the original. */
const traps: HTMLElement[] = [];

const getActive = () => (typeof document === "undefined" ? null : (document.activeElement as HTMLElement | null));

export const useFocusTrap = ({ containerRef, isEnabled, onEscape }: TOptions) => {
  const [opener, setOpener] = useState<HTMLElement | null>(null);
  const [wasEnabled, setWasEnabled] = useState(isEnabled);

  if (isEnabled !== wasEnabled) {
    setWasEnabled(isEnabled);
    setOpener(isEnabled ? getActive() : null);
  }

  const handleEscape = useEffectEvent(() => onEscape?.());

  useEffect(() => {
    const container = containerRef.current;

    if (!isEnabled || !container) {
      return;
    }

    traps.push(container);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (traps[traps.length - 1] !== container) {
        return;
      }

      const items = [...container.querySelectorAll<HTMLElement>("a[href], button:not(:disabled)")];
      const edge = event.shiftKey ? items[0] : items[items.length - 1];

      if (event.key === "Escape") {
        handleEscape();
      } else if (event.key === "Tab" && (document.activeElement === edge || !container.contains(getActive()))) {
        event.preventDefault();
        (event.shiftKey ? items[items.length - 1] : items[0])?.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      traps.splice(traps.indexOf(container), 1);
      opener?.focus({ preventScroll: true });
    };
  }, [containerRef, isEnabled, opener]);
};
