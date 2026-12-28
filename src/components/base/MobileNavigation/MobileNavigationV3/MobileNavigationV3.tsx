"use client";

import { MouseEvent, useCallback, useRef } from "react";
import clsx from "clsx";
import CardActionModal from "@/components/base/CardActionModal";
import FunMenu from "@/components/base/FunMenu";
import FunMenuAction from "@/components/base/FunMenu/components/FunMenuAction";
import { useSidebarVersion } from "@/components/base/Sidebar/hooks/useSidebarVersion";
import ImageWithFallback from "@/components/common/ImageWithFallback";
import { CardActionTypes, GlobalComponentKey } from "@/config/enums";
import { useIsGlobalComponentVisible } from "@/config/hooks/useIsGlobalComponentVisible";
import { useVisibilityCheck } from "@/config/hooks/useVisibilityCheck";
import { OpenAction, QueryParams, ToggleType } from "@/enums";
import { useCardActionModal } from "@/hooks/useCardActionModal";
import { getOpenAction } from "@/hooks/useCioLinkAction";
import { useIsPathActive } from "@/hooks/useIsPathActive";
import { useLoginUrl } from "@/hooks/useLoginUrl";
import { useUserDetails } from "@/hooks/useUserDetails";
import { useVersionViewport } from "@/hooks/useVersionViewport";
import { useChatwoot } from "@/lib/chatwoot/hooks/useChatwoot";
import { useCustomerInbox } from "@/lib/customerio/hooks/useCustomerInbox";
import {
  setFunMenuOpen,
  toggleCustomerInbox,
  toggleSearchModal,
  toggleSidebarSearch,
  toggleSideMenu
} from "@/lib/redux/features/modals/modalsSlice";
import {
  selectIsCustomerInboxOpen,
  selectIsFunMenuOpen,
  selectIsSearchModalOpen,
  selectIsSidebarSearchOpen,
  selectIsSideMenuOpen
} from "@/lib/redux/features/modals/selectors";
import { useAppDispatch, useAppSelector } from "@/lib/redux/hook";
import { TelemetryEventType, TelemetryScreenNames } from "@/lib/telemetry/enums";
import { useTelemetry } from "@/lib/telemetry/TelemetryProvider";
import { useGlobalConfig } from "@/providers/GlobalConfigProvider";
import type { TMobileNavigationCover } from "@/types/mobile-navigation.types";
import { toTestIdSlug } from "@/utils/toTestIdSlug";
import FunMenuCoin from "./components/FunMenuCoin";
import NavigationTab from "./components/NavigationTab";
import { useActivePill } from "./hooks/useActivePill";
import styles from "./mobile-navigation-v3.module.scss";

type TTab = {
  key: string;
  text: string;
  icon?: string;
  href?: string;
  count?: number;
  isActive: boolean;
  isExpanded?: boolean;
  testId: string;
  onClick: (event: MouseEvent<HTMLElement>) => void;
};

const MobileNavigationV3 = () => {
  const dispatch = useAppDispatch();
  const barRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);
  const { trackEvent } = useTelemetry();
  const { isUserLoggedIn, isLoading } = useUserDetails();
  const { unopenedCount } = useCustomerInbox();
  const { open: openChat } = useChatwoot();
  const { isPathActive } = useIsPathActive();
  const { isSidebarV1 } = useSidebarVersion();
  const { mobileNavigation } = useGlobalConfig();
  const checkVisibility = useVisibilityCheck();
  const isInboxVisible = useIsGlobalComponentVisible(GlobalComponentKey.CustomerInbox);

  const isMenuOpen = useAppSelector(selectIsSideMenuOpen);
  const isSearchModalOpen = useAppSelector(selectIsSearchModalOpen);
  const isSidebarSearchOpen = useAppSelector(selectIsSidebarSearchOpen);
  const isInboxOpen = useAppSelector(selectIsCustomerInboxOpen);
  const isFunMenuStateOpen = useAppSelector(selectIsFunMenuOpen);

  const { navigationItems = [], buttonName, MobileNavigationV3: settings } = mobileNavigation || {};
  const { cover, funMenu, signInIcon } = settings || {};
  const isEditMode = !!mobileNavigation?.editMode;
  const { isMobileRendered } = useVersionViewport(isEditMode);
  const isAuthorized = isEditMode ? !!mobileNavigation?.isUserLoggedIn : isUserLoggedIn;
  const loginUrl = useLoginUrl({ isAuthenticated: isUserLoggedIn });
  const isSearchOpen = isSidebarV1 ? isSearchModalOpen : isSidebarSearchOpen;
  const isFunMenuVisible = !!funMenu && !funMenu.isHidden;
  const isFunMenuOpen = isFunMenuVisible && (isEditMode ? funMenu.isPreviewOpen : isFunMenuStateOpen);

  const closeFunMenu = useCallback(() => {
    dispatch(setFunMenuOpen(false));
  }, [dispatch]);

  const {
    isModalVisible,
    modalData,
    openModal,
    closeModal: closeCoverModal
  } = useCardActionModal<TMobileNavigationCover>({
    cards: cover ? [cover] : []
  });

  const handleCoverClick = (event: MouseEvent<HTMLElement>) => {
    const { type, url } = cover?.actionTypeSettings || {};

    void trackEvent({
      eventType: TelemetryEventType.MobileNavigationCoverClick,
      screenName: TelemetryScreenNames.MobileNavigation,
      clientX: event.clientX,
      clientY: event.clientY,
      properties: { name: cover?.label, actionType: type, url }
    });
    closeFunMenu();

    if (cover && type === CardActionTypes.Modal) {
      openModal(cover);
    }
  };

  const handleCoinClick = () => {
    if (!isEditMode) {
      dispatch(setFunMenuOpen(!isFunMenuOpen));
    }
  };

  // Same rules as MobileNavigationItem of V1: a press also closes whatever menu is open.
  const handleToggle = (toggleType?: ToggleType) => {
    closeFunMenu();

    if (toggleType === ToggleType.Menu || isMenuOpen) {
      dispatch(toggleSideMenu());
    }

    if (toggleType === ToggleType.Search || isSearchOpen) {
      dispatch(isSidebarV1 ? toggleSearchModal() : toggleSidebarSearch());
    }
  };

  const tabs: TTab[] = navigationItems
    .filter(({ lists, isAuthed, isButtonHidden }) => {
      const isHiddenFromGuest = isAuthed && !isAuthorized;

      return !isButtonHidden && !isHiddenFromGuest && (isEditMode || checkVisibility(lists));
    })
    .filter(({ path }) => getOpenAction(path) !== OpenAction.Inbox || isInboxVisible)
    .map(({ text, path, icon, activeIcon, isActive: isMarkedActive, toggleType }, index) => {
      const openAction = getOpenAction(path);
      const isMenuToggle = toggleType === ToggleType.Menu;
      const isOpenedByTab =
        (isMenuToggle && isMenuOpen) ||
        (toggleType === ToggleType.Search && isSearchOpen) ||
        (openAction === OpenAction.Inbox && isInboxOpen);
      const isRouteActive = !!path && !openAction && isPathActive(path, QueryParams.CategoryId);
      const isActive = isMarkedActive || isRouteActive || isOpenedByTab;
      const testIdSuffix = path ? toTestIdSlug(path) || "home" : (toggleType ?? toTestIdSlug(text));

      return {
        key: `${text}-${index}`,
        text,
        icon: (isActive && activeIcon?.previewUrl) || icon?.previewUrl,
        href: openAction ? undefined : path || undefined,
        count: openAction === OpenAction.Inbox && isAuthorized ? unopenedCount : undefined,
        isActive,
        isExpanded: isMenuToggle ? isMenuOpen : undefined,
        testId: `mobile-navigation-item-${testIdSuffix}`,
        onClick: () => {
          handleToggle(toggleType);

          if (openAction === OpenAction.Inbox) {
            dispatch(toggleCustomerInbox());
          }

          if (openAction === OpenAction.Chat) {
            openChat();
          }
        }
      };
    });

  if (!isAuthorized && (!isLoading || isEditMode)) {
    tabs.push({
      key: "sign-in",
      text: buttonName || "",
      icon: signInIcon?.previewUrl,
      href: loginUrl,
      isActive: false,
      testId: "mobile-navigation-login-button",
      onClick: () => handleToggle()
    });
  }

  useActivePill({
    barRef,
    pillRef,
    activeKey: `${isMobileRendered}:${tabs.length}:${tabs.find(({ isActive }) => isActive)?.key ?? ""}`
  });

  if (!isMobileRendered) {
    return null;
  }

  return (
    <div
      className={clsx(styles["mobile-navigation"], {
        [styles["mobile-navigation--edit-mode"]]: isEditMode,
        [styles["mobile-navigation--raised"]]: isFunMenuOpen
      })}
      data-mobile-navigation-v3
    >
      {isFunMenuVisible && (
        <FunMenu
          config={funMenu}
          isOpen={isFunMenuOpen}
          isAuthorized={isAuthorized}
          isEditMode={isEditMode}
          onClose={closeFunMenu}
        />
      )}
      <nav
        className={styles["mobile-navigation__row"]}
        data-testid="mobile-navigation"
      >
        {cover && !cover.isHidden && cover.image?.previewUrl && (
          <FunMenuAction
            className={styles["mobile-navigation__cover"]}
            action={cover.actionTypeSettings}
            label={cover.label}
            onAction={handleCoverClick}
            testId="mobile-navigation-cover"
          >
            <ImageWithFallback
              src={cover.image.previewUrl}
              srcset={cover.image.srcset}
              alt=""
              width={128}
              height={128}
            />
          </FunMenuAction>
        )}
        <div
          ref={barRef}
          className={styles["mobile-navigation__bar"]}
        >
          <span
            ref={pillRef}
            className={styles["mobile-navigation__pill"]}
          />
          {tabs.map(({ key, ...tab }) => (
            <NavigationTab
              key={key}
              {...tab}
            />
          ))}
        </div>
        {isFunMenuVisible && (
          <FunMenuCoin
            config={funMenu}
            isOpen={isFunMenuOpen}
            onClick={handleCoinClick}
          />
        )}
      </nav>
      <CardActionModal
        isOpen={isModalVisible}
        onClose={closeCoverModal}
        testId="mobile-navigation-cover-modal"
        {...modalData}
      />
    </div>
  );
};

export default MobileNavigationV3;
