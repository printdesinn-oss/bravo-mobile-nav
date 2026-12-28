import { MOBILE_NAVIGATION_V3_DEFAULTS } from "@/config/global-components/GlobalMobileNavigationV3";
import type { TGlobalConfigData } from "@/config/global-components/types";
import { Paths, ToggleType } from "@/enums";
import { MobileNavigationVersion } from "@/enums/mobile-nav.enums";
import { ALL_ROWS, withInboxBadge } from "./rows";

/** An invented player. */
export const PREVIEW_USER = {
  id: 100001,
  email: "player@example.com",
  firstName: "Alex",
  lastName: "Sample",
  account_verified_at: null
};

type TPreviewOptions = {
  isEditMode: boolean;
  hasOpenPreview: boolean;
  isPlayer: boolean;
  hasAllRows: boolean;
};

const asset = (name: string) => ({
  originalName: name,
  previewUrl: `/preview/${name}.webp`,
  srcset: []
});
const tab = (text: string, icon: string, path: string, isAuthed = false) => ({
  text,
  path,
  icon: asset(icon),
  activeIcon: null,
  isActive: false,
  isAuthed,
  isButtonHidden: false,
  toggleType: ToggleType.Route
});
const item = (label: string, icon: string, path: string) => ({
  label,
  path,
  icon: `/preview/${icon}.webp`
});
const accountItem = (name: string, icon: string, href: string) => ({
  name,
  href,
  icon: asset(icon)
});
const CATEGORIES = ["Popular", "New Games", "Bonus Buy", "Live Casino", "Crash Games", "Table Games"];

const LEVEL_ICONS = Object.fromEntries(
  [1, 2, 3, 4, 5, 6].map((level) => [
    `vip${level}`,
    { originalName: `vip-${level}`, previewUrl: `/preview/vip-${level}.webp`, srcset: [] }
  ])
);

export const createPreviewConfig = ({
  isEditMode,
  hasOpenPreview,
  isPlayer,
  hasAllRows
}: TPreviewOptions): TGlobalConfigData => {
  const { funMenu } = MOBILE_NAVIGATION_V3_DEFAULTS;

  return {
    header: {
      editMode: isEditMode,
      HeaderV2: {
        statusBlockSettings: { levelIcons: LEVEL_ICONS },
        isUserLoggedIn: isPlayer,
        isLogoVisible: true,
        logoImage: asset("logo"),
        altText: "Bravo",
        signUpButtonText: "Sign Up",
        signUpButtonHref: Paths.SignUp,
        menuToggleOpenAriaLabel: "Open menu",
        menuToggleCloseAriaLabel: "Close menu"
      }
    },
    sidebarMenu: {
      editMode: isEditMode,
      SidebarV2: {
        isMenuOpen: false,
        search: {
          triggerLabel: "Search games",
          triggerIcon: asset("s-search")
        },
        categoriesMenu: {
          title: "Categories",
          shortcuts: [item("Recent", "s-recent", "/recent"), item("Favorites", "s-fav", "/favorites")],
          categories: CATEGORIES.map((label, index) => ({
            id: index,
            label,
            icon: `/preview/cat${index + 1}.webp`
          }))
        },
        standardMenu: {
          title: "Info center",
          items: [
            item("Info Center", "s-info", "/info-center"),
            item("Providers", "s-prov", "/suppliers"),
            item("FAQ", "s-faq", "/faq")
          ]
        }
      }
    },
    mobileNavigation: {
      version: MobileNavigationVersion.V3,
      editMode: isEditMode,
      isUserLoggedIn: isPlayer,
      buttonName: "Sign in",
      navigationItems: [
        tab("Slots", "i-slots", "/"),
        tab(hasAllRows ? "Promotions and offers" : "Promos", "i-promos", "/promotions"),
        isPlayer ? tab("Inbox", "i-inbox", "?open=inbox", true) : tab("Live", "i-live", "/live")
      ],
      MobileNavigationV3: {
        ...MOBILE_NAVIGATION_V3_DEFAULTS,
        funMenu: {
          ...funMenu,
          isPreviewOpen: hasOpenPreview,
          rows: hasAllRows ? ALL_ROWS : withInboxBadge(funMenu.rows)
        }
      }
    },
    userMenu: {
      verifiedText: "Verified",
      notVerifiedText: "Not verified",
      linkName: "Verify",
      linkUrl: Paths.MyAccountVerification,
      logoutButtonName: "Log Out",
      logoutButtonIcon: asset("a-out"),
      menuList: [
        {
          category: "Account",
          isAdminOnly: false,
          menuItems: [
            accountItem("My Profile", "a-profile", "/my/profile"),
            accountItem("Account Verification", "a-verif", Paths.MyAccountVerification),
            accountItem("Change Password", "a-pass", "/my/change-password"),
            accountItem("Responsible Gaming", "a-resp", "/my/responsible-gambling")
          ]
        },
        {
          category: "Finance",
          isAdminOnly: false,
          menuItems: [
            accountItem("Finance History", "a-fin", "/my/finance/history"),
            accountItem("Withdrawal", "a-with", "/my/finance/withdrawal")
          ]
        }
      ]
    }
  };
};
