import { MouseEvent } from "react";
import clsx from "clsx";
import Bage from "@/components/common/Bage";
import ImageWithFallback from "@/components/common/ImageWithFallback";
import TickerLabel from "@/components/common/TickerLabel";
import { BageLabelType, FunMenuCardTone } from "@/enums/mobile-nav.enums";
import type { TFunMenuMarks, TFunMenuNode } from "@/types/mobile-navigation.types";
import { toTestIdSlug } from "@/utils/toTestIdSlug";
import type { TFunMenuRowView } from "../../helpers";
import FunMenuAction from "../FunMenuAction";
import FunMenuNotification from "../FunMenuNotification";
import styles from "./fun-menu-row.module.scss";

type TFunMenuRowProps = {
  row: TFunMenuRowView;
  className?: string;
  isFirst: boolean;
  isOpen: boolean;
  isAuthorized: boolean;
  isEditMode: boolean;
  createActionHandler: (node: TFunMenuNode) => (event: MouseEvent<HTMLElement>) => void;
};

const FunMenuRow = ({
  row,
  className,
  isFirst,
  isOpen,
  isAuthorized,
  isEditMode,
  createActionHandler
}: TFunMenuRowProps) => {
  const { title, icons, cards, banners } = row;

  const renderNotification = ({ notification, labelText }: TFunMenuMarks) => (
    <FunMenuNotification
      className={clsx(styles["row__notification"], labelText && styles["row__notification--beside-label"])}
      source={notification}
      isAuthorized={isAuthorized}
      isEditMode={isEditMode}
    />
  );
  const renderLabel = ({ labelText, labelType }: TFunMenuMarks) =>
    labelText && (
      <span
        className={styles["row__label"]}
        data-motion="pop"
      >
        <Bage
          value={labelText}
          labelType={labelType || BageLabelType.Type3}
        />
      </span>
    );

  return (
    <div
      className={className}
      data-motion={icons.length ? undefined : "step"}
      data-testid="fun-menu-row"
    >
      <div
        className={styles.row}
        role="group"
        aria-label={title || undefined}
      >
        {icons.map((entry, index) => (
          <FunMenuAction
            key={`${entry.name}-${index}`}
            className={styles["row__entry"]}
            action={entry.actionTypeSettings}
            onAction={createActionHandler(entry)}
            testId={`fun-menu-entry-${toTestIdSlug(entry.name)}`}
          >
            <span
              className={styles["row__icon"]}
              data-motion="fly"
            >
              {entry.icon?.previewUrl && (
                <ImageWithFallback
                  src={entry.icon.previewUrl}
                  srcset={entry.icon.srcset}
                  alt=""
                  width={88}
                  height={88}
                />
              )}
              {renderNotification(entry)}
            </span>
            {renderLabel(entry)}
            <TickerLabel
              text={entry.name}
              isRunning={isOpen}
            />
          </FunMenuAction>
        ))}

        {cards.map((card, index) => (
          <FunMenuAction
            key={`${card.name}-${index}`}
            className={clsx(styles["row__card"], styles[`row__card--${card.tone || FunMenuCardTone.Blue}`])}
            action={card.actionTypeSettings}
            onAction={createActionHandler(card)}
            testId={`fun-menu-card-${toTestIdSlug(card.name)}`}
          >
            {card.image?.previewUrl && (
              <ImageWithFallback
                className={styles["row__card-image"]}
                src={card.image.previewUrl}
                srcset={card.image.srcset}
                alt=""
                width={304}
                height={176}
              />
            )}
            <span className={styles["row__card-head"]}>
              <span className={styles["row__card-name"]}>
                <TickerLabel
                  text={card.name}
                  isRunning={isOpen}
                />
              </span>
              {renderNotification(card)}
              {renderLabel(card)}
            </span>
          </FunMenuAction>
        ))}

        {banners.map((banner) => (
          <FunMenuAction
            key={banner.name}
            className={clsx(styles["row__banner"], isFirst && styles["row__banner--first"])}
            action={banner.actionTypeSettings}
            label={banner.name}
            onAction={createActionHandler(banner)}
            testId="fun-menu-banner"
          >
            <ImageWithFallback
              src={banner.image?.previewUrl ?? ""}
              srcset={banner.image?.srcset}
              alt=""
              width={624}
              height={240}
            />
          </FunMenuAction>
        ))}
      </div>
    </div>
  );
};

export default FunMenuRow;
