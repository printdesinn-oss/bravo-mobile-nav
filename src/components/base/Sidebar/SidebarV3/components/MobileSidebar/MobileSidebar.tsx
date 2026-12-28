import { useCallback, useEffect, useRef } from "react";
import { CloseIcon } from "@/assets/icons/CloseIcon";
import HeaderLogo from "@/components/base/Header/HeaderV2/components/HeaderLogo";
import { LanguageTrigger } from "@/components/base/LanguageSwitcher";
import AccentMenu from "@/components/base/Sidebar/SidebarV2/components/AccentMenu";
import CategoriesMenu from "@/components/base/Sidebar/SidebarV2/components/CategoriesMenu";
import SidebarFooter from "@/components/base/Sidebar/SidebarV2/components/SidebarFooter";
import SidebarSearchModal from "@/components/base/Sidebar/SidebarV2/components/SidebarSearch/components/SidebarSearchModal";
import SidebarSearchTrigger from "@/components/base/Sidebar/SidebarV2/components/SidebarSearch/components/SidebarSearchTrigger";
import StandardMenu from "@/components/base/Sidebar/SidebarV2/components/StandardMenu";
import { useSidebarAuthedUser } from "@/components/base/Sidebar/SidebarV2/hooks/useSidebarAuthedUser";
import { isSidebarNodeVisible } from "@/components/base/Sidebar/SidebarV2/utils/isSidebarNodeVisible";
import MobileSheet from "@/components/common/MobileSheet";
import { MobileSheetSide } from "@/enums/mobile-nav.enums";
import { ComponentThemeTypes, useThemeStyles } from "@/hooks/useThemeStyles";
import { usePathname } from "@/i18n/routing";
import { closeSidebarSearch, openSidebarSearch, setSideMenuOpen } from "@/lib/redux/features/modals/modalsSlice";
import { selectIsSidebarSearchOpen, selectIsSideMenuOpen } from "@/lib/redux/features/modals/selectors";
import { useAppDispatch, useAppSelector } from "@/lib/redux/hook";
import { LanguageSwitcherSource } from "@/lib/telemetry/enums";
import { useGlobalConfig } from "@/providers/GlobalConfigProvider";
import styles from "./mobile-sidebar.module.scss";

const MobileSidebar = () => {
  const dispatch = useAppDispatch();
  const pathname = usePathname();
  const previousPathnameRef = useRef(pathname);
  const isMenuOpen = useAppSelector(selectIsSideMenuOpen);
  const isSearchStateOpen = useAppSelector(selectIsSidebarSearchOpen);
  const isAuthedUser = useSidebarAuthedUser();
  const themeStyles = useThemeStyles(ComponentThemeTypes.Sidebar);
  const { header, sidebarMenu } = useGlobalConfig();

  const { isMenuOpen: isPreviewOpen, search } = sidebarMenu?.SidebarV2 || {};
  const { menuToggleCloseAriaLabel, showLanguageSwitcher } = header?.HeaderV2 || {};
  const isEditMode = !!sidebarMenu?.editMode;
  const isOpen = isEditMode ? !!isPreviewOpen : isMenuOpen;
  const isSearchOpen = isEditMode ? !!search?.isPreviewOpen : isSearchStateOpen;
  const isSearchVisible = !!search && isSidebarNodeVisible(search, isAuthedUser);

  const closeMenu = useCallback(() => {
    dispatch(setSideMenuOpen(false));
  }, [dispatch]);

  useEffect(() => {
    if (previousPathnameRef.current !== pathname) {
      previousPathnameRef.current = pathname;

      if (!isEditMode) {
        closeMenu();
      }
    }
  }, [pathname, isEditMode, closeMenu]);

  useEffect(() => {
    if (isSearchOpen && !isEditMode) {
      closeMenu();
    }
  }, [isSearchOpen, isEditMode, closeMenu]);

  return (
    <>
      <MobileSheet
        isOpen={isOpen}
        onClose={closeMenu}
        side={MobileSheetSide.Left}
        label="menu"
        isInline={isEditMode}
        className={styles["mobile-sidebar"]}
        testId="sidebar"
      >
        <div className={styles["mobile-sidebar__head"]}>
          <button
            type="button"
            className={styles["mobile-sidebar__close"]}
            aria-label={menuToggleCloseAriaLabel}
            onClick={closeMenu}
            data-testid="sidebar-close-button"
            data-motion="close"
          >
            <CloseIcon />
          </button>
          <HeaderLogo className={styles["mobile-sidebar__logo"]} />
          {showLanguageSwitcher !== false && (
            <div
              className={styles["mobile-sidebar__language"]}
              // In the same event as the language sheet: one replaces the other with the page frozen all the time.
              onClick={isEditMode ? undefined : closeMenu}
            >
              <LanguageTrigger source={LanguageSwitcherSource.Sidebar} />
            </div>
          )}
        </div>
        <div
          className={styles["mobile-sidebar__scroll"]}
          style={themeStyles}
          data-sheet-scroll
        >
          {isSearchVisible && (
            <div
              className={styles["mobile-sidebar__search"]}
              data-motion="step"
            >
              <SidebarSearchTrigger
                label={search.triggerLabel}
                icon={search.triggerIcon}
                onClick={() => dispatch(openSidebarSearch())}
              />
            </div>
          )}
          <div data-motion="step">
            <AccentMenu />
          </div>
          <div
            className={styles["mobile-sidebar__categories"]}
            data-motion="step"
          >
            <CategoriesMenu />
          </div>
          <div data-motion="step">
            <StandardMenu />
          </div>
        </div>
        <SidebarFooter />
      </MobileSheet>
      {/* Stays mounted with the drawer closed: the bottom menu opens the search too. */}
      {isSearchVisible && (
        <SidebarSearchModal
          isOpen={isSearchOpen}
          search={search}
          isAuthedUser={isAuthedUser}
          onClose={() => dispatch(closeSidebarSearch())}
        />
      )}
    </>
  );
};

export default MobileSidebar;
