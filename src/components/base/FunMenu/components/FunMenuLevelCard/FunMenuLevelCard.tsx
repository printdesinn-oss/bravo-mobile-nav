import { CSSProperties, MouseEvent, useId } from "react";
import Button from "@/components/common/Button";
import ImageWithFallback from "@/components/common/ImageWithFallback";
import type { TStatusBlockLevelIcons } from "@/config/global-components/types";
import { ButtonHierarchy, ButtonRenderAs, ButtonSize, ButtonTone } from "@/enums";
import { useVipProgress } from "@/hooks/useVipProgress";
import { useGlobalConfig } from "@/providers/GlobalConfigProvider";
import type { TFunMenuLevelCard } from "@/types/mobile-navigation.types";
import styles from "./fun-menu-level-card.module.scss";
import { getVipStatus, TVipStatus } from "./helpers";

type TFunMenuLevelCardProps = {
  settings: TFunMenuLevelCard;
  isEditMode: boolean;
  className?: string;
  onAction: (event: MouseEvent<HTMLElement>) => void;
};

const FIRST_RING_LEVEL = 2;
const LAST_LEVEL = 6;
// The same as in the header: both read one cached request.
const STALE_TIME = 5 * 60 * 1000;
const PREVIEW_STATUS: TVipStatus = {
  currentName: "VIP 1",
  reachedLevel: 2,
  progress: 66
};

const FunMenuLevelCard = ({ settings, isEditMode, className, onAction }: TFunMenuLevelCardProps) => {
  const gradientId = useId();
  const { header } = useGlobalConfig();
  const { vipProgress } = useVipProgress({ enabled: !isEditMode, staleTime: STALE_TIME });
  const status = isEditMode ? PREVIEW_STATUS : getVipStatus(vipProgress);

  if (!status) {
    return null;
  }

  const { currentName, progress, reachedLevel } = status;
  const levelIcons = header?.HeaderV2?.statusBlockSettings?.levelIcons;
  const levelIcon = reachedLevel ? levelIcons?.[`vip${reachedLevel}` as keyof TStatusBlockLevelIcons] : null;
  // The ring leads to the next level, so it takes the colour of that level.
  const ringLevel = Math.min(LAST_LEVEL, Math.max(FIRST_RING_LEVEL, (reachedLevel ?? 0) + 1));
  const ringStyles = {
    "--ring-progress": progress,
    "--ring-end": `var(--vip-progress-ring-vip-${ringLevel}-end)`,
    "--ring-glow": `var(--vip-progress-ring-vip-${ringLevel}-glow)`
  } as CSSProperties;

  return (
    <div
      className={className}
      data-motion="step"
    >
      <div
        className={styles["level-card"]}
        data-testid="fun-menu-level-card"
      >
        <div className={styles["level-card__emblem"]}>
          <svg
            viewBox="0 0 88 88"
            className={styles["level-card__ring"]}
            style={ringStyles}
            data-motion="ring"
            data-progress={progress}
            role="progressbar"
            aria-label={currentName ? settings.label : settings.noStatusText}
            aria-valuenow={Math.round(progress)}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <defs>
              <linearGradient
                id={gradientId}
                x1="0.3"
                y1="-0.7"
                x2="0.7"
                y2="0.45"
              >
                <stop
                  offset="0"
                  stopColor="var(--vip-progress-ring-start)"
                />
                <stop
                  offset="1"
                  stopColor="var(--ring-end)"
                />
              </linearGradient>
            </defs>
            <circle
              cx="44"
              cy="44"
              r="41"
              className={styles["level-card__track"]}
            />
            <circle
              cx="44"
              cy="44"
              r="41"
              pathLength="100"
              stroke={`url(#${gradientId})`}
              className={styles["level-card__arc"]}
            />
            <circle
              cx="44"
              cy="3"
              r="6"
              className={styles["level-card__bead"]}
            />
          </svg>
          {/* No stand-in: the icon of another level would tell the player a wrong status. */}
          {levelIcon?.previewUrl && (
            <ImageWithFallback
              className={styles["level-card__image"]}
              src={levelIcon.previewUrl}
              srcset={levelIcon.srcset}
              alt=""
              width={64}
              height={64}
            />
          )}
        </div>
        <div className={styles["level-card__body"]}>
          {currentName && <span className={styles["level-card__label"]}>{settings.label}</span>}
          <strong className={styles["level-card__name"]}>{currentName ?? settings.noStatusText}</strong>
          <Button
            as={ButtonRenderAs.Link}
            href={settings.buttonUrl}
            hierarchy={ButtonHierarchy.Outline}
            tone={ButtonTone.Brand}
            size={ButtonSize.Small}
            onClick={onAction}
            data-testid="fun-menu-level-button"
          >
            {settings.buttonText}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default FunMenuLevelCard;
