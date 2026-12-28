import { MouseEvent } from "react";
import clsx from "clsx";
import ImageWithFallback from "@/components/common/ImageWithFallback";
import type { TLocaleOption } from "@/types/language.types";
import styles from "./language-grid-item.module.scss";

export type TLanguageSelectHandler = (option: TLocaleOption, event: MouseEvent<HTMLButtonElement>) => void;

type TProps = {
  option: TLocaleOption;
  isActive: boolean;
  onSelect: TLanguageSelectHandler;
};

const LanguageGridItem = ({ option, isActive, onSelect }: TProps) => (
  <button
    role="option"
    aria-selected={isActive}
    className={clsx(styles.item, isActive && styles.active)}
    onClick={(event) => onSelect(option, event)}
    data-testid={`language-grid-item-${option.locale}`}
  >
    <ImageWithFallback
      src={option.flagImage ?? ""}
      alt={option.countryCode}
      width={20}
      height={20}
    />
    <span>
      {option.marketTranslatedLabel}
      <small>{option.languageLabel}</small>
    </span>
  </button>
);

export default LanguageGridItem;
