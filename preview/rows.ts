import { CardActionTypes } from "@/config/enums";
import {
  FUN_MENU_CARD_DEFAULTS,
  FUN_MENU_ICON_DEFAULTS,
  FUN_MENU_ROW_DEFAULTS
} from "@/config/global-components/GlobalMobileNavigationV3/defaults";
import { BageLabelType, FunMenuNotificationSource, FunMenuRowType } from "@/enums/mobile-nav.enums";
import type { TFunMenuCard, TFunMenuIcon, TFunMenuRow } from "@/types/mobile-navigation.types";

const asset = (name: string) => ({ originalName: name, previewUrl: `/mobile-nav/${name}.webp`, srcset: [] });
const link = (url: string) => ({ actionTypeSettings: { type: CardActionTypes.Link, url } });
const icon = (name: string, image: string, settings: Partial<TFunMenuIcon> = {}): TFunMenuIcon => ({
  ...FUN_MENU_ICON_DEFAULTS,
  ...link(`/${image}`),
  name,
  icon: asset(image),
  ...settings
});
const card = (name: string, settings: Partial<TFunMenuCard> = {}): TFunMenuCard => ({
  ...FUN_MENU_CARD_DEFAULTS,
  ...link("/card"),
  name,
  ...settings
});
const row = (content: Partial<TFunMenuRow["content"]>): TFunMenuRow => ({
  title: "",
  content: { ...FUN_MENU_ROW_DEFAULTS.content, ...content }
});
const { None, Bonuses, Inbox } = FunMenuNotificationSource;

/** Every row type with every number of items, as on the specification sheet. */
export const ALL_ROWS: TFunMenuRow[] = [
  row({
    icons: [
      icon("Type 1", "bonuses", { labelText: "Hot", labelType: BageLabelType.Type1 }),
      icon("Type 2", "wheel", { labelText: "Live", labelType: BageLabelType.Type2 }),
      icon("Type 3", "challenge", { labelText: "New" }),
      icon("Type 4", "missions", { labelText: "Soon", labelType: BageLabelType.Type4 })
    ]
  }),
  row({
    type: FunMenuRowType.Cards,
    cards: [
      card("Random game of the day", { labelText: "New", notification: Inbox }),
      card("Lootbox", { image: asset("pair-loot"), notification: Bonuses })
    ]
  }),
  row({
    icons: [
      icon("Weekly tournaments", "tournaments", { notification: Inbox }),
      icon("Only registered", "lootbox", { isForRegistered: true, labelText: "New", notification: Bonuses }),
      icon("Advent", "advent", { notification: None })
    ]
  }),
  row({
    type: FunMenuRowType.Banner,
    banner: { ...FUN_MENU_ROW_DEFAULTS.content.banner, name: "Not clickable", image: asset("offer-refer") }
  }),
  row({ icons: [icon("Tournaments", "tournaments"), icon("Advent", "advent")] }),
  row({ type: FunMenuRowType.Cards, cards: [card("One card")] }),
  row({ icons: [icon("One icon", "tournaments")] })
];

/** Advent stands in for a section with live events: the "New event" button of the stand adds one. */
export const withInboxBadge = (rows: TFunMenuRow[]): TFunMenuRow[] =>
  rows.map(({ content, ...rest }) => ({
    ...rest,
    content: {
      ...content,
      icons: content.icons.map((entry) => (entry.name === "Advent" ? { ...entry, notification: Inbox } : entry))
    }
  }));
