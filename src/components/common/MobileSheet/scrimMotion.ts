import gsap from "gsap";

const FADE = { duration: 0.2, ease: "none" };

const findOther = (scrim: HTMLElement, state: "open" | "closing"): HTMLElement | undefined =>
  [...document.querySelectorAll<HTMLElement>(`[data-sheet-scrim="${state}"]`)].find((other) => other !== scrim);

/**
 * When one sheet replaces another, the old scrim stays as it is until its sheet is gone: the page never lights up.
 * A scrim that already fades out cannot cover the page, so the new one comes in as usual.
 */
export const showScrim = (scrim: HTMLElement): void => {
  const closing = findOther(scrim, "closing");

  if (!closing || gsap.isTweening(closing)) {
    gsap.to(scrim, { opacity: 1, ...FADE });
  }
};

export const hideScrim = (scrim: HTMLElement): void => {
  if (!findOther(scrim, "open")) {
    gsap.to(scrim, { opacity: 0, ...FADE });
  }
};

/** Call when the sheet has left: the scrim of the next sheet takes over in the same frame. */
export const handOverScrim = (scrim: HTMLElement): void => {
  const next = findOther(scrim, "open");

  if (next && !gsap.isTweening(next)) {
    gsap.set(scrim, { opacity: 0 });
    gsap.set(next, { opacity: 1 });
  }
};
