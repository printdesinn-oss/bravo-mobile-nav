const PAGE_SELECTOR = "#main-layout";

let openSheets = 0;
let pageOpener: HTMLElement | null = null;

/**
 * Freezes the page under the sheets. One sheet can hand over to another in the same commit: the count never lets the
 * page go between them.
 */
export const lockPage = (): VoidFunction => {
  const active = document.activeElement;

  if (active instanceof HTMLElement && active !== document.body && !active.closest("[role='dialog']")) {
    pageOpener = active;
  }

  openSheets += 1;
  document.querySelector(PAGE_SELECTOR)?.toggleAttribute("inert", true);

  return () => {
    openSheets -= 1;
    document.querySelector(PAGE_SELECTOR)?.toggleAttribute("inert", openSheets > 0);
  };
};

/** After a hand-over the button that opened the last sheet is gone: return the focus to the first opener. */
export const restorePageFocus = (): void => {
  if (openSheets === 0 && document.activeElement === document.body) {
    pageOpener?.focus({ preventScroll: true });
  }
};
