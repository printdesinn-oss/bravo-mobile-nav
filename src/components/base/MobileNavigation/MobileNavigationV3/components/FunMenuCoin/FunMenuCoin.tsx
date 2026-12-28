import { useEffect, useRef } from "react";
import { FUN_MENU_COIN_ATTRIBUTE } from "@/components/base/FunMenu/hubMotion";
import ImageWithFallback from "@/components/common/ImageWithFallback";
import type { TFunMenuConfig } from "@/types/mobile-navigation.types";
import { createCoinMotion, TCoinMotion } from "./coinMotion";
import styles from "./fun-menu-coin.module.scss";

type TFunMenuCoinProps = {
  config: TFunMenuConfig;
  isOpen: boolean;
  /** Grows with every new event: the coin hops. */
  newEventNumber: number;
  onClick: VoidFunction;
};

const EDGE_SLICES = [1, 2, 3, 4, 5];
const COIN_SIZE = 144;

const FunMenuCoin = ({ config, isOpen, newEventNumber, onClick }: TFunMenuCoinProps) => {
  const { coinImage, coinOpenImage, openLabel, closeLabel } = config;
  const coinRef = useRef<HTMLButtonElement>(null);
  const motionRef = useRef<TCoinMotion | null>(null);
  const wasOpenRef = useRef(isOpen);
  const frontImage = coinImage?.previewUrl || "/mobile-nav/coin-crown.webp";
  const backImage = coinOpenImage?.previewUrl || "/mobile-nav/coin-x.webp";

  useEffect(() => {
    if (!coinRef.current) {
      return;
    }

    const motion = createCoinMotion(coinRef.current, wasOpenRef.current);

    motionRef.current = motion;

    return () => motion.destroy();
  }, []);

  useEffect(() => {
    if (wasOpenRef.current !== isOpen) {
      wasOpenRef.current = isOpen;
      motionRef.current?.flip(isOpen);
    }
  }, [isOpen]);

  useEffect(() => {
    if (newEventNumber > 0) {
      motionRef.current?.hop();
    }
  }, [newEventNumber]);

  return (
    <button
      ref={coinRef}
      type="button"
      className={styles.coin}
      aria-label={isOpen ? closeLabel : openLabel}
      aria-expanded={isOpen}
      onClick={onClick}
      data-testid="fun-menu-coin"
      {...{ [FUN_MENU_COIN_ATTRIBUTE]: "" }}
    >
      <span
        className={styles.coin__shadow}
        data-coin="shadow"
      />
      <span
        className={styles.coin__layer}
        data-coin="lift"
      >
        <span
          className={styles.coin__layer}
          data-coin="turn"
        >
          <span
            className={styles.coin__layer}
            data-coin="flip"
          >
            {EDGE_SLICES.map((slice) => (
              <ImageWithFallback
                key={slice}
                className={styles.coin__slice}
                src={frontImage}
                alt=""
                width={COIN_SIZE}
                height={COIN_SIZE}
              />
            ))}
            <ImageWithFallback
              className={styles.coin__face}
              src={frontImage}
              alt=""
              width={COIN_SIZE}
              height={COIN_SIZE}
            />
            <span className={styles.coin__sheen}>
              <i data-coin="sheen" />
            </span>
            <ImageWithFallback
              className={`${styles.coin__face} ${styles["coin__face--back"]}`}
              src={backImage}
              alt=""
              width={COIN_SIZE}
              height={COIN_SIZE}
            />
          </span>
        </span>
      </span>
      <span
        className={styles.coin__star}
        data-coin="star"
      />
    </button>
  );
};

export default FunMenuCoin;
