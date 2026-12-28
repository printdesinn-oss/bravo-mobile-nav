import { FunMenuAudience } from "@/enums/mobile-nav.enums";

export type TFunMenuVisitor = {
  isAuthorized: boolean;
  isReturningGuest: boolean;
};

export const isAudienceMatched = (
  audience: FunMenuAudience | undefined,
  { isAuthorized, isReturningGuest }: TFunMenuVisitor
): boolean => {
  switch (audience) {
    case FunMenuAudience.Authorized:
      return isAuthorized;
    case FunMenuAudience.LoggedOut:
      return !isAuthorized;
    case FunMenuAudience.Guest:
      return !isAuthorized && !isReturningGuest;
    case FunMenuAudience.ReturningGuest:
      return !isAuthorized && isReturningGuest;
    default:
      return true;
  }
};
