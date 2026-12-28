export enum TelemetryEventType {
  UserMenuDrawerOpen = "user_menu_drawer_open",
  UserMenuDrawerClose = "user_menu_drawer_close",
  UserMenuItemClick = "user_menu_item_click",
  LanguageMenuOpen = "language_menu_open",
  LanguageMenuClose = "language_menu_close",
  LanguageSelect = "language_select",
  FunMenuOpen = "fun_menu_open",
  FunMenuClose = "fun_menu_close",
  FunMenuItemClick = "fun_menu_item_click",
  FunMenuPopupOpen = "fun_menu_popup_open",
  FunMenuPopupClose = "fun_menu_popup_close",
  MobileNavigationCoverClick = "mobile_navigation_cover_click"
}

export enum TelemetryScreenNames {
  UserMenu = "user_menu",
  LanguageMenu = "language_menu",
  FunMenu = "fun_menu",
  MobileNavigation = "mobile_navigation"
}

export enum LanguageSwitcherSource {
  Header = "header",
  Footer = "footer",
  Sidebar = "sidebar"
}
