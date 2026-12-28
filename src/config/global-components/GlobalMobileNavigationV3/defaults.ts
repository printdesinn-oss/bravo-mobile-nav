import { DEFAULT_VISIBILITY_LISTS } from "@/config/constants";
import { CardActionTypes } from "@/config/enums";
import { CARD_ACTION_TYPE_DEFAULTS } from "@/config/fields/card-action-type-field";
import { OpenAction, Paths, QueryParams } from "@/enums";
import {
  BageLabelType,
  FunMenuAudience,
  FunMenuCardTone,
  FunMenuNotificationSource,
  FunMenuRowType
} from "@/enums/mobile-nav.enums";
import type { TUploadedAsset } from "@/types/asset.types";
import type { TCardActionTypeSettings } from "@/types/card-action.types";
import type {
  TFunMenuBanner,
  TFunMenuCard,
  TFunMenuIcon,
  TFunMenuRow,
  TMobileNavigationV3Settings
} from "@/types/mobile-navigation.types";

const createAsset = (name: string): TUploadedAsset => ({
  originalName: `${name}.webp`,
  previewUrl: `/mobile-nav/${name}.webp`,
  srcset: []
});

const createLink = (url: string): TCardActionTypeSettings => ({
  ...CARD_ACTION_TYPE_DEFAULTS,
  type: CardActionTypes.Link,
  url
});

const NODE_DEFAULTS = {
  lists: DEFAULT_VISIBILITY_LISTS,
  name: "",
  audience: FunMenuAudience.All,
  isForRegistered: false,
  actionTypeSettings: CARD_ACTION_TYPE_DEFAULTS
};

const MARKS_DEFAULTS = {
  labelText: "",
  labelType: BageLabelType.Type3,
  notification: FunMenuNotificationSource.None
};

export const FUN_MENU_ICON_DEFAULTS: TFunMenuIcon = { ...NODE_DEFAULTS, ...MARKS_DEFAULTS, icon: null };

export const FUN_MENU_CARD_DEFAULTS: TFunMenuCard = {
  ...NODE_DEFAULTS,
  ...MARKS_DEFAULTS,
  image: null,
  tone: FunMenuCardTone.Blue
};

const BANNER_DEFAULTS: TFunMenuBanner = { ...NODE_DEFAULTS, image: null };

export const FUN_MENU_ROW_DEFAULTS: TFunMenuRow = {
  title: "",
  content: { type: FunMenuRowType.Icons, icons: [], cards: [], banner: BANNER_DEFAULTS }
};

const createIcon = (name: string, icon: string, url = "", settings: Partial<TFunMenuIcon> = {}): TFunMenuIcon => ({
  ...FUN_MENU_ICON_DEFAULTS,
  name,
  icon: createAsset(icon),
  actionTypeSettings: createLink(url),
  ...settings
});

const createIconsRow = (title: string, audience: FunMenuAudience, icons: TFunMenuIcon[]): TFunMenuRow => ({
  title,
  content: {
    ...FUN_MENU_ROW_DEFAULTS.content,
    type: FunMenuRowType.Icons,
    icons: icons.map((icon) => ({ ...icon, audience }))
  }
});

const createBannerRow = (name: string, image: string, audience: FunMenuAudience, url: string): TFunMenuRow => ({
  title: name,
  content: {
    ...FUN_MENU_ROW_DEFAULTS.content,
    type: FunMenuRowType.Banner,
    banner: { ...BANNER_DEFAULTS, name, audience, image: createAsset(image), actionTypeSettings: createLink(url) }
  }
});

/** Entries with an empty link have no page on the site yet: an editor sets the link or removes the entry. */
export const MOBILE_NAVIGATION_V3_DEFAULTS: TMobileNavigationV3Settings = {
  signInIcon: createAsset("i-signin"),
  cover: {
    isHidden: false,
    label: "Play the featured game",
    image: createAsset("cover"),
    actionTypeSettings: createLink("")
  },
  funMenu: {
    isHidden: false,
    isPreviewOpen: false,
    isPreviewReturningGuest: false,
    title: "Fun Hub",
    description: "Play, spin and claim. All your rewards in one place",
    openLabel: "Open Fun Hub",
    closeLabel: "Close Fun Hub",
    coinImage: createAsset("coin-crown"),
    coinOpenImage: createAsset("coin-x"),
    levelCard: {
      isHidden: false,
      label: "current VIP status",
      noStatusText: "Get VIP status",
      buttonText: "Up my VIP",
      buttonUrl: Paths.Loyalty
    },
    rows: [
      createBannerRow("Sign up and get a welcome bonus", "offer-signup", FunMenuAudience.Guest, Paths.SignUp),
      createBannerRow("Refer friends", "offer-refer", FunMenuAudience.ReturningGuest, Paths.Referral),
      createIconsRow("Rewards", FunMenuAudience.Authorized, [
        createIcon("Bonuses", "bonuses", Paths.Bonuses, { notification: FunMenuNotificationSource.Bonuses }),
        createIcon("Wheel", "wheel"),
        createIcon("Challenge", "challenge", "", { labelText: "New" }),
        createIcon("Missions", "missions")
      ]),
      createIconsRow("More", FunMenuAudience.LoggedOut, [
        createIcon("Shop", "shop"),
        createIcon("Chat", "chat", `?${QueryParams.Open}=${OpenAction.Chat}`),
        createIcon("VIP", "vip", Paths.Loyalty),
        createIcon("Referral", "referral", Paths.Referral)
      ]),
      createIconsRow("Fun", FunMenuAudience.All, [
        createIcon("Tournaments", "tournaments"),
        createIcon("Lootbox", "lootbox", "", { labelText: "New", isForRegistered: true }),
        createIcon("Advent", "advent")
      ]),
      {
        title: "Games",
        content: {
          ...FUN_MENU_ROW_DEFAULTS.content,
          type: FunMenuRowType.Cards,
          cards: [
            {
              ...FUN_MENU_CARD_DEFAULTS,
              name: "Random game",
              image: createAsset("pair-game"),
              audience: FunMenuAudience.Authorized,
              actionTypeSettings: { ...CARD_ACTION_TYPE_DEFAULTS, type: CardActionTypes.RandomGames }
            },
            {
              ...FUN_MENU_CARD_DEFAULTS,
              name: "Lootbox",
              image: createAsset("pair-loot"),
              tone: FunMenuCardTone.Green,
              audience: FunMenuAudience.Authorized
            }
          ]
        }
      },
      createBannerRow("Refer friends", "offer-refer", FunMenuAudience.Authorized, Paths.Referral)
    ],
    notice: {
      isHidden: false,
      title: "Welcome back!",
      titleWithName: "Welcome back, {name}!",
      text: "You already have an account",
      textWithEmail: "You already have an account with {email}",
      buttonText: "Sign in"
    },
    signUp: {
      isHidden: false,
      text: "Sign up & get welcome bonus",
      url: Paths.SignUp
    }
  }
};
