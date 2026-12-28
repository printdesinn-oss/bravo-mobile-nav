import { CardActionTypes } from "@/config/enums";
import { FunMenuAudience, FunMenuRowType } from "@/enums/mobile-nav.enums";
import type {
  TFunMenuBanner,
  TFunMenuCard,
  TFunMenuIcon,
  TFunMenuNode,
  TFunMenuRow
} from "@/types/mobile-navigation.types";

export const MAX_ICONS = 4;
export const MAX_CARDS = 2;

export type TFunMenuVisitor = {
  isAuthorized: boolean;
  isReturningGuest: boolean;
};

/** What a visitor sees in a row: only the list of the selected type has items. */
export type TFunMenuRowView = {
  title: string;
  icons: TFunMenuIcon[];
  cards: TFunMenuCard[];
  banners: TFunMenuBanner[];
};

type TResolveRowsOptions = {
  rows?: TFunMenuRow[];
  visitor: TFunMenuVisitor;
  /** Where an item for registered users leads a guest. */
  guestUrl: string;
  isTargeted: (lists: TFunMenuNode["lists"]) => boolean;
};

export const isAudienceMatched = (
  audience: FunMenuAudience | undefined,
  { isAuthorized, isReturningGuest }: TFunMenuVisitor
): boolean => {
  switch (audience) {
    case FunMenuAudience.Authorized:
      return isAuthorized;
    case FunMenuAudience.LoggedOut:
      return !isAuthorized;
    case FunMenuAudience.Guest:
      return !isAuthorized && !isReturningGuest;
    case FunMenuAudience.ReturningGuest:
      return !isAuthorized && isReturningGuest;
    default:
      return true;
  }
};

/** Filters the rows for the visitor. An item for registered users leads a guest to `guestUrl`. */
export const resolveRows = ({ rows = [], visitor, guestUrl, isTargeted }: TResolveRowsOptions): TFunMenuRowView[] => {
  const prepare = <TNode extends TFunMenuNode>(nodes: TNode[] = []): TNode[] =>
    nodes
      .filter(({ audience, lists }) => isAudienceMatched(audience, visitor) && isTargeted(lists))
      .map((node) =>
        node.isForRegistered && !visitor.isAuthorized
          ? { ...node, actionTypeSettings: { ...node.actionTypeSettings, type: CardActionTypes.Link, url: guestUrl } }
          : node
      );

  return rows
    .map(({ title, content }) => {
      const { type, icons, cards, banner } = content ?? {};

      return {
        title,
        icons: type === FunMenuRowType.Icons ? prepare(icons).slice(0, MAX_ICONS) : [],
        cards: type === FunMenuRowType.Cards ? prepare(cards).slice(0, MAX_CARDS) : [],
        banners: type === FunMenuRowType.Banner && banner?.image?.previewUrl ? prepare([banner]) : []
      };
    })
    .filter(({ icons, cards, banners }) => icons.length + cards.length + banners.length > 0);
};
