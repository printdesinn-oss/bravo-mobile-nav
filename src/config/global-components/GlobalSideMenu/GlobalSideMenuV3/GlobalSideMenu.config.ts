import type { TVersionDescriptor } from "@/config/types/versioned-component.types";

/** V3 has no settings of its own: the builder shows the Sidebar V2 settings, see withBaseVersionFields. */
export const GlobalSideMenuConfig: TVersionDescriptor<"SidebarV3", Record<string, never>> = {
  id: "SidebarV3",
  label: "Version 3 (new mobile, desktop as in V2)",
  fields: {},
  defaultProps: {}
};
