import clsx from "clsx";
import styles from "./bage.module.scss";

type TBageProps = {
  value?: string | number | null;
  className?: string;
};

const MAX_COUNT = 9;

/** A number becomes a round counter ("9+" above nine), any other text becomes a label such as "New". */
const Bage = ({ value, className }: TBageProps) => {
  const text = String(value ?? "").trim();
  const count = Number(text);

  if (!text || count === 0) {
    return null;
  }

  const isCounter = /^\d+\+?$/.test(text);

  return (
    <span
      className={clsx(styles.bage, !isCounter && styles["bage--label"], className)}
      data-testid="bage"
    >
      {count > MAX_COUNT ? `${MAX_COUNT}+` : text}
    </span>
  );
};

export default Bage;
