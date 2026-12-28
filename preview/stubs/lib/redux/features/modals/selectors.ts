import type { RootState } from "@/lib/redux/store";

export const selectIsSideMenuOpen = (state: RootState) => state.modals.isSideMenuOpen;
export const selectIsSearchModalOpen = (state: RootState) => state.modals.isSearchModalOpen;
export const selectIsSidebarSearchOpen = (state: RootState) => state.modals.isSidebarSearchOpen;
export const selectIsUserMenuOpen = (state: RootState) => state.modals.isUserMenuOpen;
export const selectIsCustomerInboxOpen = (state: RootState) => state.modals.isCustomerInboxOpen;
export const selectIsLanguageMenuOpen = (state: RootState) => state.modals.isLanguageMenuOpen;
export const selectLanguageMenuSource = (state: RootState) => state.modals.languageMenuSource;
export const selectIsFunMenuOpen = (state: RootState) => state.modals.isFunMenuOpen;
