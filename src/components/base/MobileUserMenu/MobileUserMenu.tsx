"use client";

import { MouseEvent, useCallback } from "react";
import clsx from "clsx";
import { useSearchParams } from "next/navigation";
import { CloseIcon } from "@/assets/icons/CloseIcon";
import { CopyIcon } from "@/assets/icons/CopyIcon";
import { ProfileAccountVerifiedIcon } from "@/assets/icons/ProfileAccountVerifiedIcon";
import UserAvatar from "@/components/base/UserAvatar";
import Button from "@/components/common/Button";
import CopyButton from "@/components/common/CopyButton";
import ImageWithFallback from "@/components/common/ImageWithFallback";
import MobileSheet from "@/components/common/MobileSheet";
import { GlobalComponentKey } from "@/config/enums";
import { useIsGlobalComponentVisible } from "@/config/hooks/useIsGlobalComponentVisible";
import { ADMIN_UI_TAG, DEFAULT_COPY_PLAYER_ID_LABEL } from "@/constants";
import { AvatarSize, ButtonHierarchy, ButtonRenderAs, ButtonSize, ButtonTone, Paths } from "@/enums";
import { MobileSheetSide } from "@/enums/mobile-nav.enums";
import { useIsWideMobile } from "@/hooks/useIsWideMobile";
import { useUserDetails } from "@/hooks/useUserDetails";
import { Link, usePathname } from "@/i18n/routing";
import { openLogoutConfirmation, toggleUserMenu } from "@/lib/redux/features/modals/modalsSlice";
import { selectIsUserMenuOpen } from "@/lib/redux/features/modals/selectors";
import { selectUserdata } from "@/lib/redux/features/userDetails/selectors";
import { useAppDispatch, useAppSelector } from "@/lib/redux/hook";
import { TelemetryEventType, TelemetryScreenNames } from "@/lib/telemetry/enums";
import { useTelemetry } from "@/lib/telemetry/TelemetryProvider";
import { useTrackTelemetryPopupView } from "@/lib/telemetry/useTrackTelemetryPopupView";
import { useGlobalConfig } from "@/providers/GlobalConfigProvider";
import { toTestIdSlug } from "@/utils/toTestIdSlug";
import styles from "./mobile-user-menu.module.scss";

const ICON_SIZE = 20;

/** "Edit page" in the menu leads to the editor of the page that is open now. */
const getItemHref = (path: string, pathname: string, search: string): string => {
  if (path !== Paths.Edit) {
    return path;
  }

  const editPath = pathname === Paths.Base ? Paths.Edit : `${pathname}${Paths.Edit}`;

  return search ? `${editPath}?${search}` : editPath;
};

/** Avatar button of the V3 header with the account menu: bottom sheet on a phone, right drawer from 470px. */
const MobileUserMenu = () => {
  const dispatch = useAppDispatch();
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const isWide = useIsWideMobile();
  const isOpen = useAppSelector(selectIsUserMenuOpen);
  const user = useAppSelector(selectUserdata);
  const { tags } = useUserDetails();
  const { trackEvent } = useTelemetry();
  const { userMenu } = useGlobalConfig();
  const isVisible = useIsGlobalComponentVisible(GlobalComponentKey.UserMenu);

  const { id, email, firstName, lastName, account_verified_at: verifiedAt } = user || {};
  const {
    menuList = [],
    verifiedText,
    notVerifiedText,
    linkName,
    linkUrl,
    copyIdButtonLabel,
    logoutButtonName,
    logoutButtonIcon
  } = userMenu || {};
  const isVerified = !!verifiedAt;
  const isAdmin = !!tags?.includes(ADMIN_UI_TAG);
  const displayName = [firstName, lastName].filter(Boolean).join(" ") || email;
  const groups = menuList.filter(({ isAdminOnly }) => !isAdminOnly || isAdmin);

  useTrackTelemetryPopupView({
    isOpen,
    openEvent: TelemetryEventType.UserMenuDrawerOpen,
    closeEvent: TelemetryEventType.UserMenuDrawerClose,
    screenName: TelemetryScreenNames.UserMenu
  });

  const handleToggle = useCallback(() => {
    dispatch(toggleUserMenu());
  }, [dispatch]);

  const createItemClickHandler = (path: string, name: string) => (event: MouseEvent<HTMLElement>) => {
    void trackEvent({
      eventType: TelemetryEventType.UserMenuItemClick,
      screenName: TelemetryScreenNames.UserMenu,
      clientX: event.clientX,
      clientY: event.clientY,
      properties: { path, name }
    });
    handleToggle();
  };

  if (!isVisible) {
    return null;
  }

  const playerId = (
    <span
      className={styles["user-menu__id"]}
      data-testid="user-menu-header-id"
    >
      {isWide ? `Id-${id}` : `ID ${id}`}
      <CopyButton
        copyData={id}
        ariaLabel={copyIdButtonLabel?.trim() || DEFAULT_COPY_PLAYER_ID_LABEL}
      >
        <CopyIcon />
      </CopyButton>
    </span>
  );

  const phoneVerification = !isVerified && linkUrl && (
    <Button
      as={ButtonRenderAs.Link}
      href={linkUrl}
      hierarchy={ButtonHierarchy.Outline}
      tone={ButtonTone.Brand}
      size={ButtonSize.Small}
      className={styles["user-menu__verify-button"]}
      onClick={handleToggle}
      data-testid="user-menu-header-verify-link"
    >
      {linkName}
    </Button>
  );

  const drawerVerification = isVerified ? (
    <span
      className={clsx(styles["user-menu__status"], styles["user-menu__status--verified"])}
      data-testid="verified"
    >
      {verifiedText}
      <ProfileAccountVerifiedIcon />
    </span>
  ) : (
    <span
      className={styles["user-menu__status"]}
      data-testid="not-verified"
    >
      {notVerifiedText}
      {linkUrl && (
        <Link
          href={linkUrl}
          className={styles["user-menu__verify-link"]}
          onClick={handleToggle}
          data-testid="user-menu-header-verify-link"
        >
          {linkName}
        </Link>
      )}
    </span>
  );

  return (
    <>
      <button
        type="button"
        className={styles["user-menu__trigger"]}
        aria-label="open-user-menu"
        aria-expanded={isOpen}
        onClick={handleToggle}
        data-testid="user-menu-button"
      >
        <UserAvatar
          size={AvatarSize.Medium}
          alt=""
        />
      </button>
      <MobileSheet
        isOpen={isOpen}
        onClose={handleToggle}
        side={isWide ? MobileSheetSide.Right : MobileSheetSide.Bottom}
        label="user menu"
        hasHandle={!isWide}
        className={clsx(styles["user-menu"], isWide && styles["user-menu--drawer"])}
        testId="user-menu-drawer"
      >
        <div
          className={styles["user-menu__header"]}
          data-testid="user-menu-header"
        >
          <div className={styles["user-menu__avatar"]}>
            <UserAvatar
              size={isWide ? AvatarSize.Large : AvatarSize.Medium}
              alt=""
              borderShadow={isWide}
            />
            {!isVerified && !isWide && <span className={styles["user-menu__dot"]} />}
          </div>
          <div className={styles["user-menu__info"]}>
            <p
              className={styles["user-menu__name"]}
              data-testid="user-menu-header-name"
            >
              {displayName}
            </p>
            {playerId}
            {isWide && drawerVerification}
          </div>
          {!isWide && phoneVerification}
          {isWide && (
            <button
              type="button"
              className={styles["user-menu__close"]}
              aria-label="close"
              onClick={handleToggle}
              data-testid="close-button"
              data-motion="close"
            >
              <CloseIcon />
            </button>
          )}
        </div>
        <div
          className={styles["user-menu__list"]}
          data-sheet-scroll
          data-testid="user-menu-list"
        >
          {groups.map(({ category, menuItems }, groupIndex) => (
            <ul
              key={category || groupIndex}
              className={styles["user-menu__group"]}
              aria-label={category || undefined}
            >
              {isWide && category && (
                <li
                  className={styles["user-menu__category"]}
                  data-motion="step"
                  aria-hidden
                >
                  {category}
                </li>
              )}
              {menuItems?.map(({ name, icon, href }) => {
                const isVerificationItem = href === Paths.MyAccountVerification;

                return (
                  <li
                    key={name}
                    data-motion="step"
                    data-testid={`user-menu-item-${toTestIdSlug(name)}`}
                  >
                    <Link
                      href={getItemHref(href, pathname, search)}
                      className={clsx(
                        styles["user-menu__item"],
                        pathname === href && styles["user-menu__item--active"]
                      )}
                      aria-current={pathname === href ? "page" : undefined}
                      onClick={createItemClickHandler(href, name)}
                      data-testid="user-menu-item-link"
                    >
                      <span className={styles["user-menu__icon"]}>
                        {icon?.previewUrl && (
                          <ImageWithFallback
                            src={icon.previewUrl}
                            alt=""
                            width={ICON_SIZE}
                            height={ICON_SIZE}
                          />
                        )}
                      </span>
                      <span className={styles["user-menu__label"]}>{name}</span>
                      {isVerificationItem && isVerified && isWide && <ProfileAccountVerifiedIcon />}
                      {isVerificationItem && !isVerified && (
                        <ImageWithFallback
                          src="/mobile-nav/caution.webp"
                          alt={notVerifiedText || ""}
                          width={ICON_SIZE}
                          height={ICON_SIZE}
                        />
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          ))}
          <div
            className={styles["user-menu__group"]}
            data-motion="step"
            data-testid="user-menu-logout-item"
          >
            <button
              type="button"
              className={styles["user-menu__item"]}
              onClick={() => dispatch(openLogoutConfirmation())}
              data-testid="logout-button"
            >
              <span className={styles["user-menu__icon"]}>
                {logoutButtonIcon?.previewUrl && (
                  <ImageWithFallback
                    src={logoutButtonIcon.previewUrl}
                    alt=""
                    width={ICON_SIZE}
                    height={ICON_SIZE}
                  />
                )}
              </span>
              <span className={styles["user-menu__label"]}>{logoutButtonName}</span>
            </button>
          </div>
        </div>
      </MobileSheet>
    </>
  );
};

export default MobileUserMenu;
