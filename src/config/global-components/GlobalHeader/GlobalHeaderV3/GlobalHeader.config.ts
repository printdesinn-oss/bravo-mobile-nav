import type { TVersionDescriptor } from "@/config/types/versioned-component.types";

/** V3 has no settings of its own: the builder shows the Header V2 settings, see withBaseVersionFields. */
export const GlobalHeaderConfig: TVersionDescriptor<"HeaderV3", Record<string, never>> = {
  id: "HeaderV3",
  label: "Version 3 (new mobile, desktop as in V2)",
  fields: {},
  defaultProps: {}
};
