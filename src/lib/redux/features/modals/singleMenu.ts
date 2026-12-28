const MENUS = [
  "isSideMenuOpen",
  "isSearchModalOpen",
  "isSidebarSearchOpen",
  "isUserMenuOpen",
  "isCustomerInboxOpen",
  "isLanguageMenuOpen"
] as const;

const DIALOGS = [
  "isConfirmationModalOpen",
  "isDepositDrawerOpen",
  "isLogoutConfirmationOpen",
  "isLuckyPopupOpen"
] as const;

type TMenusState = Record<(typeof MENUS)[number] | "isFunMenuOpen", boolean> &
  Partial<Record<(typeof DIALOGS)[number], boolean>>;

/**
 * One menu at a time. The header and the bottom menu stay usable over the open Fun menu, so it is the one that can meet
 * another menu. The rule lives in the state: both change in one render, and the page stays dark and frozen between them.
 */
export const openFunMenu = (state: TMenusState): void => {
  MENUS.forEach((menu) => {
    state[menu] = false;
  });
  state.isFunMenuOpen = true;
};

/** Run after every action of the slice: whatever has opened, the Fun menu gives way to it. */
export const closeFunMenuUnderOthers = (state: TMenusState): void => {
  if ([...MENUS, ...DIALOGS].some((key) => state[key])) {
    state.isFunMenuOpen = false;
  }
};
