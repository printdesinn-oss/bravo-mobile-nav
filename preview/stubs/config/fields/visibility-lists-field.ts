import type { Field } from "@puckeditor/core";
import type { TVisibilityLists } from "@/config/types/visibility-lists.types";

export const createVisibilityListsField = (): Field<TVisibilityLists> =>
  ({ type: "object", objectFields: {} }) as unknown as Field<TVisibilityLists>;
