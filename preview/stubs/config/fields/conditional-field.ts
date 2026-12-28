import type { Field } from "@puckeditor/core";
import type { TPuckFieldDef } from "@/components/puck/ConditionalField/types";

type TConditionalFieldConfig = {
  discriminatorKey: string;
  discriminatorField: TPuckFieldDef;
  defaultValue?: string;
  variants: Record<string, { label?: string; fields: Record<string, TPuckFieldDef> }>;
};

export const createConditionalField = <T extends Record<string, unknown>>(
  label: string,
  { discriminatorKey, discriminatorField, variants }: TConditionalFieldConfig
): Field<T> =>
  ({
    type: "object",
    label,
    objectFields: Object.assign(
      { [discriminatorKey]: discriminatorField },
      ...Object.values(variants).map(({ fields }) => fields)
    )
  }) as unknown as Field<T>;
