import { MouseEvent, useEffect, useRef } from "react";
import FunMenuAction from "@/components/base/FunMenu/components/FunMenuAction";
import ImageWithFallback from "@/components/common/ImageWithFallback";
import { isReducedMotion } from "@/components/common/MobileSheet/helpers";
import type { TMobileNavigationCover } from "@/types/mobile-navigation.types";
import { createCoverMotion } from "./coverMotion";
import styles from "./navigation-cover.module.scss";

type TNavigationCoverProps = {
  cover: TMobileNavigationCover;
  onAction: (event: MouseEvent<HTMLElement>) => void;
};

const NavigationCover = ({ cover, onAction }: TNavigationCoverProps) => {
  const { actionTypeSettings, image, label } = cover;
  const bodyRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!bodyRef.current || isReducedMotion()) {
      return;
    }

    const motion = createCoverMotion(bodyRef.current);

    return () => {
      motion.revert();
    };
  }, []);

  return (
    <FunMenuAction
      className={styles.cover}
      action={actionTypeSettings}
      label={label}
      onAction={onAction}
      testId="mobile-navigation-cover"
    >
      <span
        ref={bodyRef}
        className={styles.cover__body}
      >
        <ImageWithFallback
          src={image?.previewUrl ?? ""}
          srcset={image?.srcset}
          alt=""
          width={128}
          height={128}
        />
        <span
          className={styles.cover__sheen}
          data-cover="sheen"
        />
      </span>
    </FunMenuAction>
  );
};

export default NavigationCover;
