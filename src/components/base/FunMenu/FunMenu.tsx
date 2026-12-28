"use client";

import { MouseEvent, useCallback, useEffect, useRef, useState } from "react";
import CardActionModal from "@/components/base/CardActionModal";
import Button from "@/components/common/Button";
import MobileSheet from "@/components/common/MobileSheet";
import { CardActionTypes } from "@/config/enums";
import { useVisibilityCheck } from "@/config/hooks/useVisibilityCheck";
import { ButtonHierarchy, ButtonRenderAs, ButtonSize, ButtonTone, Paths } from "@/enums";
import { MobileSheetSide } from "@/enums/mobile-nav.enums";
import { useCardActionModal } from "@/hooks/useCardActionModal";
import { useLoginUrl } from "@/hooks/useLoginUrl";
import { usePathname } from "@/i18n/routing";
import { TelemetryEventType, TelemetryScreenNames } from "@/lib/telemetry/enums";
import { useTelemetry } from "@/lib/telemetry/TelemetryProvider";
import { useTrackTelemetryPopupView } from "@/lib/telemetry/useTrackTelemetryPopupView";
import type { TCardWithAction } from "@/types/card-action.types";
import type { TFunMenuConfig } from "@/types/mobile-navigation.types";
import { getReturningGuest, maskEmail, TReturningGuest } from "@/utils/returningGuest";
import FunMenuLevelCard from "./components/FunMenuLevelCard";
import FunMenuRow from "./components/FunMenuRow";
import NewEventWatcher from "./components/NewEventWatcher";
import styles from "./fun-menu.module.scss";
import { resolveRows, TFunMenuVisitor } from "./helpers";
import { hubMotion } from "./hubMotion";

type TFunMenuProps = {
  config: TFunMenuConfig;
  isOpen: boolean;
  isAuthorized: boolean;
  isEditMode?: boolean;
  onClose: VoidFunction;
  onNewEvent: VoidFunction;
};

const PREVIEW_GUEST: TReturningGuest = { email: "player@example.com", firstName: "Alex" };

const FunMenu = ({ config, isOpen, isAuthorized, isEditMode = false, onClose, onNewEvent }: TFunMenuProps) => {
  const { trackEvent } = useTelemetry();
  const pathname = usePathname();
  const previousPathnameRef = useRef(pathname);
  const checkVisibility = useVisibilityCheck();
  const loginUrl = useLoginUrl({ isAuthenticated: isAuthorized });
  const [savedGuest, setSavedGuest] = useState<TReturningGuest | null>(null);

  const { rows, levelCard, notice, signUp } = config;
  const previewGuest = config.isPreviewReturningGuest ? PREVIEW_GUEST : null;
  const returningGuest = isEditMode ? previewGuest : savedGuest;
  const visitor: TFunMenuVisitor = {
    isAuthorized,
    isReturningGuest: !!returningGuest
  };
  const maskedEmail = returningGuest?.email ? maskEmail(returningGuest.email) : "";

  useEffect(() => {
    setSavedGuest(isAuthorized ? null : getReturningGuest());
  }, [isAuthorized, isOpen]);

  useEffect(() => {
    if (previousPathnameRef.current !== pathname) {
      previousPathnameRef.current = pathname;
      onClose();
    }
  }, [pathname, onClose]);

  useTrackTelemetryPopupView({
    isOpen: isOpen && !isEditMode,
    openEvent: TelemetryEventType.FunMenuOpen,
    closeEvent: TelemetryEventType.FunMenuClose,
    screenName: TelemetryScreenNames.FunMenu
  });

  const visibleRows = resolveRows({
    rows,
    visitor,
    guestUrl: returningGuest ? loginUrl : signUp?.url || Paths.SignUp,
    isTargeted: (lists) => isEditMode || checkVisibility(lists)
  });

  const notificationSources = new Set(
    visibleRows.flatMap(({ icons, cards }) => [...icons, ...cards].map(({ notification }) => notification))
  );

  const trackPopup = useCallback(
    (eventType: TelemetryEventType) => void trackEvent({ eventType, screenName: TelemetryScreenNames.FunMenu }),
    [trackEvent]
  );
  const handleModalOpen = useCallback(() => trackPopup(TelemetryEventType.FunMenuPopupOpen), [trackPopup]);
  const handleModalClose = useCallback(() => trackPopup(TelemetryEventType.FunMenuPopupClose), [trackPopup]);

  const { isModalVisible, modalData, openModal, closeModal } = useCardActionModal<TCardWithAction>({
    cards: visibleRows.flatMap(({ icons, cards, banners }) => [...icons, ...cards, ...banners]),
    onOpen: handleModalOpen,
    onClose: handleModalClose
  });

  const createActionHandler = (name: string, card?: TCardWithAction) => (event: MouseEvent<HTMLElement>) => {
    const { type, url } = card?.actionTypeSettings || {};

    void trackEvent({
      eventType: TelemetryEventType.FunMenuItemClick,
      screenName: TelemetryScreenNames.FunMenu,
      clientX: event.clientX,
      clientY: event.clientY,
      properties: { name, actionType: type, url }
    });
    onClose();

    if (card && type === CardActionTypes.Modal) {
      openModal(card);
    }
  };

  const isNoticeVisible = visitor.isReturningGuest && !isAuthorized && notice && !notice.isHidden;
  const isSignUpVisible = !visitor.isReturningGuest && !isAuthorized && signUp && !signUp.isHidden;

  return (
    <>
      {isAuthorized &&
        !isEditMode &&
        [...notificationSources].map((source) => (
          <NewEventWatcher
            key={source}
            source={source}
            onNewEvent={onNewEvent}
          />
        ))}
      <MobileSheet
        isOpen={isOpen}
        onClose={onClose}
        side={MobileSheetSide.Floating}
        label={config.title}
        motion={hubMotion}
        isModal={false}
        isInline={isEditMode}
        className={styles["fun-menu"]}
        testId="fun-menu"
      >
        <div
          className={styles["fun-menu__scroll"]}
          data-sheet-scroll
        >
          <div
            className={styles["fun-menu__head"]}
            data-motion="step"
          >
            <h2 className={styles["fun-menu__title"]}>{config.title}</h2>
            <p className={styles["fun-menu__description"]}>{config.description}</p>
          </div>

          {isAuthorized && levelCard && !levelCard.isHidden && (
            <FunMenuLevelCard
              className={styles["fun-menu__block"]}
              settings={levelCard}
              isEditMode={isEditMode}
              onAction={createActionHandler(levelCard.buttonText)}
            />
          )}

          {visibleRows.map((row, index) => (
            <FunMenuRow
              key={index}
              className={styles["fun-menu__block"]}
              row={row}
              isFirst={index === 0}
              isOpen={isOpen}
              isAuthorized={isAuthorized}
              isEditMode={isEditMode}
              createActionHandler={(node) => createActionHandler(node.name, node)}
            />
          ))}

          {isNoticeVisible && (
            <div
              className={styles["fun-menu__block"]}
              data-motion="step"
            >
              <div
                className={styles["fun-menu__notice"]}
                data-testid="fun-menu-notice"
              >
                <div className={styles["fun-menu__notice-body"]}>
                  <strong className={styles["fun-menu__notice-title"]}>
                    {returningGuest?.firstName && notice.titleWithName
                      ? notice.titleWithName.replace("{name}", returningGuest.firstName)
                      : notice.title}
                  </strong>
                  <p className={styles["fun-menu__notice-text"]}>
                    {maskedEmail ? notice.textWithEmail.replace("{email}", maskedEmail) : notice.text}
                  </p>
                </div>
                <Button
                  as={ButtonRenderAs.Link}
                  href={loginUrl}
                  hierarchy={ButtonHierarchy.Primary}
                  tone={ButtonTone.Brand}
                  size={ButtonSize.Small}
                  className={styles["fun-menu__notice-button"]}
                  onClick={createActionHandler(notice.buttonText)}
                  data-testid="fun-menu-sign-in"
                >
                  {notice.buttonText}
                </Button>
              </div>
            </div>
          )}

          {isSignUpVisible && (
            <div
              className={styles["fun-menu__block"]}
              data-motion="step"
            >
              <Button
                as={ButtonRenderAs.Link}
                href={signUp.url || Paths.SignUp}
                hierarchy={ButtonHierarchy.Primary}
                tone={ButtonTone.Brand}
                size={ButtonSize.Medium}
                onClick={createActionHandler(signUp.text)}
                data-testid="fun-menu-sign-up"
              >
                {signUp.text}
              </Button>
            </div>
          )}
        </div>
      </MobileSheet>
      <CardActionModal
        isOpen={isModalVisible}
        onClose={closeModal}
        testId="fun-menu-modal"
        {...modalData}
      />
    </>
  );
};

export default FunMenu;
