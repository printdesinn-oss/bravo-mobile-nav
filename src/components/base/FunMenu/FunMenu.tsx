"use client";

import { MouseEvent, useCallback, useEffect, useRef, useState } from "react";
import clsx from "clsx";
import CardActionModal from "@/components/base/CardActionModal";
import Bage from "@/components/common/Bage";
import Button from "@/components/common/Button";
import ImageWithFallback from "@/components/common/ImageWithFallback";
import MobileSheet from "@/components/common/MobileSheet";
import { CardActionTypes } from "@/config/enums";
import { useVisibilityCheck } from "@/config/hooks/useVisibilityCheck";
import { ButtonHierarchy, ButtonRenderAs, ButtonSize, ButtonTone } from "@/enums";
import { FunMenuOfferPosition, MobileSheetSide } from "@/enums/mobile-nav.enums";
import { useCardActionModal } from "@/hooks/useCardActionModal";
import { useLoginUrl } from "@/hooks/useLoginUrl";
import { usePathname } from "@/i18n/routing";
import { TelemetryEventType, TelemetryScreenNames } from "@/lib/telemetry/enums";
import { useTelemetry } from "@/lib/telemetry/TelemetryProvider";
import { useTrackTelemetryPopupView } from "@/lib/telemetry/useTrackTelemetryPopupView";
import type { TCardWithAction } from "@/types/card-action.types";
import type { TFunMenuConfig, TFunMenuNode, TFunMenuOffer } from "@/types/mobile-navigation.types";
import { getReturningGuest, maskEmail, TReturningGuest } from "@/utils/returningGuest";
import { toTestIdSlug } from "@/utils/toTestIdSlug";
import FunMenuAction from "./components/FunMenuAction";
import FunMenuLevelCard from "./components/FunMenuLevelCard";
import TickerLabel from "./components/TickerLabel";
import styles from "./fun-menu.module.scss";
import { isAudienceMatched, TFunMenuVisitor } from "./helpers";
import { hubMotion } from "./hubMotion";

type TFunMenuProps = {
  config: TFunMenuConfig;
  isOpen: boolean;
  isAuthorized: boolean;
  isEditMode?: boolean;
  onClose: VoidFunction;
};

const PREVIEW_GUEST: TReturningGuest = { email: "player@example.com" };

const FunMenu = ({ config, isOpen, isAuthorized, isEditMode = false, onClose }: TFunMenuProps) => {
  const { trackEvent } = useTelemetry();
  const pathname = usePathname();
  const previousPathnameRef = useRef(pathname);
  const checkVisibility = useVisibilityCheck();
  const loginUrl = useLoginUrl({ isAuthenticated: isAuthorized });
  const [savedGuest, setSavedGuest] = useState<TReturningGuest | null>(null);

  const { sections = [], gameCards = [], offers = [], levelCard, notice, signUp } = config;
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

  const isNodeVisible = ({ audience, lists }: TFunMenuNode): boolean =>
    isAudienceMatched(audience, visitor) && (isEditMode || checkVisibility(lists));

  const visibleSections = sections
    .filter(({ audience }) => isAudienceMatched(audience, visitor))
    .map((section) => ({
      ...section,
      items: (section.items ?? []).filter(isNodeVisible)
    }))
    .filter(({ items }) => items.length > 0);
  const visibleGameCards = gameCards.filter(isNodeVisible);
  const visibleOffers = offers.filter((offer) => !!offer.image?.previewUrl && isNodeVisible(offer));

  const trackPopup = useCallback(
    (eventType: TelemetryEventType) => void trackEvent({ eventType, screenName: TelemetryScreenNames.FunMenu }),
    [trackEvent]
  );
  const handleModalOpen = useCallback(() => trackPopup(TelemetryEventType.FunMenuPopupOpen), [trackPopup]);
  const handleModalClose = useCallback(() => trackPopup(TelemetryEventType.FunMenuPopupClose), [trackPopup]);

  const modalCards: TCardWithAction[] = [
    ...visibleSections.flatMap(({ items }) => items),
    ...visibleGameCards,
    ...visibleOffers
  ];
  const { isModalVisible, modalData, openModal, closeModal } = useCardActionModal<TCardWithAction>({
    cards: modalCards,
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

  const renderOffers = (position: FunMenuOfferPosition) =>
    visibleOffers
      .filter((offer) => offer.position === position)
      .map((offer: TFunMenuOffer, index) => (
        <div
          key={`${offer.altText}-${index}`}
          data-motion="step"
        >
          <FunMenuAction
            className={clsx(styles["fun-menu__offer"], styles[`fun-menu__offer--${position}`])}
            action={offer.actionTypeSettings}
            label={offer.altText}
            onAction={createActionHandler(offer.altText, offer)}
            testId="fun-menu-offer"
          >
            <ImageWithFallback
              src={offer.image?.previewUrl ?? ""}
              srcset={offer.image?.srcset}
              alt=""
              width={624}
              height={240}
            />
          </FunMenuAction>
        </div>
      ));

  const isNoticeVisible = visitor.isReturningGuest && !isAuthorized && !notice?.isHidden;
  const isSignUpVisible = !visitor.isReturningGuest && !isAuthorized && !signUp?.isHidden;

  return (
    <>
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
              settings={levelCard}
              isEditMode={isEditMode}
              onAction={createActionHandler(levelCard.buttonText)}
            />
          )}

          {renderOffers(FunMenuOfferPosition.Top)}

          {visibleSections.map((section, sectionIndex) => (
            <div
              key={`${section.title}-${sectionIndex}`}
              className={clsx(
                styles["fun-menu__section"],
                section.items.length === 3 && styles["fun-menu__section--three"]
              )}
              role="group"
              aria-label={section.title}
            >
              {section.items.map((entry, index) => (
                <FunMenuAction
                  key={`${entry.label}-${index}`}
                  className={styles["fun-menu__entry"]}
                  action={entry.actionTypeSettings}
                  onAction={createActionHandler(entry.label, entry)}
                  testId={`fun-menu-entry-${toTestIdSlug(entry.label)}`}
                >
                  <span
                    className={styles["fun-menu__icon"]}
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
                    {entry.badge && (
                      <span
                        className={styles["fun-menu__bage"]}
                        data-motion="pop"
                      >
                        <Bage value={entry.badge} />
                      </span>
                    )}
                  </span>
                  <TickerLabel
                    text={entry.label}
                    isRunning={isOpen}
                  />
                </FunMenuAction>
              ))}
            </div>
          ))}

          {visibleGameCards.length > 0 && (
            <div
              className={styles["fun-menu__cards"]}
              data-motion="step"
            >
              {visibleGameCards.map((card, index) => (
                <FunMenuAction
                  key={`${card.title}-${index}`}
                  className={clsx(styles["fun-menu__card"], styles[`fun-menu__card--${card.tone}`])}
                  action={card.actionTypeSettings}
                  onAction={createActionHandler(card.title, card)}
                  testId={`fun-menu-card-${toTestIdSlug(card.title)}`}
                >
                  <span className={styles["fun-menu__card-title"]}>{card.title}</span>
                  {card.image?.previewUrl && (
                    <ImageWithFallback
                      className={styles["fun-menu__card-image"]}
                      src={card.image.previewUrl}
                      srcset={card.image.srcset}
                      alt=""
                      width={304}
                      height={176}
                    />
                  )}
                </FunMenuAction>
              ))}
            </div>
          )}

          {renderOffers(FunMenuOfferPosition.Bottom)}

          {isNoticeVisible && (
            <div
              className={styles["fun-menu__notice"]}
              data-motion="step"
              data-testid="fun-menu-notice"
            >
              <div className={styles["fun-menu__notice-body"]}>
                <strong className={styles["fun-menu__notice-title"]}>{notice.title}</strong>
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
          )}

          {isSignUpVisible && signUp && (
            <div data-motion="step">
              <Button
                as={ButtonRenderAs.Link}
                href={signUp.url}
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
