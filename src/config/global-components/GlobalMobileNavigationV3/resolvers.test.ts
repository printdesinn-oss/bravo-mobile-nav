import type { Fields } from "@puckeditor/core";
import { MobileNavigationVersion } from "@/enums/mobile-nav.enums";
import type { TMobileNavigationV3Props } from "@/types/mobile-navigation.types";
import { MOBILE_NAVIGATION_V3_DEFAULTS } from "./defaults";
import { resolveMobileNavigationFields, resolveMobileNavigationProps } from "./resolvers";

const fields = {
  version: { type: "text" },
  MobileNavigationV3: { type: "text" }
} as unknown as Fields<TMobileNavigationV3Props>;

describe("mobile navigation resolvers", () => {
  it("fills in the V3 settings of a saved menu", () => {
    const props = resolveMobileNavigationProps<TMobileNavigationV3Props>({ version: MobileNavigationVersion.V3 });

    expect(props.MobileNavigationV3).toBe(MOBILE_NAVIGATION_V3_DEFAULTS);
  });

  it("keeps V1 and saved V3 settings", () => {
    const saved = { version: MobileNavigationVersion.V3, MobileNavigationV3: { ...MOBILE_NAVIGATION_V3_DEFAULTS } };

    expect(resolveMobileNavigationProps(saved)).toBe(saved);
    expect(resolveMobileNavigationProps({})).toEqual({});
  });

  it("shows the V3 settings only for V3", () => {
    expect(resolveMobileNavigationFields({}, fields)).not.toHaveProperty("MobileNavigationV3");
    expect(resolveMobileNavigationFields({ version: MobileNavigationVersion.V3 }, fields)).toBe(fields);
  });
});
