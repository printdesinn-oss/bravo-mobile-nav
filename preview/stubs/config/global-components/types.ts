import type { ToggleType } from "@/enums";
import type { TUploadedAsset } from "@/types/asset.types";
import type { TMobileNavigationV3Props } from "@/types/mobile-navigation.types";
import type { TTargetedConfig } from "../types/visibility-lists.types";

export type TStatusBlockLevelIcons = Partial<
  Record<"vip1" | "vip2" | "vip3" | "vip4" | "vip5" | "vip6", TUploadedAsset | null>
>;

type TNavigationItem = TTargetedConfig & {
  text: string;
  path: string;
  isActive: boolean;
  isAuthed: boolean;
  isButtonHidden: boolean;
  icon: TUploadedAsset | null;
  activeIcon: TUploadedAsset | null;
  toggleType: ToggleType;
};

export type TGlobalMobileNavigationProps = TMobileNavigationV3Props & {
  navigationItems?: TNavigationItem[];
  buttonName: string;
  editMode?: boolean;
  isUserLoggedIn: boolean;
};

type THeaderV2Settings = {
  isUserLoggedIn?: boolean;
  isLogoVisible?: boolean;
  logoImage?: TUploadedAsset | null;
  altText?: string;
  signUpButtonText?: string;
  signUpButtonHref?: string;
  menuToggleIcon?: TUploadedAsset | null;
  menuToggleOpenAriaLabel?: string;
  menuToggleCloseAriaLabel?: string;
  showLanguageSwitcher?: boolean;
  statusBlockSettings?: { levelIcons?: TStatusBlockLevelIcons };
};

type TSidebarItem = { label: string; path: string; icon: string };

type TSidebarV2Settings = {
  isMenuOpen?: boolean;
  search: {
    triggerLabel: string;
    triggerIcon: TUploadedAsset | null;
    isPreviewOpen?: boolean;
  };
  categoriesMenu: {
    title: string;
    shortcuts: TSidebarItem[];
    categories: { id: number; label: string; icon: string }[];
  };
  standardMenu: { title: string; items: TSidebarItem[] };
};

export type TGlobalUserMenuProps = {
  menuList?: {
    category: string;
    isAdminOnly: boolean;
    menuItems: { name: string; href: string; icon: TUploadedAsset }[];
  }[];
  verifiedText?: string;
  notVerifiedText?: string;
  linkName?: string;
  linkUrl?: string;
  copyIdButtonLabel?: string;
  logoutButtonName?: string;
  logoutButtonIcon?: TUploadedAsset | null;
};

export type TGlobalConfigData = {
  header?: { editMode?: boolean; HeaderV2?: THeaderV2Settings };
  sidebarMenu?: { editMode?: boolean; SidebarV2?: TSidebarV2Settings };
  mobileNavigation?: TGlobalMobileNavigationProps;
  userMenu?: TGlobalUserMenuProps;
};
