export type TSpringOptions = {
  damping: number;
  response: number;
  velocity?: number;
};

export type TSpring = {
  duration: number;
  ease: (progress: number) => number;
};

const MAX_DURATION = 2.5;
const TIME_STEP = 0.01;
const REST_DISTANCE = 0.002;

/**
 * Damped spring as a GSAP `{ duration, ease }` pair. `response` is the period in seconds,
 * `velocity` is the start speed in "travel distances per second", so a swipe keeps its pace.
 */
export const spring = ({ damping, response, velocity = 0 }: TSpringOptions): TSpring => {
  const frequency = (2 * Math.PI) / response;

  const getRemainingDistance = (time: number): number => {
    if (damping >= 1) {
      return Math.exp(-frequency * time) * (1 + (frequency - velocity) * time);
    }

    const dampedFrequency = frequency * Math.sqrt(1 - damping * damping);
    const sineFactor = (damping * frequency - velocity) / dampedFrequency;
    const wave = Math.cos(dampedFrequency * time) + sineFactor * Math.sin(dampedFrequency * time);

    return Math.exp(-damping * frequency * time) * wave;
  };

  let duration = 0.1;

  for (let time = 0; time < MAX_DURATION; time += TIME_STEP) {
    if (Math.abs(getRemainingDistance(time)) > REST_DISTANCE) {
      duration = time + TIME_STEP;
    }
  }

  const tail = getRemainingDistance(duration);

  return {
    duration,
    ease: (progress) => 1 - getRemainingDistance(progress * duration) + tail * progress
  };
};
