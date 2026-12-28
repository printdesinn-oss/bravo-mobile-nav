import type { Field } from "@puckeditor/core";
import { CardActionTypes } from "@/config/enums";
import type { TCardActionTypeSettings } from "@/types/card-action.types";

export const CARD_ACTION_TYPE_DEFAULTS: TCardActionTypeSettings = {
  type: CardActionTypes.Link,
  url: ""
};

export const createCardActionTypeField = ({
  actionTypes
}: {
  label?: string;
  actionTypes: CardActionTypes[];
}): Field<TCardActionTypeSettings> =>
  ({
    type: "object",
    objectFields: {
      type: {
        type: "select",
        options: actionTypes.map((value) => ({ label: value, value }))
      }
    }
  }) as unknown as Field<TCardActionTypeSettings>;
