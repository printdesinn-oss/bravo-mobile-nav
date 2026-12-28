import { CardActionTypes } from "@/config/enums";
import { MOBILE_NAVIGATION_V3_DEFAULTS } from "@/config/global-components/GlobalMobileNavigationV3";
import { FunMenuAudience, FunMenuRowType } from "@/enums/mobile-nav.enums";
import type { TFunMenuIcon, TFunMenuRow } from "@/types/mobile-navigation.types";
import { isAudienceMatched, resolveRows } from "./helpers";

const player = { isAuthorized: true, isReturningGuest: false };
const guest = { isAuthorized: false, isReturningGuest: false };
const returningGuest = { isAuthorized: false, isReturningGuest: true };

describe("isAudienceMatched", () => {
  it.each([
    [FunMenuAudience.All, [true, true, true]],
    [FunMenuAudience.LoggedOut, [false, true, true]],
    [FunMenuAudience.Guest, [false, true, false]],
    [FunMenuAudience.ReturningGuest, [false, false, true]],
    [FunMenuAudience.Authorized, [true, false, false]],
    [undefined, [true, true, true]]
  ])("%s", (audience, expected) => {
    expect([player, guest, returningGuest].map((visitor) => isAudienceMatched(audience, visitor))).toEqual(expected);
  });
});

describe("resolveRows", () => {
  const resolve = (rows: TFunMenuRow[], visitor = player, isTargeted = () => true) =>
    resolveRows({ rows, visitor, signUpUrl: "/signup", isTargeted });
  const icon = (name: string, isForRegistered = false) =>
    ({ name, isForRegistered, actionTypeSettings: { type: CardActionTypes.Link, url: `/${name}` } }) as TFunMenuIcon;
  const iconsRow = (...icons: TFunMenuIcon[]) =>
    ({ title: "row", content: { type: FunMenuRowType.Icons, icons } }) as TFunMenuRow;

  it("sends only a guest from a registered-only item to sign up", () => {
    const rows = [iconsRow(icon("open"), icon("closed", true))];
    const getUrls = (visitor: typeof player) =>
      resolve(rows, visitor)[0].icons.map(({ actionTypeSettings }) => actionTypeSettings?.url);

    expect(getUrls(player)).toEqual(["/open", "/closed"]);
    expect(getUrls(guest)).toEqual(["/open", "/signup"]);
  });

  it("keeps four icons at most and drops empty rows", () => {
    expect(resolve([iconsRow(...["a", "b", "c", "d", "e"].map((name) => icon(name)))])[0].icons).toHaveLength(4);
    expect(resolve([iconsRow()])).toEqual([]);
    expect(resolve([iconsRow(icon("a"))], player, () => false)).toEqual([]);
  });

  it("shows each visitor their own default banner", () => {
    const { rows } = MOBILE_NAVIGATION_V3_DEFAULTS.funMenu;
    const getBanners = (visitor: typeof player) =>
      resolve(rows, visitor).flatMap(({ banners }) => banners.map(({ image }) => image?.previewUrl));

    expect(getBanners(guest)).toEqual(["/mobile-nav/offer-signup.webp"]);
    expect(getBanners(returningGuest)).toEqual(["/mobile-nav/offer-refer.webp"]);
    expect(getBanners(player)).toEqual(["/mobile-nav/offer-refer.webp"]);
  });
});
