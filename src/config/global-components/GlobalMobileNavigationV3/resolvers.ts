import type { Fields } from "@puckeditor/core";
import { MobileNavigationVersion } from "@/enums/mobile-nav.enums";
import type { TMobileNavigationV3Props } from "@/types/mobile-navigation.types";
import { MOBILE_NAVIGATION_V3_DEFAULTS } from "./defaults";

/** A saved bottom menu has no V3 settings: fill them in when an editor selects V3. */
export const resolveMobileNavigationProps = <TProps extends TMobileNavigationV3Props>(props: TProps): TProps => {
  const isMissingSettings = props.version === MobileNavigationVersion.V3 && !props.MobileNavigationV3;

  return isMissingSettings ? { ...props, MobileNavigationV3: MOBILE_NAVIGATION_V3_DEFAULTS } : props;
};

/** Shows the V3 settings only when V3 is selected. */
export const resolveMobileNavigationFields = <TProps extends TMobileNavigationV3Props>(
  props: TProps,
  fields: Fields<TProps>
): Fields<TProps> => {
  if (props.version === MobileNavigationVersion.V3) {
    return fields;
  }

  const { MobileNavigationV3: _hidden, ...visibleFields } = fields as Record<string, unknown>;

  return visibleFields as Fields<TProps>;
};
