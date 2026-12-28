import { FunMenuAudience } from "@/enums/mobile-nav.enums";
import { isAudienceMatched } from "./helpers";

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
