import { CardActionTypes } from "@/config/enums";
import type { TCardActionTypeSettings } from "@/types/card-action.types";

export const isCardActionInteractive = (action?: TCardActionTypeSettings | null): boolean => {
  switch (action?.type) {
    case CardActionTypes.Link:
      return !!action.url;
    case CardActionTypes.RandomGames:
      return !!action.randomGamesUrl && !!action.randomGamesIds?.length;
    default:
      return true;
  }
};
