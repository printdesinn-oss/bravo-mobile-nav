import type { CardActionTypes } from "@/config/enums";

export type TCardActionTypeSettings = {
  type: CardActionTypes;
  url?: string;
  modalTitle?: string;
  modalDescription?: string;
  modalButtonName?: string;
  modalButtonUrl?: string;
  randomGamesUrl?: string;
  randomGamesIds?: { id: number }[];
};

export type TCardWithAction = { actionTypeSettings?: TCardActionTypeSettings };
