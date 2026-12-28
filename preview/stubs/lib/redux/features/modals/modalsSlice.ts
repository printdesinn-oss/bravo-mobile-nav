import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { closeFunMenuUnderOthers, openFunMenu } from "@/lib/redux/features/modals/singleMenu";
import type { LanguageSwitcherSource } from "@/lib/telemetry/enums";

const modalsSlice = createSlice({
  name: "modals",
  initialState: {
    isSideMenuOpen: false,
    isSearchModalOpen: false,
    isSidebarSearchOpen: false,
    isUserMenuOpen: false,
    isCustomerInboxOpen: false,
    isLogoutConfirmationOpen: false,
    isLanguageMenuOpen: false,
    languageMenuSource: null as LanguageSwitcherSource | null,
    isFunMenuOpen: false
  },
  reducers: {
    toggleSideMenu: (state) => {
      state.isSideMenuOpen = !state.isSideMenuOpen;
    },
    setSideMenuOpen: (state, action: PayloadAction<boolean>) => {
      state.isSideMenuOpen = action.payload;
    },
    toggleSearchModal: (state) => {
      state.isSearchModalOpen = !state.isSearchModalOpen;
    },
    openSidebarSearch: (state) => {
      state.isSidebarSearchOpen = true;
    },
    closeSidebarSearch: (state) => {
      state.isSidebarSearchOpen = false;
    },
    toggleSidebarSearch: (state) => {
      state.isSidebarSearchOpen = !state.isSidebarSearchOpen;
    },
    toggleUserMenu: (state) => {
      state.isUserMenuOpen = !state.isUserMenuOpen;
    },
    toggleCustomerInbox: (state) => {
      state.isCustomerInboxOpen = !state.isCustomerInboxOpen;
    },
    openLogoutConfirmation: (state) => {
      state.isLogoutConfirmationOpen = true;
    },
    toggleLanguageMenu: (state, action: PayloadAction<LanguageSwitcherSource>) => {
      state.isLanguageMenuOpen = !state.isLanguageMenuOpen;
      state.languageMenuSource = action.payload;
    },
    closeLanguageMenu: (state) => {
      state.isLanguageMenuOpen = false;
    },
    setFunMenuOpen: (state, action: PayloadAction<boolean>) => {
      if (action.payload) {
        openFunMenu(state);
      } else {
        state.isFunMenuOpen = false;
      }
    }
  },
  extraReducers: (builder) => {
    builder.addMatcher(({ type }) => type.startsWith("modals/"), closeFunMenuUnderOthers);
  }
});

export const {
  toggleSideMenu,
  setSideMenuOpen,
  toggleSearchModal,
  openSidebarSearch,
  closeSidebarSearch,
  toggleSidebarSearch,
  toggleUserMenu,
  toggleCustomerInbox,
  openLogoutConfirmation,
  toggleLanguageMenu,
  closeLanguageMenu,
  setFunMenuOpen
} = modalsSlice.actions;

export default modalsSlice.reducer;
