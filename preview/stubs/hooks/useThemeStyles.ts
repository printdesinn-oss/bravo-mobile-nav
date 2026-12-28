import type { CSSProperties } from "react";

export enum ComponentThemeTypes {
  Header = "header",
  Sidebar = "sidebar"
}

export const useThemeStyles = (type: ComponentThemeTypes): CSSProperties | undefined => (type ? {} : undefined);
