import type { Fields } from "@puckeditor/core";

export type TVersionDescriptor<TId extends string, TConfig> = {
  id: TId;
  label: string;
  fields: Fields<TConfig & Record<string, unknown>>;
  defaultProps: TConfig;
};
