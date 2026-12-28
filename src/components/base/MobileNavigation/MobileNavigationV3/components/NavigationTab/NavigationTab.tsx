import { MouseEvent } from "react";
import clsx from "clsx";
import Bage from "@/components/common/Bage";
import ImageWithFallback from "@/components/common/ImageWithFallback";
import TickerLabel from "@/components/common/TickerLabel";
import { Link } from "@/i18n/routing";
import styles from "./navigation-tab.module.scss";

type TNavigationTabProps = {
  text: string;
  icon?: string;
  href?: string;
  count?: number;
  isActive: boolean;
  isExpanded?: boolean;
  testId: string;
  onClick: (event: MouseEvent<HTMLElement>) => void;
};

const NavigationTab = ({ text, icon, href, count, isActive, isExpanded, testId, onClick }: TNavigationTabProps) => {
  const sharedProps = {
    className: clsx(styles["navigation-tab"], isActive && styles["navigation-tab--active"]),
    onClick,
    "data-testid": testId,
    "data-active": isActive || undefined
  };

  const content = (
    <>
      <span className={styles["navigation-tab__icon"]}>
        {icon && (
          <ImageWithFallback
            src={icon}
            alt=""
            width={24}
            height={24}
          />
        )}
        <Bage
          value={count}
          className={styles["navigation-tab__bage"]}
        />
      </span>
      <span className={styles["navigation-tab__text"]}>
        <TickerLabel
          text={text}
          isRunning
        />
      </span>
    </>
  );

  if (href) {
    return (
      <Link
        {...sharedProps}
        href={href}
        aria-current={isActive ? "page" : undefined}
      >
        {content}
      </Link>
    );
  }

  return (
    <button
      {...sharedProps}
      type="button"
      aria-expanded={isExpanded}
    >
      {content}
    </button>
  );
};

export default NavigationTab;
