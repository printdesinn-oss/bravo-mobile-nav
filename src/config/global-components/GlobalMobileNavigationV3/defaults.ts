import { CardActionTypes } from "@/config/enums";
import { CARD_ACTION_TYPE_DEFAULTS } from "@/config/fields/card-action-type-field";
import { OpenAction, Paths, QueryParams } from "@/enums";
import { FunMenuAudience, FunMenuCardTone, FunMenuOfferPosition } from "@/enums/mobile-nav.enums";
import type { TUploadedAsset } from "@/types/asset.types";
import type { TCardActionTypeSettings } from "@/types/card-action.types";
import type { TFunMenuEntry, TMobileNavigationV3Settings } from "@/types/mobile-navigation.types";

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

const createEntry = (label: string, icon: string, url = "", badge = ""): TFunMenuEntry => ({
  label,
  icon: createAsset(icon),
  badge,
  audience: FunMenuAudience.All,
  actionTypeSettings: createLink(url)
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
      buttonText: "Up my VIP",
      buttonUrl: Paths.Loyalty
    },
    sections: [
      {
        title: "Rewards",
        audience: FunMenuAudience.Authorized,
        items: [
          createEntry("Bonuses", "bonuses", Paths.Bonuses),
          createEntry("Wheel", "wheel"),
          createEntry("Challenge", "challenge", "", "New"),
          createEntry("Missions", "missions")
        ]
      },
      {
        title: "Fun",
        audience: FunMenuAudience.All,
        items: [
          createEntry("Tournaments", "tournaments"),
          createEntry("Lootbox", "lootbox", "", "New"),
          createEntry("Advent", "advent")
        ]
      },
      {
        title: "More",
        audience: FunMenuAudience.LoggedOut,
        items: [
          createEntry("Shop", "shop"),
          createEntry("Chat", "chat", `?${QueryParams.Open}=${OpenAction.Chat}`),
          createEntry("VIP", "vip", Paths.Loyalty),
          createEntry("Referral", "referral", Paths.Referral)
        ]
      }
    ],
    gameCards: [
      {
        title: "Random game",
        image: createAsset("pair-game"),
        tone: FunMenuCardTone.Blue,
        audience: FunMenuAudience.Authorized,
        actionTypeSettings: {
          ...CARD_ACTION_TYPE_DEFAULTS,
          type: CardActionTypes.RandomGames
        }
      },
      {
        title: "Lootbox",
        image: createAsset("pair-loot"),
        tone: FunMenuCardTone.Green,
        audience: FunMenuAudience.Authorized,
        actionTypeSettings: createLink("")
      }
    ],
    offers: [
      {
        altText: "Sign up and get a welcome bonus",
        image: createAsset("offer-signup"),
        position: FunMenuOfferPosition.Top,
        audience: FunMenuAudience.LoggedOut,
        actionTypeSettings: createLink(Paths.SignUp)
      },
      {
        altText: "Refer a friend",
        image: createAsset("offer-refer"),
        position: FunMenuOfferPosition.Bottom,
        audience: FunMenuAudience.Authorized,
        actionTypeSettings: createLink(Paths.Referral)
      }
    ],
    notice: {
      isHidden: false,
      title: "Welcome back!",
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
