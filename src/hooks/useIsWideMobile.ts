import { useMediaQuery } from "react-responsive";

const WIDE_MOBILE_QUERY = "(min-width: 470px)";

/** The single inner breakpoint of the mobile navigation. Keep it equal to the 470px media queries in the V3 styles. */
export const useIsWideMobile = (): boolean => {
  return useMediaQuery({ query: WIDE_MOBILE_QUERY });
};
