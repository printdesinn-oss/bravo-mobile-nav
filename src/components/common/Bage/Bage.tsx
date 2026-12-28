import clsx from "clsx";
import { BageLabelType } from "@/enums/mobile-nav.enums";
import styles from "./bage.module.scss";

type TBageProps = {
  value?: string | number | null;
  labelType?: BageLabelType;
  className?: string;
};

const MAX_COUNT = 9;

/** A round counter ("9+" above nine). With `labelType` it is a text label such as "New". */
const Bage = ({ value, labelType, className }: TBageProps) => {
  const text = String(value ?? "").trim();

  if (!text || (!labelType && Number(text) === 0)) {
    return null;
  }

  return (
    <span
      className={clsx(styles.bage, labelType && [styles["bage--label"], styles[`bage--label-${labelType}`]], className)}
      data-testid={labelType ? "bage-label" : "bage"}
    >
      {!labelType && Number(text) > MAX_COUNT ? `${MAX_COUNT}+` : text}
    </span>
  );
};

export default Bage;
