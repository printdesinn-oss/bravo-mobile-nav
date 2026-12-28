"use client";

import { useCallback, useMemo } from "react";
import { useLocale } from "next-intl";
import LanguageGridItem from "@/components/base/LanguageSwitcher/components/LanguageGridItem";
import { TLanguageSelectHandler } from "@/components/base/LanguageSwitcher/components/LanguageGridItem/LanguageGridItem";
import { splitLocalesIntoColumns } from "@/components/base/LanguageSwitcher/helpers";
import MobileSheet from "@/components/common/MobileSheet";
import { MobileSheetSide } from "@/enums/mobile-nav.enums";
import { useIsWideMobile } from "@/hooks/useIsWideMobile";
import { useLanguage } from "@/hooks/useLanguage";
import { useUpdateProfileLanguage } from "@/hooks/useUpdateProfileLanguage";
import { LOCALE_OPTIONS } from "@/lib/locale-lib";
import { closeLanguageMenu } from "@/lib/redux/features/modals/modalsSlice";
import { selectIsLanguageMenuOpen, selectLanguageMenuSource } from "@/lib/redux/features/modals/selectors";
import { useAppDispatch, useAppSelector } from "@/lib/redux/hook";
import { TelemetryEventType, TelemetryScreenNames } from "@/lib/telemetry/enums";
import { useTelemetry } from "@/lib/telemetry/TelemetryProvider";
import { useTrackTelemetryPopupView } from "@/lib/telemetry/useTrackTelemetryPopupView";
import styles from "./mobile-language-menu.module.scss";

const PHONE_COLUMNS = 2;
const WIDE_COLUMNS = 3;

const MobileLanguageMenu = () => {
  const dispatch = useAppDispatch();
  const isOpen = useAppSelector(selectIsLanguageMenuOpen);
  const source = useAppSelector(selectLanguageMenuSource);
  const isWide = useIsWideMobile();
  const pathLocale = useLocale();
  const { language, applyLanguage } = useLanguage();
  const { updateProfileLanguage } = useUpdateProfileLanguage({
    language,
    applyLanguage
  });
  const { trackEvent } = useTelemetry();

  const activeLocale = String(language.value) || pathLocale;
  const telemetryProperties = useMemo(() => ({ source }), [source]);
  const columns = splitLocalesIntoColumns(LOCALE_OPTIONS, isWide ? WIDE_COLUMNS : PHONE_COLUMNS);

  useTrackTelemetryPopupView({
    isOpen,
    openEvent: TelemetryEventType.LanguageMenuOpen,
    closeEvent: TelemetryEventType.LanguageMenuClose,
    screenName: TelemetryScreenNames.LanguageMenu,
    properties: telemetryProperties
  });

  const handleClose = useCallback(() => {
    dispatch(closeLanguageMenu());
  }, [dispatch]);

  const handleSelect: TLanguageSelectHandler = (option, event) => {
    void trackEvent({
      eventType: TelemetryEventType.LanguageSelect,
      screenName: TelemetryScreenNames.LanguageMenu,
      properties: { from: activeLocale, to: option.locale, source },
      clientX: event.clientX,
      clientY: event.clientY
    });
    handleClose();
    updateProfileLanguage(option);
  };

  if (LOCALE_OPTIONS.length <= 1) {
    return null;
  }

  return (
    <MobileSheet
      isOpen={isOpen}
      onClose={handleClose}
      side={MobileSheetSide.Bottom}
      label="language switcher"
      hasHandle
      className={styles["mobile-language-menu"]}
      testId="mobile-language-menu"
    >
      <div
        className={styles["mobile-language-menu__grid"]}
        role="listbox"
        aria-label="language switcher"
        data-sheet-scroll
      >
        {columns.map((column) => (
          <div
            key={column[0].locale}
            className={styles["mobile-language-menu__column"]}
            role="presentation"
          >
            {column.map((option) => (
              <div
                key={option.locale}
                role="presentation"
                data-motion="step"
              >
                <LanguageGridItem
                  option={option}
                  isActive={option.locale === activeLocale}
                  onSelect={handleSelect}
                />
              </div>
            ))}
          </div>
        ))}
      </div>
    </MobileSheet>
  );
};

export default MobileLanguageMenu;
