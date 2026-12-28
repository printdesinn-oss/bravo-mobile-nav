import gsap from "gsap";

const START_DELAY = 0.8;
const REPEAT_DELAY = 5 * 60;
const TURN = 30;

/** One swing with a sheen, as on the coin: when the visitor comes and then every five minutes. */
export const createCoverMotion = (body: HTMLElement): gsap.core.Timeline =>
  gsap
    .timeline({ delay: START_DELAY, repeat: -1, repeatDelay: REPEAT_DELAY })
    .to(body, { rotationY: TURN, duration: 0.8, ease: "sine.out" })
    .to(body, { rotationY: -TURN, duration: 1.6, ease: "sine.inOut" })
    .fromTo(
      body.querySelector("[data-cover='sheen']"),
      { xPercent: -110 },
      { xPercent: 110, duration: 1.6, ease: "sine.inOut" },
      "<"
    )
    .to(body, { rotationY: 0, duration: 0.8, ease: "sine.inOut" });
