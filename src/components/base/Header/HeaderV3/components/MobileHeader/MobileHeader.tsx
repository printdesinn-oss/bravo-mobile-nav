import clsx from "clsx";
import HeaderActions from "@/components/base/Header/HeaderV2/components/HeaderActions";
import HeaderLogo from "@/components/base/Header/HeaderV2/components/HeaderLogo";
import MobileLanguageMenu from "@/components/base/MobileLanguageMenu";
import MobileUserMenu from "@/components/base/MobileUserMenu";
import ImageWithFallback from "@/components/common/ImageWithFallback";
import CustomerInbox from "@/components/widgets/CustomerInbox";
import { GlobalComponentKey } from "@/config/enums";
import { useIsGlobalComponentVisible } from "@/config/hooks/useIsGlobalComponentVisible";
import { ComponentThemeTypes, useThemeStyles } from "@/hooks/useThemeStyles";
import { useUserDetails } from "@/hooks/useUserDetails";
import { setFunMenuOpen, toggleSideMenu } from "@/lib/redux/features/modals/modalsSlice";
import { selectIsFunMenuOpen, selectIsSideMenuOpen } from "@/lib/redux/features/modals/selectors";
import { useAppDispatch, useAppSelector } from "@/lib/redux/hook";
import { useGlobalConfig } from "@/providers/GlobalConfigProvider";
import styles from "./mobile-header.module.scss";

const MENU_ICON_SIZE = 24;

const MobileHeader = () => {
  const dispatch = useAppDispatch();
  const { isUserLoggedIn, isLoading } = useUserDetails();
  const isSideMenuOpen = useAppSelector(selectIsSideMenuOpen);
  const isFunMenuOpen = useAppSelector(selectIsFunMenuOpen);
  const { header } = useGlobalConfig();
  const themeStyles = useThemeStyles(ComponentThemeTypes.Header);
  const isCustomerInboxVisible = useIsGlobalComponentVisible(GlobalComponentKey.CustomerInbox);

  const {
    isUserLoggedIn: isPreviewLoggedIn,
    menuToggleIcon,
    menuToggleOpenAriaLabel,
    menuToggleCloseAriaLabel
  } = header?.HeaderV2 || {};
  const isAuthorized = header?.editMode ? !!isPreviewLoggedIn : isUserLoggedIn;

  return (
    <header
      className={clsx(styles["mobile-header"], isFunMenuOpen && styles["mobile-header--raised"])}
      style={themeStyles}
      // The header lies over the scrim of the Fun menu: a press on any part of it is a press outside the menu.
      onClick={isFunMenuOpen ? () => dispatch(setFunMenuOpen(false)) : undefined}
      data-testid="header"
    >
      <div
        className={styles["mobile-header__main"]}
        data-testid="header-identity"
      >
        <button
          type="button"
          className={styles["mobile-header__menu"]}
          aria-label={isSideMenuOpen ? menuToggleCloseAriaLabel : menuToggleOpenAriaLabel}
          aria-expanded={isSideMenuOpen}
          onClick={() => dispatch(toggleSideMenu())}
          data-testid="header-menu-toggle-button"
        >
          <ImageWithFallback
            src={menuToggleIcon?.previewUrl || "/mobile-nav/menu.webp"}
            alt=""
            width={MENU_ICON_SIZE}
            height={MENU_ICON_SIZE}
          />
        </button>
        <HeaderLogo className={styles["mobile-header__logo"]} />
      </div>
      <div className={styles["mobile-header__actions"]}>
        <HeaderActions
          isUserLoggedIn={isAuthorized}
          isMobile
          isLoading={isLoading && !header?.editMode}
        />
        {isAuthorized && <MobileUserMenu />}
      </div>
      <MobileLanguageMenu />
      {isCustomerInboxVisible && <CustomerInbox />}
    </header>
  );
};

export default MobileHeader;
