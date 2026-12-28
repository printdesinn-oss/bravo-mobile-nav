import { CSSProperties, useLayoutEffect, useRef, useState } from "react";
import clsx from "clsx";
import styles from "./ticker-label.module.scss";

type TTickerLabelProps = {
  text: string;
  isRunning: boolean;
};

const GAP = 18;
const SPEED = 24;
const MOVING_SHARE = 0.78;

/** A label wider than its cell runs as a ticker. */
const TickerLabel = ({ text, isRunning }: TTickerLabelProps) => {
  const rootRef = useRef<HTMLSpanElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const [distance, setDistance] = useState(0);

  useLayoutEffect(() => {
    const label = textRef.current;
    const cell = rootRef.current?.parentElement;

    if (!label || !cell) {
      return;
    }

    const measure = () => {
      const { paddingLeft, paddingRight } = getComputedStyle(cell);
      const cellWidth = cell.clientWidth - parseFloat(paddingLeft) - parseFloat(paddingRight);

      setDistance(label.offsetWidth > cellWidth ? label.offsetWidth + GAP : 0);
    };

    measure();

    // The cell changes with the screen, the text changes when the font has loaded.
    const observer = new ResizeObserver(measure);

    observer.observe(cell);
    observer.observe(label);

    return () => observer.disconnect();
  }, [text]);

  const tickerStyles = {
    "--ticker-distance": `${-distance}px`,
    "--ticker-duration": `${distance / SPEED / MOVING_SHARE}s`
  } as CSSProperties;

  return (
    <span
      ref={rootRef}
      className={clsx(styles["ticker-label"], distance > 0 && styles["ticker-label--moving"])}
    >
      <span
        className={clsx(styles["ticker-label__track"], isRunning && styles["ticker-label__track--running"])}
        style={distance > 0 ? tickerStyles : undefined}
      >
        <span ref={textRef}>{text}</span>
        {distance > 0 && <span aria-hidden>{text}</span>}
      </span>
    </span>
  );
};

export default TickerLabel;
