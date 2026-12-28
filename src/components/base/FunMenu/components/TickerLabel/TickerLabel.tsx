import { CSSProperties, useLayoutEffect, useRef, useState } from "react";
import clsx from "clsx";
import styles from "./ticker-label.module.scss";

type TTickerLabelProps = {
  text: string;
  isRunning: boolean;
};

const SIDE_GAP = 4;
const GAP = 18;
const SPEED = 24;
const MOVING_SHARE = 0.78;

/** A label wider than its cell runs as a ticker. */
const TickerLabel = ({ text, isRunning }: TTickerLabelProps) => {
  const rootRef = useRef<HTMLSpanElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const [distance, setDistance] = useState(0);

  useLayoutEffect(() => {
    const width = textRef.current?.offsetWidth ?? 0;
    const cellWidth = rootRef.current?.parentElement?.clientWidth ?? width;

    setDistance(width > cellWidth - SIDE_GAP * 2 ? width + GAP : 0);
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
